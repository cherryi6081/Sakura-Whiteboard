/**
 * 素材库页面的纯数据层：把真实主题 / 模板聚合成「主题包」，并做包级搜索与排序。
 *
 * 页面只有包这一层：分类、搜索、排序都收窄包集合；素材只在包详情里出现。
 */
import { CAT_LABEL } from "../catalog";
import { isHandbookCategorySlug } from "../emoji/categories";
import { catalogSearchTextOf } from "../emoji/catalogSearchIndex";
import type { CatalogPackIndex } from "../emoji/handbookCatalog.index.generated";
import type { EmojiAsset, EmojiTheme, PackAssetSeed } from "../emoji/types";
import type { Graphic, Template, TemplateCat } from "../templates";
import type { Component } from "../components";
import { TEMPLATE_COVER_URL, TEMPLATE_PACK_BYTES } from "../templates/templateCovers.generated";

export type PackKind = "emoji" | "sticker" | "template";
export type PackScope = "all" | PackKind;
export type PackSort = "updated" | "items" | "size";

/** 模板块里的一个可插入条目：整图模板或元件 */
export type PackItem = Graphic & { kind: "template" | "component" };

/** 新上架标识的有效期：入库后 7 天内 */
export const NEW_PACK_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** 是否为新上架包：用于卡片 NEW 角标与素材册置顶 */
export function isNewPack(pack: LibraryPack, now = Date.now()): boolean {
  return Boolean(pack.addedAt && now - pack.addedAt < NEW_PACK_WINDOW_MS);
}

export type LibraryPack = {
  id: string;
  kind: PackKind;
  kindLabel: string;
  /** catalog：内置目录项；published：用户公开包；import：本机导入；template：内置模板 */
  origin: "catalog" | "published" | "import" | "template";
  /** 主题包 slug；模板包没有 */
  slug?: string;
  /** 服务端公开包 id（origin === "published"） */
  remoteId?: string;
  /** 发布者本机的导入 slug，用于「我的包」对齐公开状态 */
  localSlug?: string;
  /** 公开包被添加次数；仅 origin === "published" */
  addCount?: number;
  /** 自己的包公开状态 */
  publishStatus?: "draft" | "published" | "unlisted";
  /** 主题包添加时间（本地导入用；目录项以服务端时间为准） */
  addedAt?: number;
  name: string;
  author: string;
  description: string;
  tags: string[];
  formats: string;
  animated: boolean;
  count: number;
  bytes: number;
  updatedAt: number;
  assets: EmojiAsset[];
  /** 工程模板包内的整图 + 元件 */
  items: PackItem[];
  /** 封面拼贴取前四张；不足时由渲染层循环补齐 */
  coverAssets: EmojiAsset[];
  coverItems: PackItem[];
  /** 模板包封面槽：摘要阶段没有，补全后才生成；渲染层据此跳过现算 */
  coverSlots?: TemplateCoverSlot[];
  /** 授权、来源与归属声明 */
  license: string;
  source: string;
  attribution: string;
  /** 目录索引预生成的搜索文本（含素材名）；没有时按 assets 实时拼装 */
  searchText?: string;
};

const KIND_LABEL: Record<PackKind, string> = {
  emoji: "表情包",
  sticker: "手账素材",
  template: "工程模板",
};

const BOARD_PATH = /^\/board\/[A-Za-z0-9_-]{12}\/?$/;

/** `from` 是否指向可落图的画板（忽略 query / hash；与 route.ts 的 board 口径一致） */
export function isBoardReturnPath(from: string | null): boolean {
  if (!from) return false;
  return BOARD_PATH.test(from.split(/[?#]/)[0] ?? "");
}

const pad = (seq: number) => String(seq).padStart(3, "0");

function authorOf(theme: EmojiTheme): string {
  if (theme.source === "catalog") return "Sakura 素材库";
  if (theme.source === "import") return "本地导入";
  if (theme.source === "download") return "站内下载";
  return "Sakura 官方";
}

function themePack(theme: EmojiTheme): LibraryPack {
  // 手账类别以 categories.ts 的白名单为准：粉色心跳 / 漫画音效 / 透明水晶
  // 与后三批下载手账都在这里归到 sticker，不能只看 packId。
  const kind: PackKind = isHandbookCategorySlug(theme.slug) ? "sticker" : "emoji";
  return {
    id: `${kind}:${theme.slug}`,
    kind,
    kindLabel: KIND_LABEL[kind],
    origin: theme.source === "catalog" ? "catalog" : "import",
    slug: theme.slug,
    addedAt: theme.addedAt,
    name: theme.label,
    author: authorOf(theme),
    description: theme.guideLong || theme.guide,
    tags: theme.tags,
    formats: theme.formats,
    animated: theme.animated,
    count: theme.count,
    bytes: theme.bytes,
    updatedAt: theme.addedAt ?? 0,
    assets: theme.assets,
    items: [],
    coverAssets: theme.assets.slice(0, 4),
    coverItems: [],
    license: "素材授权以原图包作者声明为准",
    source: authorOf(theme),
    attribution: theme.source === "catalog" ? "Sakura 素材库收录" : "用户导入或站内下载",
    searchText: catalogSearchTextOf(theme.slug),
  };
}

/**
 * 模板包摘要：只给列表渲染需要的名称 / 条目数 / 格式，不生成 SVG 与体积。
 *
 * 体积与封面是构建期产物（`scripts/templates/build_template_covers.ts`），
 * 摘要阶段留 0 / 空，页面用 `templatePackExtras` 查表补全，运行时不再渲染 SVG。
 */
function templatePack(cat: TemplateCat, templates: Template[], components: Component[]): LibraryPack {
  const name = CAT_LABEL[cat];
  const items: PackItem[] = [
    ...templates.map((template) => ({ ...template, kind: "template" as const })),
    ...components.map((component) => ({ ...component, kind: "component" as const })),
  ];
  return {
    id: `template:${cat}`,
    kind: "template",
    kindLabel: KIND_LABEL.template,
    origin: "template",
    name,
    author: "Sakura 模板库",
    description: `${name}场景的工程素材，共 ${items.length} 个条目（${templates.length} 张整图 + ${components.length} 个元件）。整包下载为 SVG 文件，每个条目一个文件，可直接放进文档或二次编辑。`,
    tags: [name, "工程模板", `${templates.length} 张整图`, `${components.length} 个元件`],
    formats: "SVG",
    animated: false,
    count: items.length,
    // 体积要渲染全部条目 SVG 才能算出，摘要阶段留 0，补全后再写回
    bytes: 0,
    updatedAt: 0,
    assets: [],
    items,
    coverAssets: [],
    coverItems: items.slice(0, 4),
    license: "CC BY 4.0（Sakura 自绘线框）",
    source: "Sakura 工程素材库 · 本地自绘",
    attribution: "不含厂商商标、官方图标或标准符号库；按通用工程约定自绘，可自由编辑。",
  };
}

/** 工程模板按行业类别成包（模板 + 元件） */
export function buildTemplatePacks(
  templates: readonly Template[],
  components: readonly Component[],
): LibraryPack[] {
  const packs: LibraryPack[] = [];
  const cats: TemplateCat[] = [];
  for (const item of [...templates, ...components]) {
    if (!cats.includes(item.cat)) cats.push(item.cat);
  }
  for (const cat of cats) {
    packs.push(
      templatePack(
        cat,
        templates.filter((template) => template.cat === cat),
        components.filter((component) => component.cat === cat),
      ),
    );
  }
  return packs;
}

/** 模板条目的稳定 id：`<cat>.<slug>`，与包归属一起决定它能出现在哪一格 */
export function templateItemId(item: PackItem): string {
  return `${item.cat}.${item.slug}`;
}

/**
 * 模板包的一个封面槽：`id` 是它所属条目的 id，`url` 是该条目渲染出的 SVG。
 *
 * 渲染层只接受「id 属于本包 items」的槽，且封面图不参与任何跨包共用/兜底，
 * 从结构上保证模板格子里不可能出现别的包的图。
 */
export type TemplateCoverSlot = { id: string; url: string };

/** 模板包补全结果：整包体积 + 拼贴用封面槽 */
export type TemplatePackExtras = { bytes: number; covers: TemplateCoverSlot[] };

/**
 * 补全一个模板包的封面与体积。
 *
 * 封面与体积都是构建期产物（`scripts/templates/build_template_covers.ts`）：
 * 封面是 `public/template-covers/<cat>/<seq>.svg` 静态文件，体积是生成好的数字。
 * 运行时只查表，不再为列表渲染 1,131 个条目的 SVG。
 */
export function templatePackExtras(pack: LibraryPack): TemplatePackExtras {
  const covers = pack.items.slice(0, 4).flatMap<TemplateCoverSlot>((item) => {
    const id = templateItemId(item);
    const url = TEMPLATE_COVER_URL[id];
    return url ? [{ id, url }] : [];
  });
  return { bytes: TEMPLATE_PACK_BYTES[pack.id] ?? 0, covers };
}

/** 把补全结果并回摘要包，渲染层直接用 coverSlots，不再在 render 里现算 SVG */
export function withTemplatePackExtras(
  pack: LibraryPack,
  extras: TemplatePackExtras,
): LibraryPack {
  return { ...pack, bytes: extras.bytes, coverSlots: extras.covers };
}

/** 真实数据 → 包：表情包 / 手账主题各成包，工程模板按行业类别成包（模板 + 元件） */
export function buildPacks(
  themes: readonly EmojiTheme[],
  templates: readonly Template[],
  components: readonly Component[] = [],
): LibraryPack[] {
  return [...themes.map(themePack), ...buildTemplatePacks(templates, components)];
}

function indexCoverAsset(entry: CatalogPackIndex, seed: PackAssetSeed): EmojiAsset {
  const seq = pad(seed.seq);
  return {
    id: `sakura.emoji.${entry.slug}.${seq}`,
    topic: entry.slug,
    topicLabel: entry.label,
    topicShort: entry.short,
    topicGuide: entry.guide,
    seq: seed.seq,
    name: `${entry.label} ${seq}`,
    shortName: `${entry.short} ${seq}`,
    sourceFile: seed.sourceFile,
    file: seed.file,
    format: seed.format,
    width: seed.width,
    height: seed.height,
    bytes: seed.bytes,
    hash: seed.hash,
    frames: seed.frames,
    durationMs: seed.durationMs,
    animated: seed.format === "gif",
    tags: entry.tags,
    source: "catalog",
    packId: `catalog.${entry.slug}`,
    version: "1.0",
    addedAt: entry.addedAt,
  };
}

/**
 * 轻量索引 → 包：首屏只建 113 个包摘要，不展开上万条素材对象。
 *
 * `assets` 留空，打开包详情时再加载完整目录并整体重建（包 id 不变，
 * 当前选中的包会自动从摘要切换成带素材的完整包）。
 */
export function buildIndexPacks(
  index: readonly CatalogPackIndex[],
  templates: readonly Template[],
  components: readonly Component[] = [],
): LibraryPack[] {
  const packs = index.map<LibraryPack>((entry) => ({
    id: `${entry.kind}:${entry.slug}`,
    kind: entry.kind,
    kindLabel: entry.kindLabel,
    origin: "catalog",
    slug: entry.slug,
    addedAt: entry.addedAt,
    name: entry.label,
    author: "Sakura 素材库",
    description: entry.guideLong || entry.guide,
    tags: entry.tags,
    formats: entry.formats,
    animated: entry.animated,
    count: entry.count,
    bytes: entry.bytes,
    updatedAt: entry.addedAt ?? 0,
    assets: [],
    items: [],
    coverAssets: entry.covers.map((seed) => indexCoverAsset(entry, seed)),
    coverItems: [],
    license: "素材授权以原图包作者声明为准",
    source: "Sakura 素材库",
    attribution: "Sakura 素材库收录",
    searchText: entry.searchText,
  }));
  return [...packs, ...buildTemplatePacks(templates, components)];
}

/**
 * 包级搜索文本会展开上万条素材名；每敲一个字都重算一次会明显卡输入。
 * 包对象在一次加载内是稳定的，按对象缓存即可。
 */
const packTextCache = new WeakMap<LibraryPack, string>();

function themeText(pack: LibraryPack): string {
  if (pack.searchText !== undefined) return pack.searchText;
  const cached = packTextCache.get(pack);
  if (cached !== undefined) return cached;
  const text = buildThemeText(pack);
  packTextCache.set(pack, text);
  return text;
}

function buildThemeText(pack: LibraryPack): string {
  return [
    pack.name,
    pack.author,
    pack.description,
    pack.tags.join(" "),
    pack.kindLabel,
    ...pack.assets.map((asset) => `${asset.name} ${asset.shortName} ${asset.tags.join(" ")}`),
    ...pack.assets.map((asset) => `${asset.format} ${pad(asset.seq)}`),
    ...pack.items.map((item) => `${item.name} ${item.slug} ${CAT_LABEL[item.cat]}`),
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
}

export function matchesPack(pack: LibraryPack, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || themeText(pack).includes(q);
}

export function countPacks(packs: readonly LibraryPack[], scope: PackScope): number {
  return scope === "all" ? packs.length : packs.filter((pack) => pack.kind === scope).length;
}

function compare(sort: PackSort) {
  if (sort === "items") {
    return (a: LibraryPack, b: LibraryPack) =>
      b.count - a.count || b.updatedAt - a.updatedAt || a.name.localeCompare(b.name, "zh-Hans-CN");
  }
  if (sort === "size") {
    return (a: LibraryPack, b: LibraryPack) =>
      a.bytes - b.bytes || b.count - a.count || a.name.localeCompare(b.name, "zh-Hans-CN");
  }
  return (a: LibraryPack, b: LibraryPack) =>
    b.updatedAt - a.updatedAt || a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name, "zh-Hans-CN");
}

/** 分类只筛包；搜索只筛包；排序只重排包 */
export function filterPacks(
  packs: readonly LibraryPack[],
  scope: PackScope,
  query: string,
  sort: PackSort,
): LibraryPack[] {
  return packs
    .filter((pack) => scope === "all" || pack.kind === scope)
    .filter((pack) => matchesPack(pack, query))
    .sort(compare(sort));
}
