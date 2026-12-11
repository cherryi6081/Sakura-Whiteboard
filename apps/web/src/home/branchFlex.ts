import { polylineLength, type BranchSegment, type Tree, type Vec } from "./fujiBranches";

/**
 * 枝条「柔度」：每一段枝相对树干根部的结构距离，归一到 0–1。
 *
 * 为什么需要它：三维枝条的风摆必须按「离根多远」加权 —— 根不动、梢轻摆，
 * 整棵树才像一体的；枝上的花也要用同一个数，位移公式一致，花才不会离开枝。
 * 距离沿父枝的弧长累积（子枝挂点用投影求得），所以续段与分叉都连续，
 * 不会因为枝段被切成多截而出现台阶。
 */

/** 柔度区间：该段枝起点 / 终点处的柔度，二者之间的点按弧长线性插值 */
export type FlexSpan = { start: number; end: number };

/** 点投影到折线上的弧长比例（0–1） */
function projectT(points: ReadonlyArray<Vec>, p: Vec): number {
  const total = polylineLength(points) || 1;
  let acc = 0;
  let best = { t: 0, d: Infinity };
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const l2 = abx * abx + aby * aby || 1;
    const k = Math.min(1, Math.max(0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby) / l2));
    const dx = p[0] - (a[0] + abx * k);
    const dy = p[1] - (a[1] + aby * k);
    const d = dx * dx + dy * dy;
    if (d < best.d) best = { t: (acc + Math.sqrt(l2) * k) / total, d };
    acc += Math.sqrt(l2);
  }
  return best.t;
}

/** 全树自检用的柔度表：键是枝段 id，值是该段的柔度区间（已归一化到 0–1） */
export function flexSpans(tree: Tree): Map<string, FlexSpan> {
  const raw = new Map<string, FlexSpan>();

  const resolve = (segment: BranchSegment): FlexSpan => {
    const cached = raw.get(segment.id);
    if (cached) return cached;
    const length = polylineLength(segment.points);
    const parent = segment.parent ? tree.byId.get(segment.parent) : undefined;
    const start = parent ? (() => {
      const span = resolve(parent);
      return span.start + (span.end - span.start) * projectT(parent.points, segment.points[0]);
    })() : 0;
    const span = { start, end: start + length };
    raw.set(segment.id, span);
    return span;
  };

  for (const segment of tree.segments) resolve(segment);

  let max = 0;
  for (const span of raw.values()) max = Math.max(max, span.end);
  const divisor = max || 1;

  const out = new Map<string, FlexSpan>();
  for (const [id, span] of raw) out.set(id, { start: span.start / divisor, end: span.end / divisor });
  return out;
}

/** 某段枝上弧长比例 t 处的柔度；查不到时按最远的梢处理，宁可多摆一点 */
export function flexAt(spans: ReadonlyMap<string, FlexSpan>, segmentId: string, t: number): number {
  const span = spans.get(segmentId);
  if (!span) return 1;
  const k = Math.min(1, Math.max(0, t));
  return span.start + (span.end - span.start) * k;
}
