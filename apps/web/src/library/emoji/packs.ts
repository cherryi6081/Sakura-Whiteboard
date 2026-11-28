/**
 * 站内素材下载页的主题包：包体随应用打包在 public/emoji-packs，
 * 下载动作把原图 Blob 写进 IndexedDB，并把主题元数据追加到 localStorage。
 */
import { DOWNLOAD_PACKS } from "./downloadPacks.generated";
import { createThumbBlob } from "./assets";
import { addExtraTheme, getExtraThemes, isThemeStored } from "./registry";
import { EMOJI_TOTAL_BYTES, formatMB } from "./themes";
import type { DownloadPack, DownloadPackSeed, EmojiAsset, EmojiTheme, PackAssetSeed } from "./types";
import { putOriginal, putThumb } from "./store";

type PackConfig = {
  slug: string;
  prefix: string;
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  tags: string[];
  version: string;
};

const CONFIG: PackConfig[] = [
  {
    slug: "pink",
    prefix: "pack-pink",
    label: "粉色心跳",
    short: "心跳",
    guide: "粉粉的涂鸦爱心：适合告白、撒娇和夸夸；甜度高的对话里用。",
    guideLong:
      "粉色涂鸦感的爱心和闪光。适合告白、撒娇、夸夸和节日祝福；想给普通对话加一点甜、又不想太隆重时用。",
    tags: ["爱心", "告白", "甜", "装饰"],
    version: "1.0",
  },
  {
    slug: "manga",
    prefix: "pack-manga",
    label: "漫画音效",
    short: "音效",
    guide: "夸张的漫画音效：适合吐槽、惊讶和群里接话，情绪一次到位。",
    guideLong:
      "黑白的漫画拟声与感叹号。适合吐槽、惊讶、接梗和群里起哄；一句话配一张，情绪直接拉满。",
    tags: ["音效", "吐槽", "惊讶", "漫画"],
    version: "1.0",
  },
  {
    slug: "crystal",
    prefix: "pack-crystal",
    label: "透明水晶",
    short: "水晶",
    guide: "亮晶晶的装饰感：适合手账、贺卡和页面点缀，不抢主体。",
    guideLong:
      "通透的水晶与星星光点。适合手账、贺卡、封面点缀和留白处的小装饰；当配角比当主角更合适。",
    tags: ["水晶", "闪光", "装饰", "手账"],
    version: "1.0",
  },
];

const seqText = (seq: number) => String(seq).padStart(3, "0");

function summarize(seeds: PackAssetSeed[]) {
  const formats = new Set<string>();
  const dimCounts = new Map<string, number>();
  let bytes = 0;
  for (const seed of seeds) {
    formats.add(seed.format.toUpperCase());
    const dim = `${seed.width}×${seed.height}`;
    dimCounts.set(dim, (dimCounts.get(dim) ?? 0) + 1);
    bytes += seed.bytes;
  }
  const dims = [...dimCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([dim]) => dim)
    .join(" / ");
  return { formats: [...formats].join(" / "), dims, bytes };
}

function merge(seed: DownloadPackSeed, config: PackConfig): DownloadPack {
  const summary = summarize(seed.assets);
  return {
    slug: seed.slug,
    label: config.label,
    short: config.short,
    guide: config.guide,
    guideLong: config.guideLong,
    folder: seed.folder,
    cover: seed.cover,
    tags: config.tags,
    assets: seed.assets,
    count: seed.assets.length,
    bytes: summary.bytes,
    formats: summary.formats,
    dims: summary.dims,
    packId: `pack.${seed.slug}`,
    version: config.version,
    addedAt: 0,
  };
}

export const PACKS: DownloadPack[] = DOWNLOAD_PACKS.map((seed) => {
  const config = CONFIG.find((item) => item.slug === seed.slug);
  if (!config) throw new Error(`缺少主题包配置：${seed.slug}`);
  return merge(seed, config);
});

export function isPackDownloaded(pack: DownloadPack): boolean {
  return isThemeStored(pack.slug);
}

/** 下载完成后的 IndexedDB 主题 slug 与素材 id */
export function themeSlugOf(pack: DownloadPack): string {
  return pack.slug;
}

function assetOf(pack: DownloadPack, seed: PackAssetSeed): EmojiAsset {
  return {
    id: `sakura.emoji.${pack.slug}.${seqText(seed.seq)}`,
    topic: pack.slug,
    topicLabel: pack.label,
    topicShort: pack.short,
    topicGuide: pack.guide,
    seq: seed.seq,
    name: `${pack.label} ${seqText(seed.seq)}`,
    shortName: `${pack.short} ${seqText(seed.seq)}`,
    sourceFile: seed.sourceFile,
    format: seed.format,
    width: seed.width,
    height: seed.height,
    bytes: seed.bytes,
    hash: seed.hash,
    frames: seed.frames,
    durationMs: seed.durationMs,
    animated: seed.format === "gif",
    tags: pack.tags,
    source: "download",
    packId: pack.packId,
    version: pack.version,
  };
}

export type DownloadProgress = { loaded: number; total: number; done: number; count: number };

/**
 * 逐张抓取包内原图并写入 IndexedDB，全部完成后再登记主题元数据。
 * 失败时抛错，下载页可以把状态切到「重试」。
 */
export async function downloadPack(
  pack: DownloadPack,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<EmojiTheme> {
  const assets = pack.assets.map((seed) => assetOf(pack, seed));
  const total = assets.reduce((sum, asset, index) => sum + pack.assets[index].bytes, 0);
  let loaded = 0;
  let done = 0;

  for (let index = 0; index < assets.length; index += 1) {
    const asset = assets[index];
    const seed = pack.assets[index];
    const url = `${import.meta.env.BASE_URL || "/"}${seed.file}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`下载失败：${response.status} ${url}`);
    const blob = await response.blob();
    await putOriginal(asset.id, blob);
    // 下载即生成 128px 缩略图，首次打开主题不必再等批量解码
    await putThumb(asset.id, await createThumbBlob(blob));
    loaded += seed.bytes;
    done += 1;
    onProgress?.({ loaded, total, done, count: assets.length });
  }

  const theme: EmojiTheme = {
    slug: pack.slug,
    label: pack.label,
    short: pack.short,
    guide: pack.guide,
    guideLong: pack.guideLong,
    folder: pack.folder,
    animated: assets.some((asset) => asset.animated),
    tags: pack.tags,
    assets,
    count: assets.length,
    bytes: pack.bytes,
    formats: pack.formats,
    dims: pack.dims,
    source: "download",
    packId: pack.packId,
    version: pack.version,
    addedAt: Date.now(),
  };
  addExtraTheme(theme);
  return theme;
}

export function packStats() {
  const extras = getExtraThemes();
  const total = EMOJI_TOTAL_BYTES + PACKS.reduce((sum, pack) => sum + pack.bytes, 0);
  const importedOnly = extras.filter((theme) => !PACKS.some((pack) => pack.slug === theme.slug)).length;
  return {
    totalThemes: 6 + PACKS.length + importedOnly,
    downloaded: 6 + extras.length,
    imported: importedOnly,
    available: PACKS.filter((pack) => !isPackDownloaded(pack)).length,
    totalBytes: total,
    availableBytes: PACKS.filter((pack) => !isPackDownloaded(pack)).reduce((sum, pack) => sum + pack.bytes, 0),
  };
}

export { formatMB };
