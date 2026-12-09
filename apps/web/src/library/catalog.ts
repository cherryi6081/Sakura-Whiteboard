/**
 * 素材库目录（唯一真源）：整图模板 + 可复用元件。
 *
 * `CATALOG` 数组顺序（模板在前、元件在后）是播种与兜底顺序；面板一级按
 * `CAT_LABEL` 的行业分组展示。条目 id 统一为 `sakura.<cat>.<slug>`，
 * 加上版本与主题后才是 library item id。
 */
import type { Skeleton } from "./draw";
import type { Palette } from "./spec";
import type { TemplateCat } from "./templates";
import { TEMPLATES } from "./templates";
import { COMPONENTS } from "./components";

export type CatalogKind = "template" | "component";

export type CatalogEntry = {
  /** 不带版本/主题的条目 id：`sakura.<cat>.<slug>` */
  id: string;
  cat: TemplateCat;
  kind: CatalogKind;
  name: string;
  slug: string;
  build: (p: Palette) => Skeleton[];
};

/**
 * 素材库类别条（唯一真源）。
 *
 * 不设「全部」：它和各类别展示同一批元素，属于重复展示。默认落在第一项。
 * `prefixes` 按 library item id 前缀归档；省略 prefixes 的类别是兜底（我的素材）。
 * 「表情包」不是原生库条目，由 NativeLibraryTools 的 EmojiBrowser 接管渲染；
 * 这里保留前缀只为类别计数与搜索文案。以后导入手账，只需追加一条 `{ id, label, prefixes }`。
 */
export type LibraryCategory = { id: string; label: string; prefixes?: string[] };

export const LIBRARY_CATEGORIES: LibraryCategory[] = [
  { id: "eng", label: "模板", prefixes: ["sakura."] },
  { id: "emoji", label: "表情包", prefixes: ["sakura.emoji."] },
  // L423 / L445 / 透明水晶_30 单独归到「手账素材」，不再混在表情包里
  { id: "handbook", label: "手账素材" },
  { id: "mine", label: "我的素材" },
];

export const DEFAULT_CATEGORY = LIBRARY_CATEGORIES[0].id;

/** library item id → 类别 id；取最长命中前缀（emoji 比通用 sakura. 更具体） */
export function categoryOfItem(itemId: string): string {
  let hit: LibraryCategory | null = null;
  let hitLength = 0;
  for (const category of LIBRARY_CATEGORIES) {
    for (const prefix of category.prefixes ?? []) {
      if (itemId.startsWith(prefix) && prefix.length > hitLength) {
        hit = category;
        hitLength = prefix.length;
      }
    }
  }
  return hit?.id ?? "mine";
}

/** 行业分组名称；键顺序 = 面板一级分组顺序（前 5 个是首批工程类别） */
export const CAT_LABEL: Record<TemplateCat, string> = {
  se: "软件工程",
  arch: "系统架构",
  flowx: "流程与体验",
  pm: "项目管理",
  ops: "工程运维",
  prod: "产品与增长",
  data: "数据与 AI",
  build: "建筑与空间",
  mfg: "机电与制造",
  med: "医疗健康",
  fin: "金融与商务",
  org: "组织与运营",
  edu: "教育与公共",
  law: "法律与合规",
  trans: "交通与物流",
  hotel: "酒店餐饮",
  agri: "农业",
  anno: "工程标注与图框",
  net: "网络与机房",
  cloud: "云原生与 DevOps",
  mep: "暖通给排水消防",
  elec: "电气与自动化",
  pid: "化工 P&ID",
  ui: "UI 产品原型",
  ai: "数据与 AI 符号",
  sec: "安全与合规",
};

export const CATALOG: CatalogEntry[] = [
  ...TEMPLATES.map<CatalogEntry>((template) => ({
    id: `sakura.${template.cat}.${template.slug}`,
    cat: template.cat,
    kind: "template",
    name: template.name,
    slug: template.slug,
    build: template.build,
  })),
  ...COMPONENTS.map<CatalogEntry>((component) => ({
    id: `sakura.${component.cat}.${component.slug}`,
    cat: component.cat,
    kind: "component",
    name: component.name,
    slug: component.slug,
    build: component.build,
  })),
];

const CATALOG_BY_ID = new Map(CATALOG.map((entry) => [entry.id, entry]));

/** 种子条目 id（`sakura.<cat>.<slug>@版本-主题`）→ 目录项；用户自建条目返回 null */
export function catalogEntryOfItem(itemId: string): CatalogEntry | null {
  return CATALOG_BY_ID.get(itemId.split("@")[0]) ?? null;
}
