/**
 * 2026-11-28 下载的手账素材（三个主题）。
 *
 * 原图随应用打包在 `public/handbook/<slug>/NNN.png`，元数据在首次加载时登记到
 * localStorage（与导入/下载主题同一套 registry）；打开主题时再把原图补进
 * IndexedDB。这样列表可以立即浏览，原图缓存按主题懒加载，不阻塞首屏。
 */
import { HANDBOOK_THEMES, type HandbookThemeSeed } from "./handbook.generated";
import { addExtraTheme, isThemeStored } from "./registry";
import { getOriginal, putOriginal } from "./store";
import type { EmojiAsset, EmojiTheme } from "./types";

type HandbookConfig = {
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  tags: string[];
};

const CONFIG: Record<string, HandbookConfig> = {
  "manga-eyes": {
    label: "漫画眼特写",
    short: "眼特写",
    guide: "黑白网点眼部的特写：适合手账拼贴、封面和留白处的氛围装饰。",
    guideLong:
      "黑白网点与睫毛细节的眼部特写。适合手账拼贴、封面、卡片和留白处的氛围点缀；当背景或局部装饰比当主角更合适。",
    tags: ["手账", "黑白", "拼贴", "特写"],
  },
  "chef-cat": {
    label: "厨猫贴纸",
    short: "厨猫",
    guide: "戴厨师帽、举肉垫的猫咪：适合做饭报备、撒娇和群里卖萌。",
    guideLong:
      "戴厨师帽、系围裙的小猫，端着肉垫和点心。适合做饭报备、约饭、撒娇和群里卖萌；语气轻，发给熟人和生活群都自然。",
    tags: ["猫", "做饭", "撒娇", "贴纸"],
  },
  "retro-maid": {
    label: "复古女仆",
    short: "女仆",
    guide: "淡蓝双马尾女仆的餐厅日常：适合打招呼、上菜和撒娇。",
    guideLong:
      "淡蓝双马尾与黑灰女仆装的餐厅日常。适合打招呼、点单、上菜、道谢和撒娇；复古配色不刺眼，放进手账或聊天里都合适。",
    tags: ["女仆", "复古", "餐厅", "撒娇"],
  },
};

const BASE = import.meta.env.BASE_URL || "/";
const seqText = (seq: number) => String(seq).padStart(3, "0");
const bundleIdOf = (slug: string) => `bundle.${slug}`;

function summarize(assets: EmojiAsset[]) {
  const dimCounts = new Map<string, number>();
  const formats = new Set<string>();
  let bytes = 0;
  for (const asset of assets) {
    const dim = `${asset.width}×${asset.height}`;
    dimCounts.set(dim, (dimCounts.get(dim) ?? 0) + 1);
    formats.add(asset.format.toUpperCase());
    bytes += asset.bytes;
  }
  const dims = [...dimCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([dim]) => dim)
    .join(" / ");
  return { bytes, formats: [...formats].join(" / "), dims };
}

function buildTheme(seed: HandbookThemeSeed): EmojiTheme | null {
  const config = CONFIG[seed.slug];
  if (!config) return null;
  const packId = bundleIdOf(seed.slug);
  const addedAt = Date.now();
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
    animated: false,
    tags: config.tags,
    source: "download",
    packId,
    version: "1.0",
    addedAt,
  }));
  const summary = summarize(assets);
  return {
    slug: seed.slug,
    label: config.label,
    short: config.short,
    guide: config.guide,
    guideLong: config.guideLong,
    folder: seed.folder,
    animated: false,
    tags: config.tags,
    assets,
    count: assets.length,
    bytes: summary.bytes,
    formats: summary.formats,
    dims: summary.dims,
    source: "download",
    packId,
    version: "1.0",
    addedAt,
  };
}

/** 幂等：把尚未登记的手账主题写入 localStorage（只写元数据，不含图片字节） */
export function registerHandbookThemes(): void {
  for (const seed of HANDBOOK_THEMES) {
    if (isThemeStored(seed.slug)) continue;
    const theme = buildTheme(seed);
    if (theme) addExtraTheme(theme);
  }
}

export function isHandbookTheme(theme: EmojiTheme | null | undefined): boolean {
  return Boolean(theme?.packId?.startsWith("bundle."));
}

const warming = new Map<string, Promise<void>>();

/**
 * 打开主题时把原图补进 IndexedDB（已有的跳过）。缩略图由网格按需生成，
 * 同样写 IndexedDB。失败只影响单张，不影响浏览（读取仍可回退静态文件）。
 */
export function warmHandbookTheme(
  theme: EmojiTheme,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  if (!isHandbookTheme(theme)) return Promise.resolve();
  const running = warming.get(theme.slug);
  if (running) return running;

  const job = (async () => {
    let done = 0;
    for (const asset of theme.assets) {
      try {
        const stored = await getOriginal(asset.id);
        if (!stored && asset.file) {
          const response = await fetch(`${BASE}${asset.file}`);
          if (response.ok) await putOriginal(asset.id, await response.blob());
        }
      } catch (err) {
        console.warn("[handbook] 原图缓存失败", asset.id, err);
      }
      done += 1;
      onProgress?.(done, theme.assets.length);
    }
  })().finally(() => warming.delete(theme.slug));

  warming.set(theme.slug, job);
  return job;
}
