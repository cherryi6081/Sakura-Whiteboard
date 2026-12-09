import { describe, expect, it } from 'vitest';
import type { AiDiagramNodePlan } from '@whiteboard/shared';
import { layoutDiagram, nodesOverlap } from './aiDiagramLayout.js';
import type { DiagramSpec } from './aiDiagramSpec.js';

function assertNoNodeOverlap(nodes: AiDiagramNodePlan[]) {
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      expect(nodesOverlap(nodes[i]!, nodes[j]!), `${nodes[i]!.id} 与 ${nodes[j]!.id} 不应重叠`).toBe(false);
    }
  }
}

/** Liang-Barsky：判断线段是否穿过矩形内部（先内缩 1px，忽略贴边）。 */
function segmentHitsRectInterior(
  a: [number, number],
  b: [number, number],
  rect: AiDiagramNodePlan,
): boolean {
  const inset = 1;
  const rx = rect.x + inset;
  const ry = rect.y + inset;
  const rw = Math.max(0, rect.width - inset * 2);
  const rh = Math.max(0, rect.height - inset * 2);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - rx, rx + rw - a[0], a[1] - ry, ry + rh - a[1]];
  let t0 = 0;
  let t1 = 1;
  for (let i = 0; i < 4; i += 1) {
    if (Math.abs(p[i]!) < 1e-9) {
      if (q[i]! < 0) return false;
      continue;
    }
    const t = q[i]! / p[i]!;
    if (p[i]! < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return true;
}

function assertEdgesAvoidNodes(plan: ReturnType<typeof layoutDiagram>) {
  const byId = new Map(plan.nodes.map((node) => [node.id, node]));
  for (const edge of plan.edges) {
    expect(edge.points.length, `${edge.id} 至少两个点`).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < edge.points.length - 1; i += 1) {
      const a = edge.points[i]!;
      const b = edge.points[i + 1]!;
      for (const node of plan.nodes) {
        if (node.id === edge.from || node.id === edge.to) continue;
        expect(
          segmentHitsRectInterior([a[0], a[1]], [b[0], b[1]], node),
          `${edge.from}→${edge.to} 的第 ${i + 1} 段穿过了 ${node.id}`,
        ).toBe(false);
      }
    }
    expect(byId.has(edge.from)).toBe(true);
    expect(byId.has(edge.to)).toBe(true);
  }
}

describe('layoutDiagram / flowchart', () => {
  const spec: DiagramSpec = {
    kind: 'flowchart',
    title: '注册流程',
    nodes: [
      { id: 'n1', label: '开始', kind: 'start' },
      { id: 'n2', label: '填写手机号', kind: 'process' },
      { id: 'n3', label: '手机号合法？', kind: 'decision' },
      { id: 'n4', label: '发送验证码', kind: 'process' },
      { id: 'n5', label: '注册成功', kind: 'end' },
      { id: 'n6', label: '验证码校验', kind: 'process' },
    ],
    edges: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' },
      { from: 'n3', to: 'n4', label: '是' },
      { from: 'n3', to: 'n5', label: '否' },
      { from: 'n4', to: 'n6' },
      { from: 'n6', to: 'n5' },
    ],
  };

  it('分层、节点不重叠、连线不穿框', () => {
    const plan = layoutDiagram(spec);
    expect(plan.kind).toBe('flowchart');
    expect(plan.nodes).toHaveLength(6);
    expect(plan.edges).toHaveLength(6);
    expect(plan.nodes.find((node) => node.id === 'n3')?.shape).toBe('diamond');
    expect(plan.nodes.find((node) => node.id === 'n1')?.shape).toBe('ellipse');

    const levels = new Map(plan.nodes.map((node) => [node.id, node.level]));
    for (const edge of spec.edges) {
      expect(levels.get(edge.to)!, `${edge.from}→${edge.to} 应该向下或同层`).toBeGreaterThanOrEqual(
        levels.get(edge.from)!,
      );
    }

    assertNoNodeOverlap(plan.nodes);
    assertEdgesAvoidNodes(plan);
    expect(plan.width).toBeGreaterThan(0);
    expect(plan.height).toBeGreaterThan(0);
  });

  it('同一输入布局稳定（便于协作者看到一致结果）', () => {
    expect(layoutDiagram(spec)).toEqual(layoutDiagram(spec));
  });

  it('同排高矮不一时，连线走整行之间的空隙，不穿过更高的相邻节点', () => {
    const wide = '这是一个特意写得很长很长的节点标签，用来把节点撑高，验证连线不会穿过同排更高的节点';
    const mixedHeight: DiagramSpec = {
      kind: 'flowchart',
      nodes: [
        { id: 'r', label: '开始', kind: 'start' },
        { id: 'a', label: '短节点', kind: 'process' },
        { id: 'b', label: wide, kind: 'process' },
        { id: 'c', label: '汇合', kind: 'end' },
      ],
      edges: [
        { from: 'r', to: 'a' },
        { from: 'r', to: 'b' },
        { from: 'a', to: 'c' },
        { from: 'b', to: 'c' },
      ],
    };
    const plan = layoutDiagram(mixedHeight);
    const a = plan.nodes.find((node) => node.id === 'a')!;
    const b = plan.nodes.find((node) => node.id === 'b')!;
    expect(b.height).toBeGreaterThan(a.height);
    expect(a.level).toBe(b.level);
    assertNoNodeOverlap(plan.nodes);
    assertEdgesAvoidNodes(plan);
  });
});

describe('layoutDiagram / mindmap', () => {
  const spec: DiagramSpec = {
    kind: 'mindmap',
    nodes: [
      { id: 'r', label: '产品发布', kind: 'topic' },
      { id: 'market', label: '市场', kind: 'subtopic' },
      { id: 'dev', label: '研发', kind: 'subtopic' },
      { id: 'warmup', label: '预热', kind: 'subtopic' },
      { id: 'content', label: '内容', kind: 'subtopic' },
      { id: 'freeze', label: '封版', kind: 'subtopic' },
      { id: 'qa', label: '回归测试', kind: 'subtopic' },
    ],
    edges: [
      { from: 'r', to: 'market' },
      { from: 'r', to: 'dev' },
      { from: 'market', to: 'warmup' },
      { from: 'market', to: 'content' },
      { from: 'dev', to: 'freeze' },
      { from: 'dev', to: 'qa' },
    ],
  };

  it('从左向右展开，兄弟节点不重叠，连线不穿框', () => {
    const plan = layoutDiagram(spec);
    expect(plan.kind).toBe('mindmap');
    const root = plan.nodes.find((node) => node.id === 'r')!;
    expect(root.shape).toBe('ellipse');
    expect(root.level).toBe(0);
    for (const node of plan.nodes) {
      if (node.id !== 'r') expect(node.x).toBeGreaterThan(root.x);
    }
    assertNoNodeOverlap(plan.nodes);
    assertEdgesAvoidNodes(plan);
  });
});

describe('layoutDiagram / swimlane', () => {
  const spec: DiagramSpec = {
    kind: 'swimlane',
    lanes: ['用户', '客服', '仓库'],
    nodes: [
      { id: 'u1', label: '提交退款', kind: 'start', lane: '用户' },
      { id: 'u2', label: '查看进度', kind: 'process', lane: '用户' },
      { id: 's1', label: '审核申请', kind: 'process', lane: '客服' },
      { id: 's2', label: '确认退款', kind: 'process', lane: '客服' },
      { id: 'w1', label: '质检商品', kind: 'process', lane: '仓库' },
      { id: 'w2', label: '回寄入库', kind: 'process', lane: '仓库' },
      { id: 'u3', label: '退款完成', kind: 'end', lane: '用户' },
    ],
    edges: [
      { from: 'u1', to: 'u2' },
      { from: 'u2', to: 's1' },
      { from: 'u2', to: 'w1', label: '同步' },
      { from: 's1', to: 's2' },
      { from: 's2', to: 'w1' },
      { from: 'w1', to: 'w2' },
      { from: 'w2', to: 'u3' },
    ],
  };

  it('生成泳道背景与流程列，节点不重叠、跨泳道连线不穿框', () => {
    const plan = layoutDiagram(spec);
    expect(plan.kind).toBe('swimlane');
    expect(plan.lanes?.map((lane) => lane.name)).toEqual(['用户', '客服', '仓库']);
    for (const node of plan.nodes) {
      const lane = plan.lanes?.find((item) => item.name === node.lane);
      expect(lane, `${node.id} 的泳道 ${node.lane} 应存在`).toBeTruthy();
      expect(node.y).toBeGreaterThanOrEqual(lane!.y);
      expect(node.y + node.height).toBeLessThanOrEqual(lane!.y + lane!.height);
    }
    assertNoNodeOverlap(plan.nodes);
    assertEdgesAvoidNodes(plan);
  });
});
