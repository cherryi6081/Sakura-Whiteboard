import { describe, expect, it } from "vitest";
import {
  clampPresentationZoom,
  collectPresentationFrames,
  moveFrameOrder,
  orderPresentationFrames,
  planFrameViewport,
  presentationFrameLabel,
  viewportChanged,
} from "./presentationFrames";

const frame = (id: string, x: number, y: number, width = 400, height = 300, name = "") => ({
  id,
  type: "frame",
  x,
  y,
  width,
  height,
  name,
  isDeleted: false,
});

describe("collectPresentationFrames", () => {
  it("只收未删除的 frame，并按从上到下、从左到右排序", () => {
    const frames = collectPresentationFrames([
      frame("b", 600, 0),
      frame("a", 0, 0),
      frame("c", 0, 500),
      { id: "gone", type: "frame", x: 0, y: 0, width: 10, height: 10, isDeleted: true },
      { id: "rect", type: "rectangle", x: 0, y: 0, width: 10, height: 10, isDeleted: false },
      frame("zero", 0, 0, 0, 0),
    ]);
    expect(frames.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });
});

describe("presentationFrameLabel", () => {
  it("优先使用 frame 名称，否则回退 Frame 序号", () => {
    expect(presentationFrameLabel({ id: "a", name: "开场", x: 0, y: 0, width: 1, height: 1 }, 0)).toBe("开场");
    expect(presentationFrameLabel({ id: "a", name: "", x: 0, y: 0, width: 1, height: 1 }, 2)).toBe("Frame 3");
  });
});

describe("orderPresentationFrames", () => {
  it("自定义顺序优先，未列出的按默认顺序追加", () => {
    const frames = collectPresentationFrames([frame("a", 0, 0), frame("b", 0, 100), frame("c", 0, 200)]);
    expect(orderPresentationFrames(frames, ["c", "a"]).map((item) => item.id)).toEqual(["c", "a", "b"]);
  });
});

describe("moveFrameOrder", () => {
  it("上移 / 下移，越界保持原样", () => {
    expect(moveFrameOrder(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
    expect(moveFrameOrder(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveFrameOrder(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
  });
});

describe("planFrameViewport", () => {
  it("按 Frame 尺寸拟合到可视区中心", () => {
    const plan = planFrameViewport({
      frame: { id: "a", name: "", x: 100, y: 50, width: 400, height: 200 },
      rect: { left: 0, top: 0, width: 1000, height: 600 },
      offsetLeft: 0,
      offsetTop: 0,
    });
    expect(plan).not.toBeNull();
    // 横向更紧：920 / 400 = 2.3（纵向 520 / 200 = 2.6）
    expect(plan?.zoom).toBeCloseTo(2.3, 5);
    // 中心对齐：scroll = 500 / 2.3 - 300
    expect(plan?.scrollX).toBeCloseTo(500 / 2.3 - 300, 5);
    expect(plan?.scrollY).toBeCloseTo(300 / 2.3 - 150, 5);
  });

  it("可视区为 0 时返回 null", () => {
    expect(
      planFrameViewport({
        frame: { id: "a", name: "", x: 0, y: 0, width: 10, height: 10 },
        rect: { left: 0, top: 0, width: 0, height: 0 },
        offsetLeft: 0,
        offsetTop: 0,
      }),
    ).toBeNull();
  });
});

describe("clampPresentationZoom", () => {
  it("夹在库的可接受区间", () => {
    expect(clampPresentationZoom(100)).toBe(4);
    expect(clampPresentationZoom(0.001)).toBe(0.1);
    expect(clampPresentationZoom(Number.NaN)).toBe(1);
  });
});

describe("viewportChanged", () => {
  it("微小的浮点差异不算变化", () => {
    expect(
      viewportChanged(
        { zoom: 1, scrollX: 10, scrollY: 20 },
        { zoom: 1.0001, scrollX: 10.2, scrollY: 20.2 },
      ),
    ).toBe(false);
    expect(
      viewportChanged(
        { zoom: 1, scrollX: 10, scrollY: 20 },
        { zoom: 1.1, scrollX: 10, scrollY: 20 },
      ),
    ).toBe(true);
  });
});
