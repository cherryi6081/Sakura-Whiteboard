import { describe, expect, it } from "vitest";
import { countFonts, filterFonts, type FontItem } from "./catalog";

function font(overrides: Partial<FontItem>): FontItem {
  return {
    id: "sakura-hand",
    slug: "sakura-hand",
    excalidrawId: 10000,
    name: "樱花手写",
    family: "Sakura Hand",
    category: "hand",
    styles: ["Regular"],
    formats: "WOFF2",
    bytes: 240 * 1024,
    files: [{ name: "sakura-hand.woff2", uri: "/fonts/sakura-hand.woff2" }],
    metrics: { unitsPerEm: 1000, ascender: 800, descender: -200, lineHeight: 1.25 },
    ...overrides,
  };
}

const FONTS = [
  font({}),
  font({
    id: "mincho",
    slug: "mincho",
    name: "明朝体",
    family: "Sakura Mincho",
    category: "serif",
    styles: ["Regular", "Bold"],
    formats: "OTF",
  }),
];

describe("字体素材筛选", () => {
  it("分类计数只统计对应分类", () => {
    expect(countFonts(FONTS, "all")).toBe(2);
    expect(countFonts(FONTS, "hand")).toBe(1);
    expect(countFonts(FONTS, "mono")).toBe(0);
  });

  it("按分类筛选且保持目录顺序", () => {
    expect(filterFonts(FONTS, "serif", "").map((item) => item.id)).toEqual(["mincho"]);
    expect(filterFonts(FONTS, "mono", "")).toEqual([]);
  });

  it("搜索覆盖名称、family、字重与分类，忽略大小写", () => {
    expect(filterFonts(FONTS, "all", "BOLD").map((item) => item.id)).toEqual(["mincho"]);
    expect(filterFonts(FONTS, "all", "手写").map((item) => item.id)).toEqual(["sakura-hand"]);
    expect(filterFonts(FONTS, "all", "otf").map((item) => item.id)).toEqual(["mincho"]);
  });
});
