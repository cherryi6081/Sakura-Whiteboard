/**
 * 表情包素材的运行时读取：
 * - 内置主题从 public/emoji 取原图，导入/下载主题从 IndexedDB 取 Blob；
 * - 缩略图首次访问时生成 128px WebP 并写回 IndexedDB；
 * - 插入画布时把原图转成 dataURL，动图只取首帧（画布内不播放 GIF）。
 */
import type { RefObject } from "react";
import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { getOriginal, getThumb, putThumb } from "./store";
import { emojiFileIdOf } from "./themes";
import type { EmojiAsset } from "./types";

const MAX_INSERT_DIM = 480;
const PACK_COLUMNS = 6;
const PACK_CELL = 112;
const PACK_GAP = 16;
/** 单次插入整包的上限（与设计稿一致） */
export const PACK_INSERT_LIMIT = 50;

export function assetUrl(asset: EmojiAsset): string | null {
  if (!asset.file) return null;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${asset.file}`;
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

export function cachedThumbUrl(id: string): string | null {
  return thumbUrls.get(id) ?? null;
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

export async function thumbUrlOf(asset: EmojiAsset): Promise<string> {
  const cached = thumbUrls.get(asset.id);
  if (cached) return cached;
  const pending = thumbPending.get(asset.id);
  if (pending) return pending;

  const job = (async () => {
    let blob = await getThumb(asset.id);
    if (!blob) {
      blob = await createThumbBlob(await originalBlobOf(asset));
      await putThumb(asset.id, blob);
    }
    const url = URL.createObjectURL(blob);
    thumbUrls.set(asset.id, url);
    return url;
  })();
  thumbPending.set(asset.id, job);
  try {
    return await job;
  } finally {
    thumbPending.delete(asset.id);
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

/** 动图插入画布只留首帧：createImageBitmap 拿到首帧后转 PNG */
async function staticFrameOf(blob: Blob, animated: boolean): Promise<Blob> {
  if (!animated) return blob;
  try {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return blob;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    return png ?? blob;
  } catch {
    return blob;
  }
}

export type EmojiInsertPoint = { clientX: number; clientY: number } | null;

/** 由白板层注入：把表情包图片走与普通图片相同的上传/落画布链路，保证刷新后仍在 */
export type EmojiUploader = (
  file: File,
  point: EmojiInsertPoint,
  size?: { width: number; height: number },
) => Promise<boolean>;

/** 动图取首帧并打包成 File，供上传链路使用；显示尺寸由 size 单独控制 */
export async function prepareEmojiUpload(
  asset: EmojiAsset,
  uploader: EmojiUploader,
  point?: EmojiInsertPoint,
  size?: { width: number; height: number },
): Promise<boolean> {
  const raw = await originalBlobOf(asset);
  const blob = await staticFrameOf(raw, asset.animated);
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
  const raw = await originalBlobOf(asset);
  const blob = await staticFrameOf(raw, asset.animated);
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
  const raw = await originalBlobOf(asset);
  const blob = await staticFrameOf(raw, asset.animated);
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
  api.addFiles([fileEntry(fileId, dataURL, blob.type || "image/png")]);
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
    const raw = await originalBlobOf(asset);
    const blob = await staticFrameOf(raw, asset.animated);
    const dataURL = await readAsDataUrl(blob);
    const scale = Math.min(1, PACK_CELL / Math.max(asset.width, asset.height));
    const width = Math.max(1, Math.round(asset.width * scale));
    const height = Math.max(1, Math.round(asset.height * scale));
    const fileId = fileIdOf(asset);
    files.push(fileEntry(fileId, dataURL, blob.type || "image/png"));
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
