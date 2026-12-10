/**
 * 表情包素材的运行时读取：
 * - 内置主题从 public/emoji 取原图，导入/下载主题从 IndexedDB 取 Blob；
 * - 缩略图首次访问时生成 128px WebP 并写回 IndexedDB（缩略图是静态首帧）；
 * - 插入画布时把原图转成 dataURL，GIF 保留原始字节与 mime，动画由画布叠加层播放。
 */
import type { RefObject } from "react";
import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { getOriginal, getThumb, putThumb, thumbCacheKey } from "./store";
import { canvasFileEntry } from "../../canvas/animatedGif";
import { emojiFileIdOf } from "./themes";
import type { EmojiAsset } from "./types";

const MAX_INSERT_DIM = 480;
const PACK_COLUMNS = 6;
const PACK_CELL = 112;
const PACK_GAP = 16;
/** 单次插入整包的上限（与设计稿一致） */
export const PACK_INSERT_LIMIT = 50;

export function assetUrl(asset: EmojiAsset): string | null {
  if (asset.url) return asset.url;
  if (!asset.file) return null;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${asset.file}`;
}

const CATALOG_FILE = /^handbook\/([^/]+)\/(\d+)\.(?:png|jpe?g|webp|gif)$/i;

/**
 * 目录包的静态封面缩略图（构建期生成 128px WebP）。
 *
 * 首屏卡片只取每包前四张封面；以前要先用 fetch 拉原图再在 canvas 里缩，
 * 一次开页就是上百张大图的传输与解码。静态缩略图让封面直接走 `<img loading="lazy">`。
 */
export function catalogThumbUrl(asset: EmojiAsset): string | null {
  if (asset.source !== "catalog" || !asset.file) return null;
  const match = CATALOG_FILE.exec(asset.file);
  if (!match) return null;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}handbook-thumbs/${match[1]}/${match[2]}.webp`;
}

/** 原图 Blob：内置抓静态文件，导入/下载读 IndexedDB；preferRaw 时优先取未压缩原件 */
export async function originalBlobOf(asset: EmojiAsset, preferRaw = false): Promise<Blob> {
  if (asset.source !== "builtin") {
    if (preferRaw) {
      const raw = await getOriginal(`${asset.id}:raw`);
      if (raw) return raw;
    }
    const stored = await getOriginal(asset.id);
    if (stored) return stored;
  }
  const url = assetUrl(asset);
  if (!url) throw new Error(`素材 ${asset.id} 没有可读取的原图`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`读取素材失败：${response.status} ${url}`);
  return response.blob();
}

const thumbUrls = new Map<string, string>();
const thumbPending = new Map<string, Promise<string>>();

/**
 * 缩略图生成限流。
 *
 * 缓存键改成 id + hash 后，老用户第一次打开会一次性重建整包缩略图；
 * 几十上百个 fetch + createImageBitmap + IndexedDB 写入同时开跑，
 * 解码/写入偶发失败，而失败的格子不会再触发重建，就留下空白格。
 * 这里把重活限制在 4 路并发，失败再兜底，避免整包重建时掉图。
 */
const THUMB_CONCURRENCY = 4;
let thumbActive = 0;
const thumbQueue: Array<() => void> = [];

function withThumbSlot<T>(job: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      thumbActive += 1;
      job()
        .then(resolve, reject)
        .finally(() => {
          thumbActive -= 1;
          thumbQueue.shift()?.();
        });
    };
    if (thumbActive < THUMB_CONCURRENCY) run();
    else thumbQueue.push(run);
  });
}

export function cachedThumbUrl(asset: EmojiAsset): string | null {
  return thumbUrls.get(thumbCacheKey(asset)) ?? null;
}

export async function createThumbBlob(source: Blob): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(source);
    const scale = Math.min(1, 128 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return source;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.86);
    });
    return blob ?? source;
  } catch (err) {
    console.warn("[emoji] 生成缩略图失败，回退原图", err);
    return source;
  }
}

/**
 * 包详情素材格的内容取景（相对格子的百分比）。
 *
 * 只作用于包详情网格：封面 2×2 拼贴、侧栏和下载页仍用原来的等比包含，
 * 避免一张图被两种取景口径同时影响。
 */
export type DetailFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/** 归一化缩略图：正方形 256px，内容已按包围盒铺到固定比例 */
export type DetailThumb = {
  url: string;
  /** 动图切回原图播放时，用同一套取景保持位置和大小不跳；静态缩略图不需要 */
  frame?: DetailFrame;
};

/** 归一化后内容长边占格子的比例（80%–85% 之间取中） */
const DETAIL_CONTENT_FILL = 0.84;
/** 两个方向都基本贴边时没有透明留白可裁，保持原样等比包含 */
const DETAIL_TRIM_MIN = 0.97;
/** 防止低分辨率小图被放大到失真：内容长边最多按原始像素的 3 倍显示 */
const DETAIL_MAX_UPSCALE = 3;
/** 估算格子在屏幕上的边长（9 列网格的常见宽度，仅用于放大上限） */
const DETAIL_REF_CELL = 140;
const DETAIL_ALPHA_MIN = 8;
/** 归一化缩略图边长：格子约 137px，2x 屏下仍够清晰 */
const DETAIL_THUMB_SIZE = 256;

const detailThumbs = new Map<string, Promise<DetailThumb | null>>();

/** 生成/读取包详情用的归一化缩略图；满幅出血素材返回 null 表示沿用原样。 */
export function detailThumbOf(asset: EmojiAsset): Promise<DetailThumb | null> {
  const key = thumbCacheKey(asset);
  const cached = detailThumbs.get(key);
  if (cached) return cached;

  const job = withThumbSlot(async () => {
    // 动图不落缓存：需要从头算包围盒，切回原图播放时才能对上取景。
    const stored = asset.animated ? null : await getThumb(`fit:${key}`);
    if (stored && stored.size > 0) {
      return { url: URL.createObjectURL(stored) };
    }
    const bitmap = await createImageBitmap(await originalBlobOf(asset));
    try {
      const fit = measureDetailFit(bitmap);
      if (!fit) return null;
      const canvas = document.createElement("canvas");
      canvas.width = DETAIL_THUMB_SIZE;
      canvas.height = DETAIL_THUMB_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(
        bitmap,
        fit.sx,
        fit.sy,
        fit.sw,
        fit.sh,
        (DETAIL_THUMB_SIZE - fit.dw) / 2,
        (DETAIL_THUMB_SIZE - fit.dh) / 2,
        fit.dw,
        fit.dh,
      );
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/webp", 0.92);
      });
      if (!blob || blob.size === 0) return null;
      if (!asset.animated) await putThumb(`fit:${key}`, blob);
      return { url: URL.createObjectURL(blob), frame: fit.frame };
    } finally {
      bitmap.close?.();
    }
  }).catch((err) => {
    console.warn("[emoji] 素材取景归一化失败，回退等比包含", asset.id, err);
    return null;
  });
  detailThumbs.set(key, job);
  return job;
}

/**
 * 扫 alpha 找内容包围盒，并算出缩略图里内容的位置。
 * 内容贴边（背景/纸张/文字版式）时返回 null，保持原图满幅。
 */
function measureDetailFit(
  bitmap: ImageBitmap,
): { sx: number; sy: number; sw: number; sh: number; dw: number; dh: number; frame: DetailFrame } | null {
  const iw = bitmap.width;
  const ih = bitmap.height;
  if (!iw || !ih) return null;

  // 缩小到 320px 内扫 alpha，既能保住小线稿的包围盒精度，又不用扫原图像素。
  const scan = Math.min(1, 320 / Math.max(iw, ih));
  const w = Math.max(1, Math.round(iw * scan));
  const h = Math.max(1, Math.round(ih * scan));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > DETAIL_ALPHA_MIN) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;

  const bx = minX / w;
  const by = minY / h;
  const bw = (maxX - minX + 1) / w;
  const bh = (maxY - minY + 1) / h;
  // 满幅出血（背景/纸张/文字版式）：没有留白可归一化，保持原样。
  if (bw >= DETAIL_TRIM_MIN && bh >= DETAIL_TRIM_MIN) return null;

  const sx = bx * iw;
  const sy = by * ih;
  const sw = bw * iw;
  const sh = bh * ih;
  const contentLong = Math.max(sw, sh);
  // 内容太小的图不无限放大，否则线稿/水印会糊成一片。
  const fill = Math.min(DETAIL_CONTENT_FILL, (DETAIL_MAX_UPSCALE * contentLong) / DETAIL_REF_CELL);
  const scale = (fill * DETAIL_THUMB_SIZE) / contentLong;
  const dw = sw * scale;
  const dh = sh * scale;

  // 动图切回原始大图时，用同样的比例把内容放到格子中央。
  const rw = (fill * iw) / contentLong;
  const rh = (fill * ih) / contentLong;
  return {
    sx,
    sy,
    sw,
    sh,
    dw,
    dh,
    frame: {
      left: Number((((1 - bw * rw) / 2 - bx * rw) * 100).toFixed(3)),
      top: Number((((1 - bh * rh) / 2 - by * rh) * 100).toFixed(3)),
      width: Number((rw * 100).toFixed(3)),
      height: Number((rh * 100).toFixed(3)),
    },
  };
}

export async function thumbUrlOf(asset: EmojiAsset): Promise<string> {
  const key = thumbCacheKey(asset);
  const cached = thumbUrls.get(key);
  if (cached) return cached;
  const pending = thumbPending.get(key);
  if (pending) return pending;

  const job = (async () => {
    const cachedBlob = await getThumb(key);
    // 空 Blob 多半是上次写入被中断的残片，当作没命中
    if (cachedBlob && cachedBlob.size > 0) {
      const url = URL.createObjectURL(cachedBlob);
      thumbUrls.set(key, url);
      return url;
    }

    const build = () =>
      withThumbSlot(async () => {
        const blob = await createThumbBlob(await originalBlobOf(asset));
        if (blob.size > 0) await putThumb(key, blob);
        return blob;
      });

    let blob: Blob;
    try {
      blob = await build();
    } catch (err) {
      // 一次重试：整包重建时偶发的解码/网络失败不应留下永久空格
      await new Promise((resolve) => window.setTimeout(resolve, 400));
      try {
        blob = await build();
      } catch (retryErr) {
        const fallback = assetUrl(asset);
        if (fallback) {
          console.warn("[emoji] 缩略图生成失败，回退原图", asset.id, retryErr);
          return fallback;
        }
        throw retryErr;
      }
    }
    if (blob.size === 0) {
      const fallback = assetUrl(asset);
      if (fallback) return fallback;
      throw new Error(`缩略图为空：${asset.id}`);
    }
    const url = URL.createObjectURL(blob);
    thumbUrls.set(key, url);
    return url;
  })();
  thumbPending.set(key, job);
  try {
    return await job;
  } finally {
    thumbPending.delete(key);
  }
}

const originalUrls = new Map<string, string>();

/** 详情大图：内置直接用静态 URL（GIF 能播放），导入/下载用 IndexedDB 的 Object URL */
export async function originalUrlOf(asset: EmojiAsset): Promise<string> {
  const staticUrl = assetUrl(asset);
  if (staticUrl) return staticUrl;
  const cached = originalUrls.get(asset.id);
  if (cached) return cached;
  const blob = await originalBlobOf(asset);
  const url = URL.createObjectURL(blob);
  originalUrls.set(asset.id, url);
  return url;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("读取图片失败"));
    reader.readAsDataURL(blob);
  });
}

/** 动图插入画布保留原始 GIF 字节：画布用 DOM 叠加层播放动画，不做首帧转码 */
export type EmojiInsertPoint = { clientX: number; clientY: number } | null;

/** 由白板层注入：把表情包图片走与普通图片相同的上传/落画布链路，保证刷新后仍在 */
export type EmojiUploader = (
  file: File,
  point: EmojiInsertPoint,
  size?: { width: number; height: number },
) => Promise<boolean>;

/** 原图（GIF 保留动画）打包成 File，供上传链路使用；显示尺寸由 size 单独控制 */
export async function prepareEmojiUpload(
  asset: EmojiAsset,
  uploader: EmojiUploader,
  point?: EmojiInsertPoint,
  size?: { width: number; height: number },
): Promise<boolean> {
  const blob = await originalBlobOf(asset);
  const mime = blob.type || "image/png";
  const extFromMime = mime.split("/")[1] === "jpeg" ? "jpg" : mime.split("/")[1];
  const ext = extFromMime || (asset.sourceFile.includes(".") ? asset.sourceFile.split(".").pop() : "png");
  const file = new File([blob], `${asset.name}.${ext}`, { type: mime });
  return uploader(file, point ?? null, size);
}

type InsertPoint = { clientX: number; clientY: number } | null | undefined;

function viewportCenter(api: ExcalidrawImperativeAPI, rootRef: RefObject<HTMLDivElement | null>) {
  const state = api.getAppState();
  const rect = rootRef.current?.getBoundingClientRect();
  const zoom = state.zoom.value || 1;
  if (!rect) return { x: 0, y: 0 };
  return {
    x: rect.width / 2 / zoom - state.scrollX,
    y: rect.height / 2 / zoom - state.scrollY,
  };
}

function pointToScene(
  api: ExcalidrawImperativeAPI,
  rootRef: RefObject<HTMLDivElement | null>,
  point: InsertPoint,
) {
  if (!point) return viewportCenter(api, rootRef);
  const state = api.getAppState();
  const rect = rootRef.current?.getBoundingClientRect();
  const zoom = state.zoom.value || 1;
  if (!rect) return viewportCenter(api, rootRef);
  return {
    x: (point.clientX - rect.left) / zoom - state.scrollX,
    y: (point.clientY - rect.top) / zoom - state.scrollY,
  };
}

const nextNonce = () => Math.floor(Math.random() * 1_000_000_000);

/** 文件 id 会被库拼接进 CSS 选择器，去掉点/冒号等非法字符 */
const fileIdOf = (asset: EmojiAsset): string => emojiFileIdOf(asset.id);

function imageElement(params: {
  asset: EmojiAsset;
  fileId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  const { asset, fileId, x, y, width, height } = params;
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `emoji_${Math.random().toString(36).slice(2)}`,
    type: "image",
    x,
    y,
    width,
    height,
    angle: 0,
    strokeColor: "transparent",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 0,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
    roundness: null,
    seed: nextNonce(),
    version: 1,
    versionNonce: nextNonce(),
    index: null,
    isDeleted: false,
    groupIds: [],
    frameId: null,
    boundElements: null,
    updated: Date.now(),
    link: null,
    locked: false,
    customData: { emojiId: asset.id },
    fileId,
    status: "saved",
    scale: [1, 1],
    crop: null,
  } as any;
}

function fileEntry(fileId: string, dataURL: string, mime: string) {
  return {
    id: fileId,
    mimeType: mime,
    dataURL,
    created: Date.now(),
    lastRetrieved: Date.now(),
    version: 1,
  } as any;
}

/**
 * 按元素自己的 fileId 生成 Excalidraw 文件项。
 *
 * 重开/协作端画布上只剩元素、没有字节时，用 `fileId` 反查素材后重新读原图，
 * 再把文件项注册回 `api.addFiles`。不能按素材 id 现算 fileId——历史元素
 * 可能用的是旧格式（`emoji:<id>`），必须是元素上记录的那个 id 才能对上。
 */
export async function emojiFileEntryFor(
  asset: EmojiAsset,
  fileId: string,
): Promise<{ id: string; mimeType: string; dataURL: string }> {
  const blob = await originalBlobOf(asset);
  const dataURL = await readAsDataUrl(blob);
  return { id: fileId, mimeType: blob.type || "image/png", dataURL };
}

/** 插入单张：视口中心；有落点时按落点插入 */
export async function insertEmojiAsset(
  api: ExcalidrawImperativeAPI | null,
  rootRef: RefObject<HTMLDivElement | null>,
  asset: EmojiAsset,
  point?: InsertPoint,
): Promise<void> {
  if (!api) return;
  const blob = await originalBlobOf(asset);
  const dataURL = await readAsDataUrl(blob);
  const scale = Math.min(1, MAX_INSERT_DIM / Math.max(asset.width, asset.height));
  const width = Math.max(1, Math.round(asset.width * scale));
  const height = Math.max(1, Math.round(asset.height * scale));
  const center = pointToScene(api, rootRef, point);
  const fileId = fileIdOf(asset);
  const element = imageElement({
    asset,
    fileId,
    x: Math.round(center.x - width / 2),
    y: Math.round(center.y - height / 2),
    width,
    height,
  });
  // 先放元素再 addFiles：库的 addFiles 末尾会立刻扫一遍场景里的图片元素并解码，
  // 反过来的话扫描时新元素还没进场景，只能等节流的兜底刷新，会先闪一段灰底占位。
  api.updateScene({
    elements: [...api.getSceneElements(), element],
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
  // 动图只把透明占位交给画布，真实 GIF 字节留给 DOM 叠加层播放
  api.addFiles([canvasFileEntry(fileEntry(fileId, dataURL, blob.type || "image/png"))]);
}

/** 插入整包：6 列网格、16px 间距；超过 PACK_INSERT_LIMIT 只取前 50 张 */
export async function insertEmojiPack(
  api: ExcalidrawImperativeAPI | null,
  rootRef: RefObject<HTMLDivElement | null>,
  assets: EmojiAsset[],
): Promise<number> {
  if (!api || !assets.length) return 0;
  const picked = assets.slice(0, PACK_INSERT_LIMIT);
  const files: any[] = [];
  const entries: Array<{ asset: EmojiAsset; fileId: string; width: number; height: number }> = [];

  for (const asset of picked) {
    const blob = await originalBlobOf(asset);
    const dataURL = await readAsDataUrl(blob);
    const scale = Math.min(1, PACK_CELL / Math.max(asset.width, asset.height));
    const width = Math.max(1, Math.round(asset.width * scale));
    const height = Math.max(1, Math.round(asset.height * scale));
    const fileId = fileIdOf(asset);
    files.push(canvasFileEntry(fileEntry(fileId, dataURL, blob.type || "image/png")));
    entries.push({ asset, fileId, width, height });
  }

  const rows = Math.ceil(entries.length / PACK_COLUMNS);
  const totalW = PACK_COLUMNS * PACK_CELL + (PACK_COLUMNS - 1) * PACK_GAP;
  const totalH = rows * PACK_CELL + (rows - 1) * PACK_GAP;
  const center = viewportCenter(api, rootRef);
  const originX = center.x - totalW / 2;
  const originY = center.y - totalH / 2;

  const elements = entries.map((entry, index) => {
    const col = index % PACK_COLUMNS;
    const row = Math.floor(index / PACK_COLUMNS);
    const x = originX + col * (PACK_CELL + PACK_GAP) + (PACK_CELL - entry.width) / 2;
    const y = originY + row * (PACK_CELL + PACK_GAP) + (PACK_CELL - entry.height) / 2;
    return imageElement({
      asset: entry.asset,
      fileId: entry.fileId,
      x: Math.round(x),
      y: Math.round(y),
      width: entry.width,
      height: entry.height,
    });
  });

  // 与单张插入同理：元素先进场景，addFiles 的解码扫描才能覆盖到这批新图
  api.updateScene({
    elements: [...api.getSceneElements(), ...elements],
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
  api.addFiles(files);
  return elements.length;
}

/** 下载原图（内置与导入都可用；导入主题优先取未压缩原件） */
export async function downloadEmojiAsset(asset: EmojiAsset): Promise<void> {
  const blob = await originalBlobOf(asset, true);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  const ext = asset.sourceFile.includes(".")
    ? asset.sourceFile.split(".").pop()
    : asset.format;
  anchor.download = `${asset.name}.${ext}`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
