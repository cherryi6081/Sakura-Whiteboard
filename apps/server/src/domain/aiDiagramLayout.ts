import type {
  AiDiagramEdgePlan,
  AiDiagramLanePlan,
  AiDiagramNodePlan,
  AiDiagramPlan,
  AiDiagramShape,
} from '@whiteboard/shared';
import type { DiagramSpec, DiagramSpecNode } from './aiDiagramSpec.js';

/**
 * 图表布局器（纯计算，便于单测）。
 *
 * 目标：
 * - 节点不重叠；
 * - 连线只走节点之间的空隙，不穿过任何节点框；
 * - 三类图各有自己的版式：
 *   flowchart = 自顶向下分层，mindmap = 从左向右的树，swimlane = 横向泳道 + 流程列。
 *
 * 坐标全部在服务端算好，前端只负责把 plan 转成 Excalidraw 元素。
 */

const FONT_SIZE = 14;
const MARGIN = 48;
const NODE_GAP_X = 76;
const NODE_GAP_Y = 96;
const CORRIDOR_GAP = 56;
const LANE_PAD = 26;
const LANE_GAP = 28;
const LANE_HEADER_W = 132;

type NodeBox = DiagramSpecNode & {
  shape: AiDiagramShape;
  width: number;
  height: number;
  level: number;
  x: number;
  y: number;
  /** 流程图行带：用于把连线走在整行之外，避免高矮不一时穿过同排节点 */
  rowTop?: number;
  rowBottom?: number;
};

type Point = [number, number];

function textUnits(label: string): number {
  let units = 0;
  for (const ch of label) {
    units += /[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1 : 0.56;
  }
  return units;
}

/** 粗估容器内文字换行后的高度：宁可略高，也不要把字裁掉。 */
function textHeight(label: string, width: number, fontSize = FONT_SIZE): number {
  const perLine = Math.max(4, (width - 28) / fontSize);
  const lines = Math.max(1, Math.ceil(textUnits(label) / perLine));
  return 24 + lines * 20;
}

function sizeOf(node: DiagramSpecNode, kind: DiagramSpec['kind']): { shape: AiDiagramShape; width: number; height: number } {
  if (kind === 'mindmap') {
    if (node.kind === 'topic') {
      return { shape: 'ellipse', width: 200, height: Math.max(72, textHeight(node.label, 150)) };
    }
    return { shape: 'rectangle', width: 190, height: Math.max(56, textHeight(node.label, 190)) };
  }

  if (node.kind === 'decision') {
    const width = kind === 'flowchart' ? 220 : 190;
    const textWidth = width * 0.62;
    return { shape: 'diamond', width, height: Math.max(kind === 'flowchart' ? 104 : 88, textHeight(node.label, textWidth) + 20) };
  }
  if (node.kind === 'start' || node.kind === 'end') {
    const width = kind === 'flowchart' ? 180 : 160;
    return { shape: 'ellipse', width, height: Math.max(kind === 'flowchart' ? 56 : 52, textHeight(node.label, width)) };
  }
  const width = kind === 'flowchart' ? 200 : 170;
  return { shape: 'rectangle', width, height: Math.max(kind === 'flowchart' ? 64 : 56, textHeight(node.label, width)) };
}

function makeBoxes(spec: DiagramSpec): NodeBox[] {
  return spec.nodes.map((node) => ({ ...node, ...sizeOf(node, spec.kind), level: 0, x: 0, y: 0 }));
}

function adjacency(spec: DiagramSpec) {
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();
  for (const node of spec.nodes) {
    incoming.set(node.id, []);
    outgoing.set(node.id, []);
  }
  for (const edge of spec.edges) {
    incoming.get(edge.to)?.push(edge.from);
    outgoing.get(edge.from)?.push(edge.to);
  }
  return { incoming, outgoing };
}

/**
 * 分层：DAG 上用最长路径；泳道图允许环，环上的节点用逐步松弛兜底。
 * 返回的 level 再压缩成连续整数，避免中间空行。
 */
function computeLevels(spec: DiagramSpec, boxes: NodeBox[]): void {
  const { incoming, outgoing } = adjacency(spec);
  const order = new Map(spec.nodes.map((node, index) => [node.id, index]));
  const indeg = new Map(spec.nodes.map((node) => [node.id, (incoming.get(node.id) ?? []).length]));
  const level = new Map(spec.nodes.map((node) => [node.id, 0]));

  const queue = spec.nodes
    .filter((node) => (indeg.get(node.id) ?? 0) === 0)
    .map((node) => node.id)
    .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));

  const processed = new Set<string>();
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (processed.has(id)) continue;
    processed.add(id);
    for (const next of outgoing.get(id) ?? []) {
      level.set(next, Math.max(level.get(next) ?? 0, (level.get(id) ?? 0) + 1));
      const left = (indeg.get(next) ?? 0) - 1;
      indeg.set(next, left);
      if (left === 0 && !processed.has(next)) queue.push(next);
    }
  }

  // 环上的节点：按前驱 level 逐步抬高，最多迭代节点数轮，保证一定收敛
  for (let round = 0; round < spec.nodes.length; round += 1) {
    let changed = false;
    for (const node of spec.nodes) {
      if (processed.has(node.id)) continue;
      const parents = incoming.get(node.id) ?? [];
      const next = parents.reduce((max, parent) => Math.max(max, (level.get(parent) ?? 0) + 1), 0);
      if (next > (level.get(node.id) ?? 0)) {
        level.set(node.id, next);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const compact = new Map<number, number>();
  const sorted = [...new Set(boxes.map((box) => level.get(box.id) ?? 0))].sort((a, b) => a - b);
  sorted.forEach((raw, index) => compact.set(raw, index));
  for (const box of boxes) box.level = compact.get(level.get(box.id) ?? 0) ?? 0;
}

function groupByLevel(boxes: NodeBox[]): NodeBox[][] {
  const groups = new Map<number, NodeBox[]>();
  for (const box of boxes) {
    const group = groups.get(box.level) ?? [];
    group.push(box);
    groups.set(box.level, group);
  }
  return [...groups.entries()].sort(([a], [b]) => a - b).map(([, group]) => group);
}

function cleanPoints(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const point of points) {
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev[0] - point[0]) < 0.001 && Math.abs(prev[1] - point[1]) < 0.001) continue;
    out.push(point);
  }
  for (let i = 1; i < out.length - 1; ) {
    const a = out[i - 1]!;
    const b = out[i]!;
    const c = out[i + 1]!;
    const vertical = Math.abs(a[0] - b[0]) < 0.001 && Math.abs(b[0] - c[0]) < 0.001;
    const horizontal = Math.abs(a[1] - b[1]) < 0.001 && Math.abs(b[1] - c[1]) < 0.001;
    if (vertical || horizontal) out.splice(i, 1);
    else i += 1;
  }
  return out;
}

function cx(box: NodeBox): number {
  return box.x + box.width / 2;
}

function cy(box: NodeBox): number {
  return box.y + box.height / 2;
}

/** 流程图：相邻层走行间空隙；同层/跨层/回边走右侧走廊，保证不穿框。 */
function routeFlowchartEdge(source: NodeBox, target: NodeBox, corridorX: number): Point[] {
  const sourceRowBottom = source.rowBottom ?? source.y + source.height;
  const targetRowTop = target.rowTop ?? target.y;
  const targetRowBottom = target.rowBottom ?? target.y + target.height;
  const sBottom: Point = [cx(source), source.y + source.height];
  const tTop: Point = [cx(target), target.y];

  if (target.level === source.level + 1) {
    const gapY = (sourceRowBottom + targetRowTop) / 2;
    if (Math.abs(sBottom[0] - tTop[0]) < 1) return cleanPoints([sBottom, [sBottom[0], gapY], tTop]);
    return cleanPoints([sBottom, [sBottom[0], gapY], [tTop[0], gapY], tTop]);
  }

  if (target.level === source.level) {
    // 走整行下方的空隙：同排节点即使高矮不一也不会被横线穿过
    const gapY = sourceRowBottom + NODE_GAP_Y / 2;
    const tBottom: Point = [cx(target), target.y + target.height];
    return cleanPoints([sBottom, [sBottom[0], gapY], [tBottom[0], gapY], tBottom]);
  }

  const sGapY = sourceRowBottom + NODE_GAP_Y / 2;
  if (target.level > source.level) {
    const tGapY = targetRowTop - NODE_GAP_Y / 2;
    return cleanPoints([
      sBottom,
      [sBottom[0], sGapY],
      [corridorX, sGapY],
      [corridorX, tGapY],
      [tTop[0], tGapY],
      tTop,
    ]);
  }

  const tGapY = targetRowBottom + NODE_GAP_Y / 2;
  const tBottom: Point = [cx(target), target.y + target.height];
  return cleanPoints([
    sBottom,
    [sBottom[0], sGapY],
    [corridorX, sGapY],
    [corridorX, tGapY],
    [tBottom[0], tGapY],
    tBottom,
  ]);
}

function buildPlanNode(box: NodeBox): AiDiagramNodePlan {
  return {
    id: box.id,
    label: box.label,
    shape: box.shape,
    x: Math.round(box.x),
    y: Math.round(box.y),
    width: Math.round(box.width),
    height: Math.round(box.height),
    level: box.level,
    ...(box.lane ? { lane: box.lane } : {}),
  };
}

function buildPlanEdges(
  spec: DiagramSpec,
  boxes: NodeBox[],
  router: (source: NodeBox, target: NodeBox) => Point[],
): AiDiagramEdgePlan[] {
  const byId = new Map(boxes.map((box) => [box.id, box]));
  return spec.edges.map((edge, index) => {
    const source = byId.get(edge.from)!;
    const target = byId.get(edge.to)!;
    const points = router(source, target).map(([x, y]) => [Math.round(x), Math.round(y)] as Point);
    return {
      id: `e${index + 1}`,
      from: edge.from,
      to: edge.to,
      points,
      ...(edge.label ? { label: edge.label } : {}),
    };
  });
}

function planBounds(nodes: NodeBox[], edges: AiDiagramEdgePlan[], lanes: AiDiagramLanePlan[]) {
  let maxX = MARGIN;
  let maxY = MARGIN;
  for (const node of nodes) {
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }
  for (const lane of lanes) {
    maxX = Math.max(maxX, lane.x + lane.width);
    maxY = Math.max(maxY, lane.y + lane.height);
  }
  for (const edge of edges) {
    for (const [x, y] of edge.points) {
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  return { width: Math.round(maxX + MARGIN), height: Math.round(maxY + MARGIN) };
}

function layoutFlowchart(spec: DiagramSpec): AiDiagramPlan {
  const boxes = makeBoxes(spec);
  computeLevels(spec, boxes);
  const groups = groupByLevel(boxes);

  const rowWidths = groups.map((group) =>
    group.reduce((sum, box) => sum + box.width, 0) + NODE_GAP_X * Math.max(0, group.length - 1),
  );
  const contentWidth = Math.max(...rowWidths);
  let top = MARGIN;
  for (const [index, group] of groups.entries()) {
    const rowHeight = Math.max(...group.map((box) => box.height));
    let left = MARGIN + (contentWidth - (rowWidths[index] ?? contentWidth)) / 2;
    for (const box of group) {
      box.x = left;
      box.y = top + (rowHeight - box.height) / 2;
      box.rowTop = top;
      box.rowBottom = top + rowHeight;
      left += box.width + NODE_GAP_X;
    }
    top += rowHeight + NODE_GAP_Y;
  }

  const corridorX = Math.max(...boxes.map((box) => box.x + box.width)) + CORRIDOR_GAP;
  const edges = buildPlanEdges(spec, boxes, (source, target) => routeFlowchartEdge(source, target, corridorX));
  const nodes = boxes.map(buildPlanNode);
  const bounds = planBounds(boxes, edges, []);
  return {
    kind: 'flowchart',
    ...(spec.title ? { title: spec.title } : {}),
    nodes,
    edges,
    width: bounds.width,
    height: bounds.height,
  };
}

function layoutMindmap(spec: DiagramSpec): AiDiagramPlan {
  const boxes = makeBoxes(spec);
  const byId = new Map(boxes.map((box) => [box.id, box]));
  const { incoming } = adjacency(spec);
  const root = spec.nodes.find((node) => (incoming.get(node.id) ?? []).length === 0);
  if (!root) throw new Error('mindmap root missing');

  const children = new Map<string, string[]>();
  for (const node of spec.nodes) children.set(node.id, []);
  for (const edge of spec.edges) children.get(edge.from)?.push(edge.to);

  const depth = new Map<string, number>();
  const walkDepth = (id: string, d: number) => {
    depth.set(id, d);
    for (const child of children.get(id) ?? []) walkDepth(child, d + 1);
  };
  walkDepth(root.id, 0);

  const maxWidthByDepth = new Map<number, number>();
  for (const box of boxes) {
    const d = depth.get(box.id) ?? 0;
    maxWidthByDepth.set(d, Math.max(maxWidthByDepth.get(d) ?? 0, box.width));
  }
  const depthX = new Map<number, number>();
  let x = MARGIN;
  const maxDepth = Math.max(...[...maxWidthByDepth.keys()]);
  for (let d = 0; d <= maxDepth; d += 1) {
    depthX.set(d, x);
    x += (maxWidthByDepth.get(d) ?? 0) + NODE_GAP_X;
  }

  let cursor = MARGIN;
  const place = (id: string) => {
    const box = byId.get(id)!;
    const d = depth.get(id) ?? 0;
    box.level = d;
    box.x = depthX.get(d) ?? MARGIN;
    const kids = children.get(id) ?? [];
    if (kids.length === 0) {
      box.y = cursor;
      cursor += box.height + 28;
      return;
    }
    const start = cursor;
    for (const child of kids) place(child);
    const end = cursor;
    box.y = (start + end) / 2 - box.height / 2;
  };
  place(root.id);

  const edges = buildPlanEdges(spec, boxes, (source, target) => [
    [source.x + source.width, cy(source)],
    [target.x, cy(target)],
  ]);
  const nodes = boxes.map(buildPlanNode);
  const bounds = planBounds(boxes, edges, []);
  return {
    kind: 'mindmap',
    ...(spec.title ? { title: spec.title } : {}),
    nodes,
    edges,
    width: bounds.width,
    height: bounds.height,
  };
}

type LaneBox = AiDiagramLanePlan & { index: number };

function layoutSwimlane(spec: DiagramSpec): AiDiagramPlan {
  const boxes = makeBoxes(spec);
  computeLevels(spec, boxes);
  const laneNames = spec.lanes ?? ['流程'];
  const laneIndex = new Map(laneNames.map((name, index) => [name, index]));

  const laneHeights = laneNames.map((name) => {
    const heights = boxes.filter((box) => (box.lane ?? laneNames[0]) === name).map((box) => box.height);
    return Math.max(72, ...heights.map((height) => height + LANE_PAD * 2));
  });
  const lanes: LaneBox[] = [];
  let top = MARGIN;
  for (const [index, name] of laneNames.entries()) {
    const height = laneHeights[index] ?? 72;
    lanes.push({ index, name, x: MARGIN, y: top, width: 1, height, headerWidth: LANE_HEADER_W });
    top += height + LANE_GAP;
  }

  const contentStartX = MARGIN + LANE_HEADER_W;
  const maxNodeWidth = Math.max(...boxes.map((box) => box.width));
  const columnStep = maxNodeWidth + NODE_GAP_X;
  const occupied = new Map<string, number>();
  for (const box of boxes) {
    const lane = box.lane ?? laneNames[0]!;
    const key = `${lane}|${box.level}`;
    const slot = occupied.get(key) ?? 0;
    occupied.set(key, slot + 1);
    box.x = contentStartX + box.level * columnStep + (maxNodeWidth - box.width) / 2 + slot * columnStep;
    const laneBox = lanes[laneIndex.get(lane) ?? 0]!;
    box.y = laneBox.y + (laneBox.height - box.height) / 2;
  }

  const maxRight = Math.max(...boxes.map((box) => box.x + box.width));
  const planRight = maxRight + MARGIN;
  for (const lane of lanes) lane.width = planRight - MARGIN;
  const corridorX = planRight + CORRIDOR_GAP;

  const byLane = new Map(lanes.map((lane) => [lane.name, lane]));
  const edges = buildPlanEdges(spec, boxes, (source, target) => {
    if (target.level === source.level + 1) {
      return [
        [source.x + source.width, cy(source)],
        [target.x, cy(target)],
      ];
    }
    const sourceLane = byLane.get(source.lane ?? laneNames[0]!)!;
    const targetLane = byLane.get(target.lane ?? laneNames[0]!)!;
    const sGapY = sourceLane.y + sourceLane.height + LANE_GAP / 2;
    const start: Point = [cx(source), source.y + source.height];
    if (targetLane.index > sourceLane.index) {
      const tGapY = targetLane.y - LANE_GAP / 2;
      return [
        start,
        [start[0], sGapY],
        [corridorX, sGapY],
        [corridorX, tGapY],
        [cx(target), tGapY],
        [cx(target), target.y],
      ];
    }
    const tGapY = targetLane.y + targetLane.height + LANE_GAP / 2;
    return [
      start,
      [start[0], sGapY],
      [corridorX, sGapY],
      [corridorX, tGapY],
      [cx(target), tGapY],
      [cx(target), target.y + target.height],
    ];
  });

  const nodes = boxes.map(buildPlanNode);
  const bounds = planBounds(boxes, edges, lanes);
  return {
    kind: 'swimlane',
    ...(spec.title ? { title: spec.title } : {}),
    nodes,
    edges,
    lanes: lanes.map(({ name, x, y, width, height, headerWidth }) => ({ name, x, y, width, height, headerWidth })),
    width: bounds.width,
    height: bounds.height,
  };
}

export function layoutDiagram(spec: DiagramSpec): AiDiagramPlan {
  if (spec.kind === 'mindmap') return layoutMindmap(spec);
  if (spec.kind === 'swimlane') return layoutSwimlane(spec);
  return layoutFlowchart(spec);
}

/** 测试与排查用：判断两个节点矩形是否重叠（仅相交，不包含贴边）。 */
export function nodesOverlap(a: AiDiagramNodePlan, b: AiDiagramNodePlan): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}
