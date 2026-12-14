/**
 * 内置表情包主题：显示名、引导语、标签与素材清单。
 *
 * 素材原图随应用打包（public/emoji/<slug>/NNN.png|gif，后三个主题在
 * public/emoji-packs/<slug>/），清单由真实文件生成；缩略图在首次浏览时从原图
 * 生成并缓存进 IndexedDB，localStorage 不存图片字节。
 *
 * 原先在下载页提供的 L423 / L445 / 透明水晶_30 三个包已改为内置主题，
 * 与最初六个主题一起出现在素材库列表中。
 */
import { isHandbookCategorySlug } from "./categories";
import { DOWNLOAD_PACKS } from "./downloadPacks.generated";
import { registerHandbookThemes } from "./handbook";
import { BUILTIN_ASSETS, BUILTIN_THEME_STATS } from "./manifest.generated";
import { getExtraThemes, removeExtraTheme } from "./registry";
import { installedCatalogThemes } from "../installedCatalog";
import { deferAfterPaint } from "../../ui/deferAfterPaint";
import {
  catalogSlugOfAssetId,
  catalogSlugOfFileId,
  listCatalogThemes,
  loadCatalogTheme,
} from "./handbookCatalog";
import { deleteAssets, thumbCacheKey } from "./store";
import type { DownloadPackSeed, EmojiAsset, EmojiAssetSeed, EmojiTheme } from "./types";

type ThemeConfig = {
  slug: keyof typeof BUILTIN_THEME_STATS;
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  folder: string;
  animated: boolean;
  tags: string[];
};

/** 顺序即一级列表顺序（与设计稿 03 一致） */
const CONFIG: ThemeConfig[] = [
  {
    slug: "bau",
    label: "奶油小狗",
    short: "奶油",
    guide: "适合打招呼、撒娇和犯小错求原谅；发给熟人、恋人都很自然。",
    guideLong:
      "元气又有点笨拙。适合打招呼、说“在吗”、认错求原谅，或给日常对话加一点傻乎乎的亲昵；发给朋友、恋人和已经熟起来的人都不尴尬。",
    folder: "Bau the puppy",
    animated: false,
    tags: ["可爱", "撒娇", "打招呼", "求原谅"],
  },
  {
    slug: "bunny",
    label: "软萌兔兔",
    short: "兔兔",
    guide: "软软的晚安、抱抱和安慰；想温柔一点时发给恋人、闺蜜。",
    guideLong:
      "语气轻、动作慢。适合晚安、抱抱、道谢和安慰；想表达“我在陪你”又不想太直接时，发给恋人、闺蜜或需要被照顾的人。",
    folder: "L321.fuwamochi usachan",
    animated: false,
    tags: ["可爱", "晚安", "抱抱", "安慰"],
  },
  {
    slug: "cat",
    label: "团子猫猫",
    short: "团子",
    guide: "适合无语、傲娇和懒得解释；熟人互损、群里冷场时用。",
    guideLong:
      "冷淡、无语、带一点傲娇。适合被问住、已读不回、吐槽和自嘲；熟人之间互损、群里冷场时用，不会显得攻击性太强。",
    folder: "L400",
    animated: false,
    tags: ["无语", "傲娇", "猫"],
  },
  {
    slug: "shop",
    label: "小熊购物",
    short: "小熊",
    guide: "买菜、做饭、囤货的日常报备；适合家人、室友和生活群。",
    guideLong:
      "生活化的报备感。适合买菜、做饭、囤货、问“吃什么”和分享好物；发给家人、室友、生活群，比纯文字更有烟火气。",
    folder: "L62.GOOD bear's shopping emoji 1-4",
    animated: false,
    tags: ["购物", "日常", "做饭"],
  },
  {
    slug: "fluffy",
    label: "炸毛猫",
    short: "炸毛",
    guide: "情绪拉满：夸张吐槽、加班崩溃和突然的好消息；发给朋友、同事。",
    guideLong:
      "炸毛也开心。情绪拉满的夸张表达，适合加班、排队、崩溃和“开心到炸”；发给朋友、同事或吐槽群，把小情绪放大成笑点。",
    folder: "Super Fluffy",
    animated: true,
    tags: ["生气", "吐槽", "炸毛", "猫"],
  },
  {
    slug: "straw",
    label: "草莓棉花糖",
    short: "草莓",
    guide: "甜系夸奖、表白和节日祝福；适合恋人、闺蜜和小朋友。",
    guideLong:
      "甜、软、亮晶晶。适合夸人、表白、道歉和节日祝福；发给恋人、闺蜜或小朋友，也可以用来装点手账和贺卡。",
    folder: "草莓棉花糖_200",
    animated: false,
    tags: ["甜品", "表白", "可爱", "祝福"],
  },
];

const seqText = (seq: number) => String(seq).padStart(3, "0");

function buildAsset(seed: EmojiAssetSeed, config: ThemeConfig): EmojiAsset {
  return {
    id: `sakura.emoji.${config.slug}.${seqText(seed.seq)}`,
    topic: config.slug,
    topicLabel: config.label,
    topicShort: config.short,
    topicGuide: config.guide,
    seq: seed.seq,
    name: `${config.label} ${seqText(seed.seq)}`,
    shortName: `${config.short} ${seqText(seed.seq)}`,
    sourceFile: seed.sourceFile,
    sourcePath: `E:\\BaiduNetdiskDownload\\${config.folder}\\${seed.sourceFile}`,
    file: seed.file,
    format: seed.format,
    width: seed.width,
    height: seed.height,
    bytes: seed.bytes,
    hash: seed.hash,
    frames: seed.frames,
    durationMs: seed.durationMs,
    animated: seed.format === "gif",
    tags: config.tags,
    source: "builtin",
  };
}

function summarize(assets: EmojiAsset[]) {
  const formats = new Set<string>();
  const dims: string[] = [];
  let bytes = 0;
  for (const asset of assets) {
    formats.add(asset.format.toUpperCase());
    const dim = `${asset.width}×${asset.height}`;
    if (!dims.includes(dim)) dims.push(dim);
    bytes += asset.bytes;
  }
  return { formats: [...formats].join(" / "), dims: dims.join(" / "), bytes };
}

function buildTheme(config: ThemeConfig): EmojiTheme {
  const seeds = BUILTIN_ASSETS.filter((seed) => seed.topic === config.slug);
  const assets = seeds.map((seed) => buildAsset(seed, config));
  const summary = summarize(assets);
  return {
    slug: config.slug,
    label: config.label,
    short: config.short,
    guide: config.guide,
    guideLong: config.guideLong,
    folder: config.folder,
    cover: `emoji/${config.slug}/cover.webp`,
    animated: config.animated,
    tags: config.tags,
    assets,
    count: assets.length,
    bytes: summary.bytes,
    formats: summary.formats,
    dims: summary.dims,
    source: "builtin",
  };
}

/** 由下载包转为内置的三个主题：显示名、引导语与标签沿用原下载页文案 */
type PackThemeConfig = {
  slug: string;
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  tags: string[];
};

const PACK_CONFIG: PackThemeConfig[] = [
  {
    slug: "pink",
    label: "粉色心跳",
    short: "心跳",
    guide: "粉粉的涂鸦爱心：适合告白、撒娇和夸夸；甜度高的对话里用。",
    guideLong:
      "粉色涂鸦感的爱心和闪光。适合告白、撒娇、夸夸和节日祝福；想给普通对话加一点甜、又不想太隆重时用。",
    tags: ["爱心", "告白", "甜", "装饰"],
  },
  {
    slug: "manga",
    label: "漫画音效",
    short: "音效",
    guide: "夸张的漫画音效：适合吐槽、惊讶和群里接话，情绪一次到位。",
    guideLong:
      "黑白的漫画拟声与感叹号。适合吐槽、惊讶、接梗和群里起哄；一句话配一张，情绪直接拉满。",
    tags: ["音效", "吐槽", "惊讶", "漫画"],
  },
  {
    slug: "crystal",
    label: "透明水晶",
    short: "水晶",
    guide: "亮晶晶的装饰感：适合手账、贺卡和页面点缀，不抢主体。",
    guideLong:
      "通透的水晶与星星光点。适合手账、贺卡、封面点缀和留白处的小装饰；当配角比当主角更合适。",
    tags: ["水晶", "闪光", "装饰", "手账"],
  },
];

/**
 * 「手账素材」类别：内置手账包（粉色心跳 / 漫画音效 / 透明水晶）与
 * 2026-11-28 登记的三批手账（漫画眼特写 / 厨猫贴纸 / 复古女仆）都归入该类。
 * 白名单维护在 categories.ts，避免页面数据层为了分类再引入 registry 副作用。
 */
export { isHandbookCategorySlug } from "./categories";

export function isHandbookCategoryTheme(theme: EmojiTheme): boolean {
  return isHandbookCategorySlug(theme.slug);
}

function buildPackTheme(seed: DownloadPackSeed, config: PackThemeConfig): EmojiTheme {
  const assets = seed.assets.map<EmojiAsset>((item) => ({
    id: `sakura.emoji.${seed.slug}.${seqText(item.seq)}`,
    topic: seed.slug,
    topicLabel: config.label,
    topicShort: config.short,
    topicGuide: config.guide,
    seq: item.seq,
    name: `${config.label} ${seqText(item.seq)}`,
    shortName: `${config.short} ${seqText(item.seq)}`,
    sourceFile: item.sourceFile,
    sourcePath: `E:\\BaiduNetdiskDownload\\${seed.folder}\\${item.sourceFile}`,
    file: item.file,
    format: item.format,
    width: item.width,
    height: item.height,
    bytes: item.bytes,
    hash: item.hash,
    frames: item.frames,
    durationMs: item.durationMs,
    animated: item.format === "gif",
    tags: config.tags,
    source: "builtin",
    version: "1.0",
  }));
  const summary = summarize(assets);
  return {
    slug: seed.slug,
    label: config.label,
    short: config.short,
    guide: config.guide,
    guideLong: config.guideLong,
    folder: seed.folder,
    cover: seed.cover,
    animated: assets.some((asset) => asset.animated),
    tags: config.tags,
    assets,
    count: assets.length,
    bytes: summary.bytes,
    formats: summary.formats,
    dims: summary.dims,
    source: "builtin",
    version: "1.0",
  };
}

const PACK_THEMES: EmojiTheme[] = PACK_CONFIG.map((config) => {
  const seed = DOWNLOAD_PACKS.find((item) => item.slug === config.slug);
  if (!seed) throw new Error(`缺少主题包清单：${config.slug}`);
  return buildPackTheme(seed, config);
});

export const BUILTIN_THEMES: EmojiTheme[] = [...CONFIG.map(buildTheme), ...PACK_THEMES];

/**
 * 手账元数据登记 + 旧下载包副本清理都会读写 localStorage。
 * 浏览器首次访问 localStorage 需要初始化底层存储，冷启动实测可达秒级；
 * 放在模块顶层会把这段开销塞进首屏关键路径，因此推迟到首帧之后执行。
 */
function registerAndPruneHandbookThemes(): void {
  try {
    registerHandbookThemes();
  } catch (err) {
    console.warn("[handbook] 主题登记失败", err);
  }
  // 旧版本把这三个主题当作下载包写入 extras；现已内置，清掉副本与 IndexedDB 缓存，
  // 避免同一批图既出现在内置列表又被 extras 重复计一次。
  for (const { slug } of PACK_CONFIG) {
    const legacy = getExtraThemes().find((theme) => theme.slug === slug);
    if (!legacy) continue;
    removeExtraTheme(slug);
    void deleteAssets(legacy.assets.flatMap((asset) => [asset.id, thumbCacheKey(asset)]));
  }
}

if (typeof window !== "undefined") {
  deferAfterPaint(registerAndPruneHandbookThemes);
} else {
  registerAndPruneHandbookThemes();
}

/**
 * 全部主题：内置在前，随后是当前身份已「添加到内置」的目录项，
 * 最后是本地导入/下载的主题（同名时以目录项为准，避免重复）。
 */
export function listThemes(): EmojiTheme[] {
  const installed = installedCatalogThemes();
  const installedSlugs = new Set(installed.map((theme) => theme.slug));
  return [
    ...BUILTIN_THEMES,
    ...installed,
    ...getExtraThemes().filter((theme) => !installedSlugs.has(theme.slug)),
  ];
}

export function themeOfSlug(slug: string | null): EmojiTheme | null {
  if (!slug) return null;
  return listThemes().find((theme) => theme.slug === slug) ?? null;
}

export function assetOfId(id: string | null): EmojiAsset | null {
  if (!id) return null;
  for (const theme of listThemes()) {
    const hit = theme.assets.find((asset) => asset.id === id);
    if (hit) return hit;
  }
  // 画布上的元素可能来自已经移除的目录包。原图是静态文件，只要目录里还有
  // 这个素材就应该能恢复，不能因为「未添加到内置」而让画布留下永久破图。
  for (const theme of listCatalogThemes()) {
    const hit = theme.assets.find((asset) => asset.id === id);
    if (hit) return hit;
  }
  // 目录数据按包加载：从素材 id 反解出包名，只补拉这一包，下次反查即可命中
  const slug = catalogSlugOfAssetId(id);
  if (slug) void loadCatalogTheme(slug).catch(() => undefined);
  return null;
}

/**
 * 素材 id 转成 Excalidraw 的 fileId：库会把 fileId 拼进 CSS 选择器，
 * 点号/冒号等字符必须换成下划线。
 */
export function emojiFileIdOf(assetId: string): string {
  return `emoji_${assetId.replace(/[^A-Za-z0-9_-]/g, "_")}`;
}

/**
 * 反查：画布上 image 元素的 fileId → 素材。
 *
 * 兼容两代 id：
 * - `emoji:<素材 id>`：早期版本直接拼素材 id；
 * - `emoji_<清洗后的素材 id>`：现在 `emojiFileIdOf` 的格式。
 *
 * 用于重开/协作端缺图片字节时，按 fileId 从内置静态资源或 IndexedDB
 * 原图把文件补回 `api.addFiles`。
 */
export function assetOfFileId(fileId: string | null | undefined): EmojiAsset | null {
  if (!fileId) return null;
  if (fileId.startsWith("emoji:")) return assetOfId(fileId.slice("emoji:".length));
  if (!fileId.startsWith("emoji_")) return null;
  for (const theme of listThemes()) {
    const hit = theme.assets.find((asset) => emojiFileIdOf(asset.id) === fileId);
    if (hit) return hit;
  }
  // 同上：历史元素可能引用了已移除目录包的素材，回退到完整目录反查。
  for (const theme of listCatalogThemes()) {
    const hit = theme.assets.find((asset) => emojiFileIdOf(asset.id) === fileId);
    if (hit) return hit;
  }
  // 同上：按 fileId 反解包名，只补拉这一包
  const slug = catalogSlugOfFileId(fileId);
  if (slug) void loadCatalogTheme(slug).catch(() => undefined);
  return null;
}

export const EMOJI_TOTAL = BUILTIN_THEMES.reduce((sum, theme) => sum + theme.count, 0);
export const EMOJI_TOTAL_BYTES = BUILTIN_THEMES.reduce((sum, theme) => sum + theme.bytes, 0);

export function formatMB(bytes: number, digits = 2): string {
  return `${(bytes / 1024 / 1024).toFixed(digits)} MB`;
}
