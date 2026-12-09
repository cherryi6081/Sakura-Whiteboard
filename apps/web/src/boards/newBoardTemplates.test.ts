import { beforeEach, describe, expect, it } from "vitest";
import {
  filterEngineeringTemplates,
  filterMaterialPacks,
  listEngineeringTemplates,
  materialKindLabel,
  takeNewBoardSeed,
  templateOfSeed,
  toNewBoardSeed,
  writeNewBoardSeed,
  type MaterialPackOption,
} from "./newBoardTemplates";
import { choiceKey, listRecentTemplates, recordRecentTemplate } from "./recentTemplates";
import type { RecentOwner } from "./recentBoards";

const store = new Map<string, string>();
const stub: Storage = {
  get length() {
    return store.size;
  },
  clear: () => store.clear(),
  getItem: (key) => store.get(key) ?? null,
  key: (index) => [...store.keys()][index] ?? null,
  removeItem: (key) => void store.delete(key),
  setItem: (key, value) => void store.set(key, String(value)),
};
Object.defineProperty(globalThis, "localStorage", { value: stub, configurable: true });
Object.defineProperty(globalThis, "sessionStorage", { value: stub, configurable: true });

const owner: RecentOwner = { kind: "user", id: "u-1" };

function pack(overrides: Partial<MaterialPackOption> = {}): MaterialPackOption {
  return {
    id: "emoji:demo",
    kind: "emoji",
    name: "奶油小狗",
    slug: "demo",
    count: 12,
    description: "打招呼、撒娇",
    tags: ["可爱", "打招呼"],
    cover: null,
    ...overrides,
  };
}

beforeEach(() => {
  store.clear();
});

describe("工程模板选项", () => {
  it("完整覆盖现有模板，key 唯一且稳定", () => {
    const options = listEngineeringTemplates();
    expect(options.length).toBeGreaterThanOrEqual(78);
    expect(new Set(options.map((option) => option.key)).size).toBe(options.length);
    expect(options[0]?.key).toBe("se.uml");
  });

  it("按分类与关键词筛选", () => {
    const options = listEngineeringTemplates();
    const se = filterEngineeringTemplates(options, "se", "");
    expect(se.length).toBeGreaterThan(0);
    expect(se.every((option) => option.cat === "se")).toBe(true);

    const byName = filterEngineeringTemplates(options, "all", "时序");
    expect(byName.some((option) => option.name.includes("时序"))).toBe(true);

    // 行业名也能命中（分类标签参与搜索）
    const byCat = filterEngineeringTemplates(options, "all", "医疗");
    expect(byCat.length).toBeGreaterThan(0);
  });
});

describe("素材主题包选项", () => {
  it("只按表情包 / 手账素材筛，并支持关键词", () => {
    const packs = [
      pack(),
      pack({ id: "sticker:demo", kind: "sticker", name: "透明水晶", description: "手账点缀", tags: ["手账"] }),
    ];
    expect(filterMaterialPacks(packs, "all", "").length).toBe(2);
    expect(filterMaterialPacks(packs, "sticker", "").map((item) => item.id)).toEqual(["sticker:demo"]);
    expect(filterMaterialPacks(packs, "all", "水晶").map((item) => item.id)).toEqual(["sticker:demo"]);
    expect(filterMaterialPacks(packs, "all", "可爱").length).toBe(1);
    expect(materialKindLabel("emoji")).toBe("表情包");
  });
});

describe("建板选择的传递与最近使用", () => {
  it("空白板不写会话种子", () => {
    expect(toNewBoardSeed({ kind: "blank" })).toBeNull();
    writeNewBoardSeed({ kind: "blank" });
    expect(takeNewBoardSeed()).toBeNull();
  });

  it("模板种子写入后只读取一次", () => {
    const choice = { kind: "template" as const, cat: "se" as const, slug: "uml", name: "UML 类图" };
    writeNewBoardSeed(choice);
    const seed = takeNewBoardSeed();
    expect(seed).toEqual({ kind: "template", cat: "se", slug: "uml" });
    expect(takeNewBoardSeed()).toBeNull();

    if (seed?.kind !== "template") throw new Error("seed 应为工程模板");
    expect(templateOfSeed(seed)?.name).toBe("UML 类图");
  });

  it("最近使用去重、前移、忽略空白板", () => {
    const uml = { kind: "template" as const, cat: "se" as const, slug: "uml", name: "UML 类图" };
    const flow = { kind: "template" as const, cat: "se" as const, slug: "flow", name: "流程图" };
    const demoPack = { kind: "pack" as const, packId: "emoji:demo", name: "奶油小狗", packKind: "emoji" as const };

    recordRecentTemplate(uml, owner);
    recordRecentTemplate(flow, owner);
    recordRecentTemplate(uml, owner);
    recordRecentTemplate({ kind: "blank" }, owner);

    expect(listRecentTemplates(owner).map(choiceKey)).toEqual([
      "template:se:uml",
      "template:se:flow",
    ]);
    expect(choiceKey(demoPack)).toBe("pack:emoji:demo");
  });
});
