import { describe, expect, it } from "vitest";
import {
  LEFT_FAR_TREE,
  LEFT_HIGH_TREE,
  LEFT_LOW_TREE,
  LEFT_TREE,
  RIGHT_FAR_TREE,
  RIGHT_HIGH_TREE,
  RIGHT_LOW_TREE,
  RIGHT_TREE,
  type Tree,
} from "./fujiBranches";
import { flexAt, flexSpans } from "./branchFlex";

const TREES: Array<[string, Tree]> = [
  ["右侧前景", RIGHT_TREE],
  ["左侧前景", LEFT_TREE],
  ["右侧背景", RIGHT_FAR_TREE],
  ["左侧背景", LEFT_FAR_TREE],
  ["右侧高位丛", RIGHT_HIGH_TREE],
  ["右侧低位丛", RIGHT_LOW_TREE],
  ["左侧高位丛", LEFT_HIGH_TREE],
  ["左侧低位丛", LEFT_LOW_TREE],
];

describe("枝条柔度（三维枝条与花的公共风摆权重）", () => {
  it.each(TREES)("%s：每段都有柔度，主干从 0 起、最远处收到 1", (_name, tree) => {
    const spans = flexSpans(tree);
    expect(spans.size).toBe(tree.segments.length);
    expect(spans.get(tree.segments[0].id)?.start).toBe(0);

    let max = 0;
    for (const span of spans.values()) {
      expect(span.start).toBeGreaterThanOrEqual(0);
      expect(span.end).toBeGreaterThan(span.start);
      expect(span.end).toBeLessThanOrEqual(1 + 1e-9);
      max = Math.max(max, span.end);
    }
    expect(max).toBeCloseTo(1, 6);
  });

  it.each(TREES)("%s：子枝的柔度不早于父枝，沿父链单调累积", (_name, tree) => {
    const spans = flexSpans(tree);
    for (const segment of tree.segments) {
      if (!segment.parent) continue;
      const parent = spans.get(segment.parent);
      const child = spans.get(segment.id);
      expect(parent).toBeDefined();
      expect(child).toBeDefined();
      expect(child!.start).toBeGreaterThanOrEqual(parent!.start);
      expect(child!.end).toBeGreaterThan(child!.start);
    }
  });

  it.each(TREES)("%s：段内弧长比例线性插值，两端与区间一致", (_name, tree) => {
    const spans = flexSpans(tree);
    for (const segment of tree.segments) {
      const span = spans.get(segment.id)!;
      expect(flexAt(spans, segment.id, 0)).toBeCloseTo(span.start, 9);
      expect(flexAt(spans, segment.id, 1)).toBeCloseTo(span.end, 9);
      expect(flexAt(spans, segment.id, 0.5)).toBeCloseTo((span.start + span.end) / 2, 9);
      // 越界比例夹到端点，不会把花吹到树外
      expect(flexAt(spans, segment.id, -3)).toBeCloseTo(span.start, 9);
      expect(flexAt(spans, segment.id, 4)).toBeCloseTo(span.end, 9);
    }
  });

  it.each(TREES)("%s：花心落在 0–1，梢头的花最会摆", (_name, tree) => {
    const spans = flexSpans(tree);
    let max = 0;
    for (const blossom of tree.blossoms) {
      const flex = flexAt(spans, blossom.segmentId, blossom.t);
      // 花不会挂在根部：即使是主干中段的花，也必须离开零点
      expect(flex).toBeGreaterThan(0.1);
      expect(flex).toBeLessThanOrEqual(1);
      max = Math.max(max, flex);
    }
    // 至少有一朵挂在真正的梢头（风摆权重最满的那一档）
    expect(max).toBeGreaterThan(0.8);
  });

  it("查不到的枝段按最远的梢处理，宁可多摆一点", () => {
    const spans = flexSpans(RIGHT_TREE);
    expect(flexAt(spans, "不存在-1", 0.5)).toBe(1);
  });
});
