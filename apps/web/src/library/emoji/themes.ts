/**
 * 六个内置表情包主题：显示名、引导语、标签与素材清单。
 *
 * 素材原图随应用打包（public/emoji/<slug>/NNN.png|gif），清单由真实文件生成；
 * 缩略图在首次浏览时从原图生成并缓存进 IndexedDB，localStorage 不存图片字节。
 */
import { BUILTIN_ASSETS, BUILTIN_THEME_STATS } from "./manifest.generated";
import { getExtraThemes } from "./registry";
import type { EmojiAsset, EmojiAssetSeed, EmojiTheme } from "./types";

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

export const BUILTIN_THEMES: EmojiTheme[] = CONFIG.map(buildTheme);

/** 全部主题：内置在前（后续导入/下载追加在入口之前） */
export function listThemes(): EmojiTheme[] {
  return [...BUILTIN_THEMES, ...getExtraThemes()];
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
  return null;
}

export const EMOJI_TOTAL = BUILTIN_THEMES.reduce((sum, theme) => sum + theme.count, 0);
export const EMOJI_TOTAL_BYTES = BUILTIN_THEMES.reduce((sum, theme) => sum + theme.bytes, 0);

export function formatMB(bytes: number, digits = 2): string {
  return `${(bytes / 1024 / 1024).toFixed(digits)} MB`;
}
