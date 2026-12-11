import { describe, expect, it } from "vitest";
import type { EmojiAsset, EmojiTheme } from "../emoji/types";
import type { Template, TemplateCat } from "../templates";
import { templateSvgDataUrl } from "../templates/files";
import {
  buildIndexPacks,
  buildPacks,
  buildTemplatePacks,
  countPacks,
  filterPacks,
  isBoardReturnPath,
  matchesPack,
  templatePackExtras,
  withTemplatePackExtras,
} from "./libraryPageModel";

function asset(id: string, options: Partial<EmojiAsset> = {}): EmojiAsset {
  return {
    id,
    topic: "demo",
    topicLabel: "演示主题",
    topicShort: "演示",
    topicGuide: "",
    seq: 1,
    name: id,
    shortName: id,
    sourceFile: id,
    format: "png",
    width: 360,
    height: 360,
    bytes: 1024,
    hash: id,
    frames: 1,
    durationMs: 0,
    animated: false,
    tags: [],
    source: "builtin",
    ...options,
  };
}

function theme(
  slug: string,
  label: string,
  assets: EmojiAsset[],
  options: Partial<EmojiTheme> = {},
): EmojiTheme {
  return {
    slug,
    label,
    short: label,
    guide: `${label}的引导语`,
    guideLong: "",
    folder: slug,
    animated: assets.some((item) => item.animated),
    tags: [`${label}标签`],
    assets,
    count: assets.length,
    bytes: assets.reduce((sum, item) => sum + item.bytes, 0),
    formats: "PNG",
    dims: "360×360",
    source: "builtin",
    ...options,
  };
}

function template(cat: Template["cat"], slug: string, name: string): Template {
  return {
    cat,
    slug,
    prio: "P0",
    name,
    build: () => [],
  };
}

const themes = [
  theme("hello", "奶油小狗", [asset("hello.a"), asset("hello.b")], { addedAt: 20 }),
  theme("fluffy", "炸毛猫", [asset("fluffy.a")], { addedAt: 10 }),
  // 内置手账包没有 packId，也必须归到手账素材
  theme("pink", "粉色心跳", [asset("pink.a")], { addedAt: 15 }),
  theme("manga-eyes", "漫画眼特写", [asset("manga.a")], {
    addedAt: 5,
    packId: "bundle.manga-eyes",
    source: "download",
  }),
];

const templates = [
  template("se", "uml", "UML 类图"),
  template("se", "flow", "流程图"),
  template("se", "usecase", "用例图"),
  template("pm", "gantt", "甘特图"),
];

const packs = buildPacks(themes, templates);

describe("buildPacks", () => {
  it("把表情包、手账素材与工程模板都聚合成包", () => {
    expect(packs.map((pack) => pack.id)).toEqual([
      "emoji:hello",
      "emoji:fluffy",
      "sticker:pink",
      "sticker:manga-eyes",
      "template:se",
      "template:pm",
    ]);
    expect(packs[0]?.count).toBe(2);
    expect(packs[2]?.kind).toBe("sticker");
    expect(packs[4]?.count).toBe(3);
    expect(packs[4]?.formats).toBe("SVG");
  });

  it("作者按真实来源标记", () => {
    expect(packs[0]?.author).toBe("Sakura 官方");
    expect(packs[3]?.author).toBe("站内下载");
  });
});

describe("filterPacks", () => {
  it("分类只在包之间筛选", () => {
    expect(filterPacks(packs, "emoji", "", "updated").map((pack) => pack.id)).toEqual([
      "emoji:hello",
      "emoji:fluffy",
    ]);
    expect(filterPacks(packs, "template", "", "items").map((pack) => pack.id)).toEqual([
      "template:se",
      "template:pm",
    ]);
  });

  it("搜索命中包名、作者或包内素材名", () => {
    expect(filterPacks(packs, "all", "奶油", "updated").map((pack) => pack.id)).toEqual(["emoji:hello"]);
    expect(filterPacks(packs, "all", "站内下载", "updated").map((pack) => pack.id)).toEqual([
      "sticker:manga-eyes",
    ]);
    expect(filterPacks(packs, "all", "hello.a", "updated").map((pack) => pack.id)).toEqual([
      "emoji:hello",
    ]);
    expect(filterPacks(packs, "all", "UML", "updated").map((pack) => pack.id)).toEqual(["template:se"]);
  });

  it("搜索与分类可以叠加，结果仍是包", () => {
    expect(filterPacks(packs, "template", "甘特", "updated").map((pack) => pack.id)).toEqual([
      "template:pm",
    ]);
    expect(filterPacks(packs, "emoji", "UML", "updated")).toEqual([]);
  });

  it("排序只重排包", () => {
    expect(filterPacks(packs, "all", "", "updated")[0]?.id).toBe("emoji:hello");
    expect(filterPacks(packs, "all", "", "items")[0]?.id).toBe("template:se");
    const bySize = filterPacks(packs, "all", "", "size").map((pack) => pack.bytes);
    expect(bySize).toEqual([...bySize].sort((a, b) => a - b));
  });

  it("matchesPack 对空关键词恒为真", () => {
    expect(matchesPack(packs[0]!, "")).toBe(true);
    expect(matchesPack(packs[0]!, "   ")).toBe(true);
  });
});

describe("buildIndexPacks", () => {
  it("模板包只建摘要，封面与字节按需补全", () => {
    const summary = buildTemplatePacks(templates, []);
    expect(summary).toHaveLength(2);
    expect(summary[0]).toMatchObject({ id: "template:se", count: 3, formats: "SVG", bytes: 0 });
    expect(summary[0]?.coverSlots).toBeUndefined();

    const extras = templatePackExtras(summary[0]!);
    const filled = withTemplatePackExtras(summary[0]!, extras);
    expect(filled.coverSlots).toHaveLength(3);
    expect(filled.coverSlots?.[0]?.url).toMatch(/^data:image\/svg\+xml/);
    expect(filled.bytes).toBeGreaterThan(0);
    // 摘要对象本身不被修改，页面按 id 合并补全结果
    expect(summary[0]?.bytes).toBe(0);
  });

  it("轻量索引同样只追加模板包摘要", () => {
    const packs = buildIndexPacks([], templates, []);
    expect(packs.map((pack) => pack.id)).toEqual(["template:se", "template:pm"]);
    expect(packs.every((pack) => pack.coverSlots === undefined)).toBe(true);
  });
});

describe("templatePackExtras 封面隔离", () => {
  /** 每个模板画一个不同宽度的矩形，保证不同条目生成的 SVG 可区分 */
  const rectTemplate = (cat: TemplateCat, slug: string, width: number): Template => ({
    cat,
    slug,
    prio: "P0",
    name: slug,
    build: (() => [{ type: "rectangle", x: 0, y: 0, width, height: 24 }]) as unknown as Template["build"],
  });

  it("封面只由本包条目生成，不同包之间不会互相串图", () => {
    const a = buildTemplatePacks(
      [rectTemplate("se", "a1", 40), rectTemplate("se", "a2", 80)],
      [],
    );
    const b = buildTemplatePacks([rectTemplate("pm", "b1", 120)], []);
    const extrasA = templatePackExtras(a[0]!);
    const extrasB = templatePackExtras(b[0]!);

    // 本包内：封面就是本包前四个条目的 SVG，顺序一致
    expect(extrasA.covers).toEqual(
      a[0]!.items.slice(0, 4).map((item) => ({
        id: `${item.cat}.${item.slug}`,
        url: templateSvgDataUrl(item),
      })),
    );
    expect(extrasB.covers).toEqual(
      b[0]!.items.slice(0, 4).map((item) => ({
        id: `${item.cat}.${item.slug}`,
        url: templateSvgDataUrl(item),
      })),
    );
    // 跨包：封面槽没有交集，不会借用别的包
    const urlsA = extrasA.covers.map((cover) => cover.url);
    const urlsB = extrasB.covers.map((cover) => cover.url);
    expect(urlsA.some((url) => urlsB.includes(url))).toBe(false);
    expect(extrasA.covers.some((cover) => extrasB.covers.some((other) => other.id === cover.id))).toBe(false);
  });

  it("每一格封面都必须属于本包条目，别的包的图进不来", () => {
    const a = buildTemplatePacks([rectTemplate("se", "d1", 40), rectTemplate("se", "d2", 80)], []);
    const b = buildTemplatePacks([rectTemplate("pm", "e1", 120)], []);
    const filledA = withTemplatePackExtras(a[0]!, templatePackExtras(a[0]!));
    const filledB = withTemplatePackExtras(b[0]!, templatePackExtras(b[0]!));

    const ownIds = new Set(filledA.items.map((item) => `${item.cat}.${item.slug}`));
    for (const slot of filledA.coverSlots ?? []) {
      // 渲染层只接受 id 属于本包 items 的槽，且 url 必须正好是该条目渲染的 SVG
      expect(ownIds.has(slot.id)).toBe(true);
      const item = filledA.items.find((candidate) => `${candidate.cat}.${candidate.slug}` === slot.id)!;
      expect(slot.url).toBe(templateSvgDataUrl(item));
      // 另一包的封面槽既不在本包 items 里，url 也不等于任何本包封面
      expect(filledB.coverSlots?.some((other) => other.url === slot.url)).toBe(false);
    }
  });

  it("槽数量不超过四格，缺失的格子留空而不是复用同一张图", () => {
    const packs = buildTemplatePacks([rectTemplate("se", "f1", 60)], []);
    const filled = withTemplatePackExtras(packs[0]!, templatePackExtras(packs[0]!));
    expect(filled.coverSlots).toHaveLength(1);
    // 只有一格有图；渲染层按 index 取槽，其余 index 拿到 undefined → 中性骨架
    expect(filled.coverSlots?.[1]).toBeUndefined();
  });

  it("补全结果按 pack.id 合并，且不改写摘要包", () => {
    const packs = buildTemplatePacks([rectTemplate("se", "c1", 60)], []);
    const summary = packs[0]!;
    const filled = withTemplatePackExtras(summary, templatePackExtras(summary));

    expect(filled.id).toBe("template:se");
    expect(filled.coverSlots).toHaveLength(1);
    expect(summary.coverSlots).toBeUndefined();
    expect(summary.bytes).toBe(0);
  });
});

describe("countPacks", () => {
  it("分类计数按包计算", () => {
    expect(countPacks(packs, "all")).toBe(6);
    expect(countPacks(packs, "emoji")).toBe(2);
    expect(countPacks(packs, "sticker")).toBe(2);
    expect(countPacks(packs, "template")).toBe(2);
  });
});

describe("isBoardReturnPath", () => {
  it("只有 /board/<12 位> 才允许回板插入，分享参数不影响判断", () => {
    expect(isBoardReturnPath("/board/AbCdEf123456")).toBe(true);
    expect(isBoardReturnPath("/board/AbCdEf123456?share=1")).toBe(true);
    expect(isBoardReturnPath("/board/AbCdEf123456#c")).toBe(true);
    expect(isBoardReturnPath("/boards")).toBe(false);
    expect(isBoardReturnPath("/library?from=/board/AbCdEf123456")).toBe(false);
    expect(isBoardReturnPath(null)).toBe(false);
  });
});
