import { describe, expect, it } from "vitest";
import { isInteractionBusy, planViewportFit, sceneBounds } from "./fitViewport";

const bounds = { minX: 100, minY: 100, maxX: 1150, maxY: 440 };
const base = { bounds, scrollX: 0, scrollY: 0, offsetLeft: 0, offsetTop: 0, zoom: 1 };

describe("planViewportFit", () => {
  it("内容完整落在可视区时不动视口", () => {
    expect(
      planViewportFit({ ...base, rect: { left: 0, top: 0, width: 1440, height: 900 } }),
    ).toBeNull();
  });

  it("窗口缩到 1024 时按包围盒缩到 0.929", () => {
    const plan = planViewportFit({
      ...base,
      rect: { left: 0, top: 0, width: 1024, height: 768 },
    });
    expect(plan).not.toBeNull();
    expect(plan!.zoom).toBeCloseTo((1024 - 48) / 1050, 4);
    // 居中：内容中心落在视口中心
    expect((bounds.minX + bounds.maxX) / 2 + plan!.scrollX).toBeCloseTo(512 / plan!.zoom, 4);
    expect((bounds.minY + bounds.maxY) / 2 + plan!.scrollY).toBeCloseTo(384 / plan!.zoom, 4);
  });

  it("窗口缩到 800 时继续缩到 0.716", () => {
    const plan = planViewportFit({
      ...base,
      rect: { left: 0, top: 0, width: 800, height: 600 },
    });
    expect(plan!.zoom).toBeCloseTo((800 - 48) / 1050, 4);
  });

  it("窗口拉回变大时恢复缩窗前的 zoom", () => {
    const plan = planViewportFit({
      ...base,
      zoom: (800 - 48) / 1050,
      rect: { left: 0, top: 0, width: 1440, height: 900 },
      restoreZoom: 1,
    });
    expect(plan).not.toBeNull();
    expect(plan!.zoom).toBe(1);
  });

  it("拉回后仍放不下时按拟合值回填，而不是硬恢复", () => {
    const plan = planViewportFit({
      ...base,
      zoom: 0.5,
      rect: { left: 0, top: 0, width: 800, height: 600 },
      restoreZoom: 1,
    });
    expect(plan!.zoom).toBeCloseTo((800 - 48) / 1050, 4);
  });

  it("没有「变大」时不恢复（面板开合不把 zoom 拉回）", () => {
    expect(
      planViewportFit({
        ...base,
        zoom: (800 - 48) / 1050,
        rect: { left: 0, top: 0, width: 1440, height: 900 },
        restoreZoom: null,
      }),
    ).toBeNull();
  });

  it("只是被平移出视口时保持 zoom，只重新居中", () => {
    const plan = planViewportFit({
      ...base,
      scrollX: 900,
      rect: { left: 0, top: 0, width: 1440, height: 900 },
    });
    expect(plan).not.toBeNull();
    expect(plan!.zoom).toBe(1);
    expect((bounds.minX + bounds.maxX) / 2 + plan!.scrollX).toBeCloseTo(720, 4);
  });

  it("极端窄视口把 zoom 钳在 0.1", () => {
    const plan = planViewportFit({
      ...base,
      rect: { left: 0, top: 0, width: 60, height: 600 },
    });
    expect(plan!.zoom).toBe(0.1);
  });

  it("可视区扣掉右侧悬浮侧栏后按剩余宽度居中，不放大", () => {
    const plan = planViewportFit({
      ...base,
      rect: { left: 0, top: 0, width: 1440 - 294, height: 900 },
    });
    expect(plan).not.toBeNull();
    // 剩余宽度 1146 能放下 1050 的内容，当前 zoom=1 已比拟合值小，保持 1
    expect(plan!.zoom).toBe(1);
    expect((bounds.minX + bounds.maxX) / 2 + plan!.scrollX).toBeCloseTo(1146 / 2, 4);
  });

  it("空画布 / 尺寸退化的包围盒返回 null", () => {
    expect(sceneBounds([])).toBeNull();
    expect(sceneBounds([{ x: 10, y: 10, width: 0, height: 0, isDeleted: false }])).toBeNull();
    expect(sceneBounds([{ x: 10, y: 10, width: 0, height: 0, isDeleted: true }])).toBeNull();
  });

  it("可视区比留白还窄时不做处理", () => {
    expect(
      planViewportFit({ ...base, rect: { left: 0, top: 0, width: 30, height: 600 } }),
    ).toBeNull();
  });
});

describe("isInteractionBusy", () => {
  it("空闲时返回 false", () => {
    expect(isInteractionBusy({ cursorButton: "up" })).toBe(false);
  });

  it.each([
    ["拖动画布", { cursorButton: "down" }],
    ["画新元素", { newElement: {} }],
    ["框选", { selectionElement: {} }],
    ["缩放元素", { resizingElement: {} }],
    ["多点线性", { multiElement: {} }],
    ["拖动选中元素", { selectedElementsAreBeingDragged: true }],
    ["文本编辑", { editingTextElement: {} }],
    ["线性编辑", { editingLinearElement: {} }],
  ])("%s 时返回 true", (_label, state) => {
    expect(isInteractionBusy(state as never)).toBe(true);
  });
});
