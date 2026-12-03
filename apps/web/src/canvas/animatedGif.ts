/**
 * 动图（GIF）分层渲染。
 *
 * Excalidraw 的静态 canvas 会把注册在 fileId 下的图片画出来，而 GIF 只能画第一帧。
 * 如果直接把原始 GIF 字节交给画布，第一帧就会永久留在 canvas 上；DOM 叠加层播放
 * 动画时，透明区域会漏出下面这层静态首帧（猫尾巴的静态重影即由此而来）。
 *
 * 因此动图字节不再注册给画布：画布侧只拿一个 1×1 全透明 PNG 占位（显示尺寸由元素
 * 的 width/height 决定），真实 GIF 字节保存在本模块的注册表里，只提供给 DOM 叠加层
 * 和导出使用。这样画布层对该元素相当于"不渲染"，不会再有静态底图。
 */

/** 1×1 全透明 PNG：画布用它占位，保证元素矩形内不画任何像素 */
const TRANSPARENT_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export type GifSource = { mimeType: string; dataURL: string };

type CanvasFile = { id: string; mimeType: string; dataURL: string };

const sources = new Map<string, GifSource>();

const isGifMime = (mimeType: string | null | undefined): boolean =>
  typeof mimeType === "string" && mimeType.toLowerCase() === "image/gif";

/** 记录一张动图的真实字节（fileId → GIF dataURL） */
export function rememberGifSource(id: string, mimeType: string, dataURL: string): void {
  sources.set(id, { mimeType, dataURL });
}

/** 叠加层读取动图字节；非动图或尚未恢复时返回 null */
export function getGifSource(id: string | null | undefined): GifSource | null {
  if (!id) return null;
  return sources.get(id) ?? null;
}

export function forgetGifSource(id: string): void {
  sources.delete(id);
}

/**
 * 生成注册给 Excalidraw 画布的文件项：
 * - 动图：把真实字节记进注册表，返回同一 id 的全透明 PNG 占位；
 * - 其它图片：原样返回。
 *
 * 调用方拿到返回值后直接 `api.addFiles([...])` 即可。
 */
export function canvasFileEntry<T extends CanvasFile>(file: T): T {
  if (!isGifMime(file.mimeType) || !file.dataURL) return file;
  rememberGifSource(file.id, file.mimeType, file.dataURL);
  return { ...file, mimeType: "image/png", dataURL: TRANSPARENT_PNG } as T;
}

/**
 * 兼容已经在画布里的动图文件项（例如热更新前注册的旧状态）：
 * 把其中 mime 仍是 image/gif 的条目重新注册成透明占位，并登记真实字节。
 * 一次性调用即可，不会产生循环。
 */
export function demoteGifFilesOnCanvas(api: {
  getFiles: () => Record<string, CanvasFile>;
  addFiles: (files: any[]) => void;
}): void {
  const gifs = Object.values(api.getFiles()).filter(
    (file) => file && isGifMime(file.mimeType) && Boolean(file.dataURL),
  );
  if (!gifs.length) return;
  api.addFiles(gifs.map((file) => canvasFileEntry(file)));
}

/**
 * 导出 / 缩略图专用：把画布侧的透明占位换回真实 GIF 字节。
 *
 * 静态导出（PNG / SVG / PDF / 看板缩略图）本来也只能取 GIF 第一帧，
 * 但至少能把这层画面画出来，而不是导出成空白。
 */
export function filesForStaticRender<T extends Record<string, CanvasFile>>(files: T): T {
  let changed = false;
  const next: Record<string, CanvasFile> = { ...files };
  for (const [id, file] of Object.entries(files)) {
    const source = sources.get(id);
    if (!source || !file) continue;
    next[id] = { ...file, mimeType: source.mimeType, dataURL: source.dataURL };
    changed = true;
  }
  return (changed ? next : files) as T;
}
