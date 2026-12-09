import {
  AI_DIAGRAM_LABEL_MAX,
  AI_DIAGRAM_LANE_MAX,
  AI_DIAGRAM_MAX_EDGES,
  AI_DIAGRAM_MAX_NODES,
  type AiDiagramKind,
} from '@whiteboard/shared';

/**
 * 模型输出 → 可布局的图表语义结构。
 *
 * 这一层不碰网络、不碰数据库，也不计算坐标，只做三件事：
 * 1. 从模型返回的文本里提取 JSON（容忍 ```json 包裹与前后解释文字）；
 * 2. 把常见字段别名收敛成统一结构，并做规模 / 引用完整性校验；
 * 3. 按图表类型校验拓扑（流程图无环、思维导图单根、泳道图有泳道）。
 *
 * 任何不合规都抛 `DiagramSpecError`，路由据此返回可重试的 502，画布不会落半成品。
 */

export type DiagramNodeKind = 'start' | 'end' | 'process' | 'decision' | 'topic' | 'subtopic';

export type DiagramSpecNode = {
  id: string;
  label: string;
  kind: DiagramNodeKind;
  lane?: string;
};

export type DiagramSpecEdge = {
  from: string;
  to: string;
  label?: string;
};

export type DiagramSpec = {
  kind: AiDiagramKind;
  title?: string;
  nodes: DiagramSpecNode[];
  edges: DiagramSpecEdge[];
  lanes?: string[];
};

export class DiagramSpecError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramSpecError';
  }
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function collapse(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`;
}

function idOf(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return `n${value}`;
  return '';
}

function labelOf(record: JsonRecord): string {
  for (const key of ['label', 'text', 'name', 'title']) {
    const value = record[key];
    if (typeof value === 'string' && collapse(value).length > 0) return collapse(value);
  }
  return '';
}

function normalizeNodeKind(value: unknown): DiagramNodeKind | null {
  if (typeof value !== 'string') return null;
  switch (value.trim().toLowerCase()) {
    case 'start':
    case 'begin':
    case '开始':
      return 'start';
    case 'end':
    case 'finish':
    case '结束':
      return 'end';
    case 'decision':
    case 'condition':
    case 'branch':
    case '判断':
    case '条件':
      return 'decision';
    case 'topic':
    case 'root':
    case '主题':
      return 'topic';
    case 'subtopic':
    case 'sub':
    case '子主题':
      return 'subtopic';
    case 'process':
    case 'task':
    case 'step':
    case '流程':
      return 'process';
    default:
      return null;
  }
}

/** 容忍模型把 JSON 放进 Markdown 代码块，或前后带一句解释。 */
export function extractJsonObject(raw: string): unknown {
  const text = raw.trim();
  if (!text) throw new DiagramSpecError('模型没有返回内容');

  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const candidate = fenced?.[1]?.trim() || text;
  try {
    return JSON.parse(candidate);
  } catch {
    /* 继续尝试截取第一个 { 到最后一个 } */
  }

  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(candidate.slice(start, end + 1));
    } catch {
      /* 落到统一错误 */
    }
  }
  throw new DiagramSpecError('模型返回的不是合法 JSON');
}

function nodeArrayOf(payload: JsonRecord): unknown[] {
  const raw = payload.nodes;
  if (!Array.isArray(raw)) throw new DiagramSpecError('模型返回缺少 nodes 数组');
  if (raw.length < 2) throw new DiagramSpecError('至少需要 2 个节点');
  if (raw.length > AI_DIAGRAM_MAX_NODES) {
    throw new DiagramSpecError(`节点数超过上限 ${AI_DIAGRAM_MAX_NODES}`);
  }
  return raw;
}

function edgeArrayOf(payload: JsonRecord): unknown[] {
  const raw = payload.edges;
  if (!Array.isArray(raw)) throw new DiagramSpecError('模型返回缺少 edges 数组');
  if (raw.length < 1) throw new DiagramSpecError('至少需要 1 条连线');
  if (raw.length > AI_DIAGRAM_MAX_EDGES) {
    throw new DiagramSpecError(`连线数超过上限 ${AI_DIAGRAM_MAX_EDGES}`);
  }
  return raw;
}

function normalizeNodes(rawNodes: unknown[]): DiagramSpecNode[] {
  const seen = new Set<string>();
  const nodes: DiagramSpecNode[] = [];
  for (const [index, item] of rawNodes.entries()) {
    const record = asRecord(item);
    if (!record) throw new DiagramSpecError(`第 ${index + 1} 个节点不是对象`);
    const id = idOf(record.id ?? record.key ?? record.nodeId);
    if (!id) throw new DiagramSpecError(`第 ${index + 1} 个节点缺少 id`);
    if (seen.has(id)) throw new DiagramSpecError(`节点 id 重复：${id}`);
    seen.add(id);

    const label = labelOf(record);
    if (!label) throw new DiagramSpecError(`节点 ${id} 缺少文字`);
    const kind = normalizeNodeKind(record.kind ?? record.type ?? record.role) ?? 'process';

    const laneRaw = record.lane ?? record.group ?? record.swimlane;
    const lane =
      typeof laneRaw === 'string' && collapse(laneRaw).length > 0
        ? truncate(collapse(laneRaw), 24)
        : undefined;

    nodes.push({ id, label: truncate(label, AI_DIAGRAM_LABEL_MAX), kind, ...(lane ? { lane } : {}) });
  }
  return nodes;
}

function normalizeEdges(rawEdges: unknown[], nodeIds: Set<string>): DiagramSpecEdge[] {
  const edges: DiagramSpecEdge[] = [];
  const seen = new Set<string>();
  for (const [index, item] of rawEdges.entries()) {
    const record = asRecord(item);
    if (!record) throw new DiagramSpecError(`第 ${index + 1} 条连线不是对象`);
    const from = idOf(record.from ?? record.source ?? record.start);
    const to = idOf(record.to ?? record.target ?? record.end);
    if (!from || !to) throw new DiagramSpecError(`第 ${index + 1} 条连线缺少 from/to`);
    if (from === to) throw new DiagramSpecError(`连线不能自环：${from}`);
    if (!nodeIds.has(from) || !nodeIds.has(to)) {
      throw new DiagramSpecError(`连线引用了不存在的节点：${from} → ${to}`);
    }
    const key = `${from}->${to}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const labelRaw = record.label ?? record.text;
    const label =
      typeof labelRaw === 'string' && collapse(labelRaw).length > 0
        ? truncate(collapse(labelRaw), 40)
        : undefined;
    edges.push({ from, to, ...(label ? { label } : {}) });
  }
  return edges;
}

function normalizeLanes(payload: JsonRecord, nodes: DiagramSpecNode[]): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  const add = (value: string) => {
    const name = truncate(collapse(value), 24);
    if (!name || seen.has(name)) return;
    seen.add(name);
    ordered.push(name);
  };

  if (Array.isArray(payload.lanes)) {
    for (const item of payload.lanes) {
      if (typeof item === 'string') add(item);
      else {
        const record = asRecord(item);
        const name = record ? record.name ?? record.label ?? record.title : null;
        if (typeof name === 'string') add(name);
      }
    }
  }
  // 模型没给 lanes 时按节点的 lane 出现顺序补齐
  for (const node of nodes) if (node.lane) add(node.lane);

  if (ordered.length === 0) ordered.push('流程');
  if (ordered.length > AI_DIAGRAM_LANE_MAX) {
    throw new DiagramSpecError(`泳道数超过上限 ${AI_DIAGRAM_LANE_MAX}`);
  }

  const allowed = new Set(ordered);
  for (const node of nodes) {
    if (!node.lane || !allowed.has(node.lane)) node.lane = ordered[0];
  }
  return ordered;
}

function degreeMaps(nodes: DiagramSpecNode[], edges: DiagramSpecEdge[]) {
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();
  for (const node of nodes) {
    incoming.set(node.id, []);
    outgoing.set(node.id, []);
  }
  for (const edge of edges) {
    outgoing.get(edge.from)?.push(edge.to);
    incoming.get(edge.to)?.push(edge.from);
  }
  return { incoming, outgoing };
}

function reachableFrom(roots: string[], outgoing: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const queue = [...roots];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const next of outgoing.get(id) ?? []) if (!seen.has(next)) queue.push(next);
  }
  return seen;
}

/** 流程图必须无环；泳道图允许环形（例如审批回退），布局会兜底。 */
function isAcyclic(nodes: DiagramSpecNode[], edges: DiagramSpecEdge[]): boolean {
  const indeg = new Map<string, number>(nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>(nodes.map((node) => [node.id, []]));
  for (const edge of edges) {
    outgoing.get(edge.from)?.push(edge.to);
    indeg.set(edge.to, (indeg.get(edge.to) ?? 0) + 1);
  }
  const queue = nodes.filter((node) => (indeg.get(node.id) ?? 0) === 0).map((node) => node.id);
  let processed = 0;
  while (queue.length > 0) {
    const id = queue.shift()!;
    processed += 1;
    for (const next of outgoing.get(id) ?? []) {
      const left = (indeg.get(next) ?? 0) - 1;
      indeg.set(next, left);
      if (left === 0) queue.push(next);
    }
  }
  return processed === nodes.length;
}

function validateTopology(
  kind: AiDiagramKind,
  nodes: DiagramSpecNode[],
  edges: DiagramSpecEdge[],
  incoming: Map<string, string[]>,
  outgoing: Map<string, string[]>,
): void {
  const roots = nodes.filter((node) => (incoming.get(node.id) ?? []).length === 0).map((node) => node.id);

  if (kind === 'mindmap') {
    if (roots.length !== 1) {
      throw new DiagramSpecError('思维导图必须只有一个根节点');
    }
    if (nodes.some((node) => node.id !== roots[0] && (incoming.get(node.id) ?? []).length !== 1)) {
      throw new DiagramSpecError('思维导图除根节点外，每个节点必须恰好有一条入边');
    }
    if (!isAcyclic(nodes, edges)) {
      throw new DiagramSpecError('思维导图不能有环');
    }
    const reachable = reachableFrom(roots, outgoing);
    if (reachable.size !== nodes.length) {
      throw new DiagramSpecError('思维导图存在没有挂到根上的节点');
    }
    return;
  }

  if (kind === 'flowchart' && !isAcyclic(nodes, edges)) {
    throw new DiagramSpecError('流程图必须是无环的');
  }
  if (roots.length === 0) {
    throw new DiagramSpecError('图表缺少起点（没有入度为 0 的节点）');
  }
  const reachable = reachableFrom(roots, outgoing);
  if (reachable.size !== nodes.length) {
    throw new DiagramSpecError('存在无法从起点到达的节点');
  }
}

/** 根据拓扑推断图形语义，让模型即使只给 kind=process 也能排得像流程图。 */
function inferKinds(
  kind: AiDiagramKind,
  nodes: DiagramSpecNode[],
  incoming: Map<string, string[]>,
  outgoing: Map<string, string[]>,
): void {
  for (const node of nodes) {
    const inCount = (incoming.get(node.id) ?? []).length;
    const outCount = (outgoing.get(node.id) ?? []).length;

    if (kind === 'mindmap') {
      node.kind = inCount === 0 ? 'topic' : 'subtopic';
      continue;
    }
    if (node.kind === 'decision') continue;
    if (node.kind === 'start' || node.kind === 'end') continue;
    if (inCount === 0 && outCount > 0) node.kind = 'start';
    else if (outCount === 0 && inCount > 0) node.kind = 'end';
    else if (/[?？]$/.test(node.label) || /^(是否|判断|检查|校验)/.test(node.label)) node.kind = 'decision';
    else node.kind = 'process';
  }
}

export function parseDiagramSpec(rawText: string, kind: AiDiagramKind): DiagramSpec {
  const payload = extractJsonObject(rawText);
  const record = asRecord(payload);
  if (!record) throw new DiagramSpecError('模型返回的 JSON 顶层必须是对象');
  // 兼容少数模型把结果包在 { "diagram": {...} } 里的情况
  const body = asRecord(record.diagram) ?? record;

  const nodes = normalizeNodes(nodeArrayOf(body));
  const edges = normalizeEdges(edgeArrayOf(body), new Set(nodes.map((node) => node.id)));
  const lanes = kind === 'swimlane' ? normalizeLanes(body, nodes) : undefined;
  // lane 只对泳道图有意义；模型偶尔会给流程图/思维导图也塞 lane，这里清掉避免污染 plan
  if (!lanes) for (const node of nodes) delete node.lane;

  const { incoming, outgoing } = degreeMaps(nodes, edges);
  validateTopology(kind, nodes, edges, incoming, outgoing);
  inferKinds(kind, nodes, incoming, outgoing);

  const titleRaw = body.title;
  const title =
    typeof titleRaw === 'string' && collapse(titleRaw).length > 0
      ? truncate(collapse(titleRaw), 40)
      : undefined;

  return { kind, nodes, edges, ...(lanes ? { lanes } : {}), ...(title ? { title } : {}) };
}
