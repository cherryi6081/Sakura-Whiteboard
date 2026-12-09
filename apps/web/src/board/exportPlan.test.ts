import { describe, expect, it } from "vitest";
import {
  buildExportFileName,
  estimateExportPixels,
  exportAppStateOf,
  exportContentBounds,
  exportStamp,
  imageFileIds,
  liveSceneElements,
  missingImageFileIds,
  planExportPages,
  planRectTiles,
  sanitizeExportTitle,
} from "./exportPlan";

describe("sanitizeExportTitle", () => {
  it("把文件系统非法字符换成 -", () => {
    expect(sanitizeExportTitle('季度/复盘\\v2: "最终"')).toBe("季度-复盘-v2- -最终-");
    expect(sanitizeExportTitle("*?<>|")).toBe("-----");
  });

  it("压缩空白并去掉开头连续的点", () => {
    expect(sanitizeExportTitle("  ..  三 月   规划  ")).toBe("三 月 规划");
  });

  it("超长标题截到 60 字", () => {
    expect(sanitizeExportTitle("板".repeat(80))).toHaveLength(60);
  });

  it("空标题与只含非法字符的标题回退成「白板」", () => {
    expect(sanitizeExportTitle("   ")).toBe("白板");
    expect(sanitizeExportTitle("///")).toBe("---");
    expect(sanitizeExportTitle("..")).toBe("白板");
  });
});

describe("exportStamp / buildExportFileName", () => {
  const date = new Date(2026, 2, 4, 9, 5);

  it("时间戳是本地时间 yyyyMMdd-HHmm", () => {
    expect(exportStamp(date)).toBe("20260304-0905");
  });

  it("文件名 = 安全板名 + 时间戳 + 扩展名", () => {
    expect(buildExportFileName("路线图", "png", date)).toBe("路线图-20260304-0905.png");
    expect(buildExportFileName("路线图", "svg", date)).toBe("路线图-20260304-0905.svg");
    expect(buildExportFileName("路线图", "pdf", date)).toBe("路线图-20260304-0905.pdf");
    expect(buildExportFileName("路线图", "pptx", date)).toBe("路线图-20260304-0905.pptx");
  });

  it("空标题用「白板」兜底", () => {
    expect(buildExportFileName("", "png", date)).toBe("白板-20260304-0905.png");
  });
});

describe("liveSceneElements / imageFileIds / missingImageFileIds", () => {
  const elements = [
    { id: "r1", type: "rectangle" },
    { id: "i1", type: "image", fileId: "asset-a" },
    { id: "dead", type: "image", fileId: "asset-b", isDeleted: true },
    { id: "i2", type: "image", fileId: "asset-a" },
    { id: "i3", type: "image" },
  ];

  it("导出只保留未删除元素", () => {
    expect(liveSceneElements(elements).map((item) => item.id)).toEqual(["r1", "i1", "i2", "i3"]);
  });

  it("图片 fileId 去重且忽略非图片元素", () => {
    expect(imageFileIds(liveSceneElements(elements))).toEqual(["asset-a"]);
  });

  it("missingImageFileIds 只返回还没有字节的图", () => {
    expect(missingImageFileIds(liveSceneElements(elements), {})).toEqual(["asset-a"]);
    expect(missingImageFileIds(liveSceneElements(elements), { "asset-a": {} })).toEqual([]);
    expect(missingImageFileIds(liveSceneElements(elements), null)).toEqual(["asset-a"]);
  });
});

describe("exportAppStateOf", () => {
  it("强制白底、不暗色、不嵌入场景", () => {
    const state = exportAppStateOf({ viewBackgroundColor: "#121212", exportScale: 2, theme: "dark" });
    expect(state.exportBackground).toBe(true);
    expect(state.viewBackgroundColor).toBe("#ffffff");
    expect(state.exportWithDarkMode).toBe(false);
    expect(state.exportEmbedScene).toBe(false);
    expect(state.exportScale).toBe(2);
    expect(state.theme).toBe("dark");
  });

  it("未设置导出倍率时按 1 倍", () => {
    expect(exportAppStateOf({}).exportScale).toBe(1);
  });

  it("透明背景只关闭铺底，其余口径与白底一致", () => {
    const state = exportAppStateOf({ viewBackgroundColor: "#121212" }, "transparent");
    expect(state.exportBackground).toBe(false);
    expect(state.viewBackgroundColor).toBe("#ffffff");
    expect(state.exportWithDarkMode).toBe(false);
    expect(state.exportEmbedScene).toBe(false);
  });
});

describe("exportContentBounds / estimateExportPixels", () => {
  const elements = [
    { id: "a", type: "rectangle", x: 100, y: 50, width: 200, height: 100 },
    { id: "dead", type: "rectangle", x: -1000, y: -1000, width: 50, height: 50, isDeleted: true },
    { id: "b", type: "ellipse", x: 250, y: 120, width: 100, height: 80 },
  ];

  it("只统计未删除元素的外接矩形", () => {
    expect(exportContentBounds(elements)).toEqual({ x: 100, y: 50, width: 250, height: 150 });
  });

  it("空画布返回 null / 0 像素", () => {
    expect(exportContentBounds([{ id: "x", type: "rectangle", isDeleted: true }])).toBeNull();
    expect(estimateExportPixels([])).toBe(0);
  });

  it("估算值包含 16px 留白与倍率", () => {
    // (250 + 32) * (150 + 32) * 4
    expect(estimateExportPixels(elements, 2)).toBe((250 + 32) * (150 + 32) * 4);
  });
});

describe("planRectTiles", () => {
  it("未超过单图上限时保持一整块", () => {
    expect(planRectTiles({ x: 0, y: 0, width: 800, height: 600 }, 2)).toEqual([
      { x: 0, y: 0, width: 800, height: 600 },
    ]);
  });

  it("超过 24MP 时切成多块，且每块都不超限", () => {
    const tiles = planRectTiles({ x: 0, y: 0, width: 10000, height: 10000 }, 1);
    expect(tiles.length).toBeGreaterThan(1);
    for (const tile of tiles) {
      expect(tile.width * tile.height).toBeLessThanOrEqual(24_000_000);
    }
    // 覆盖原矩形：最右 / 最下块的边缘与矩形一致
    const maxX = Math.max(...tiles.map((tile) => tile.x + tile.width));
    const maxY = Math.max(...tiles.map((tile) => tile.y + tile.height));
    expect(maxX).toBeCloseTo(10000, 5);
    expect(maxY).toBeCloseTo(10000, 5);
  });

  it("高倍率下也会按像素而非逻辑尺寸切块", () => {
    const tiles = planRectTiles({ x: 0, y: 0, width: 4000, height: 4000 }, 2, 24_000_000);
    expect(tiles.length).toBe(4);
    expect(tiles.every((tile) => tile.width * tile.height * 4 <= 24_000_000)).toBe(true);
  });
});

describe("planExportPages", () => {
  const frame = (id: string, x: number, y: number, width = 800, height = 600, name = "") => ({
    id,
    type: "frame",
    x,
    y,
    width,
    height,
    name,
    isDeleted: false,
  });

  it("没有 Frame 时只有一张整画布页，行为与旧导出一致", () => {
    const pages = planExportPages(
      [{ id: "r", type: "rectangle", x: 100, y: 50, width: 200, height: 100 }],
      { scale: 1 },
    );
    expect(pages).toHaveLength(1);
    expect(pages[0]).toMatchObject({
      kind: "canvas",
      width: 232,
      height: 132,
      originX: 84,
      originY: 34,
    });
    expect(pages[0]!.images).toEqual([{ x: 0, y: 0, width: 232, height: 132 }]);
  });

  it("按 Frame 分页：顺序按位置，页面尺寸就是 Frame 尺寸", () => {
    const pages = planExportPages(
      [
        { id: "child", type: "rectangle", x: 10, y: 10, width: 20, height: 20, frameId: "f1" },
        frame("f2", 0, 1000, 400, 300, "第二页"),
        frame("f1", 0, 0, 800, 600, "第一页"),
      ],
      { scope: "frames", scale: 2 },
    );
    expect(pages.map((page) => page.frameId)).toEqual(["f1", "f2"]);
    expect(pages.map((page) => page.name)).toEqual(["第一页", "第二页"]);
    expect(pages[0]).toMatchObject({ width: 800, height: 600, scale: 2, originX: 0, originY: 0 });
    expect(pages[1]!.images).toEqual([{ x: 0, y: 0, width: 400, height: 300 }]);
  });

  it("没有 Frame 时帧模式返回空数组，由 UI 提示", () => {
    expect(
      planExportPages([{ id: "r", type: "rectangle", x: 0, y: 0, width: 10, height: 10 }], {
        scope: "frames",
      }),
    ).toEqual([]);
  });
});
