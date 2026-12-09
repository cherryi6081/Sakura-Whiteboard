/**
 * 导出用纯函数（不依赖 Excalidraw 运行时，便于单测）。
 *
 * 口径：整张画布、默认白底（可选透明）、文件名 `<板名>-<yyyyMMdd-HHmm>.png|svg|pdf|pptx`。
 */

import { collectPresentationFrames } from "./presentationFrames";

export type ExportFormat = "png" | "svg" | "pdf" | "pptx";

/** 导出范围：整张画布；或按 Frame 一页一个（仅 PDF / PPTX） */
export type ExportScope = "canvas" | "frames";

/** 背景：默认白底与历史行为一致；transparent 只对 PNG / SVG 生效 */
export type ExportBackground = "white" | "transparent";

/**
 * 单张栅格图的安全像素上限。与服务端 `PDF_EXPORT_MAX_PIXELS` 保持同口径：
 * 超过这个值的图不直接上传，而是由 `planRectTiles` 切成多张再拼回同一页。
 */
export const EXPORT_MAX_PIXELS_PER_IMAGE = 24_000_000;
/** 与服务端 `EXPORT_MAX_PAGES` / `EXPORT_MAX_IMAGES` 保持一致，提前给出可读失败原因 */
export const EXPORT_MAX_PAGES = 100;
export const EXPORT_MAX_IMAGES = 500;
/** 分块时留 2% 余量，抵消 canvas.width 取整带来的 1px 溢出 */
const TILE_SAFETY_RATIO = 0.98;

export type ExportRect = { x: number; y: number; width: number; height: number };

/** 一页可以由多张图组成（大板分块时），坐标相对页面左上角。 */
export type ExportPagePlan = {
  kind: "canvas" | "frame";
  /** 仅 frame 页有：用来在渲染时取出真实 frame 元素 */
  frameId?: string;
  name: string;
  /** 页面逻辑尺寸（CSS px，未乘倍率） */
  width: number;
  height: number;
  scale: number;
  /** 页面左上角在场景中的坐标；渲染分块时用来生成临时 frame */
  originX: number;
  originY: number;
  images: ExportRect[];
};

/** Windows / macOS / Linux 都不接受的文件名字符（控制字符单独按范围处理） */
const UNSAFE_FILENAME = /[\\/:*?"<>|\u0000-\u001f]/g;
const MAX_TITLE_LENGTH = 60;
/** 导出留白：整张画布四周统一 16px，避免内容贴边 */
export const EXPORT_PADDING = 16;
export const FALLBACK_TITLE = "白板";

/** 把板名收敛成可用的文件名片段：非法字符换 `-`、压缩空白、去掉开头的点、限长 */
export function sanitizeExportTitle(title: string): string {
  const cleaned = title
    .replace(UNSAFE_FILENAME, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "");
  const limited = cleaned.slice(0, MAX_TITLE_LENGTH).trim();
  return limited || FALLBACK_TITLE;
}

/** 本地时间的 `yyyyMMdd-HHmm`，精确到分钟足够避免同板重复导出互相覆盖 */
export function exportStamp(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}`;
}

export function buildExportFileName(
  title: string,
  format: ExportFormat,
  date: Date = new Date(),
): string {
  return `${sanitizeExportTitle(title)}-${exportStamp(date)}.${format}`;
}

/** 导出只含未删除元素：画布上的「已删除」由库在视图层过滤，导出函数也不接受它们 */
export function liveSceneElements(elements: readonly any[]): any[] {
  return elements.filter((element) => element && !element.isDeleted);
}

/** 板内所有图片元素引用的 fileId（去重，保持出现顺序） */
export function imageFileIds(elements: readonly any[]): string[] {
  const ids: string[] = [];
  for (const element of elements) {
    if (element?.type !== "image" || typeof element.fileId !== "string") continue;
    if (!ids.includes(element.fileId)) ids.push(element.fileId);
  }
  return ids;
}

/** 板内图片里、当前 `files` 还没有字节的那些 fileId */
export function missingImageFileIds(
  elements: readonly any[],
  files: Record<string, unknown> | null | undefined,
): string[] {
  return imageFileIds(elements).filter((id) => !files?.[id]);
}

/** 导出用的 appState：默认强制白底；透明背景只关掉铺底，不改画布内容色 */
export function exportAppStateOf(
  appState: Record<string, any>,
  background: ExportBackground = "white",
): Record<string, any> {
  return {
    ...appState,
    exportBackground: background !== "transparent",
    viewBackgroundColor: "#ffffff",
    exportWithDarkMode: false,
    exportEmbedScene: false,
    exportScale: appState.exportScale ?? 1,
  };
}

/** 与服务端 `clampPdfScale` 同口径：1–4 倍，非法值回落 1。 */
export function clampExportScale(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return Math.min(4, Math.max(1, numeric));
}

/**
 * 单个元素的外接矩形；带旋转时按中心旋转四个角再取包围盒。
 * 只用于分块取景，不参与 Excalidraw 自身渲染。
 */
function elementBoundsOf(element: any): ExportRect | null {
  const x = Number(element?.x);
  const y = Number(element?.y);
  const width = Number(element?.width);
  const height = Number(element?.height);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
  if (width < 0 || height < 0) return null;

  const angle = Number(element?.angle);
  if (!Number.isFinite(angle) || angle === 0) {
    return { x, y, width, height };
  }

  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const [cornerX, cornerY] of [
    [-width / 2, -height / 2],
    [width / 2, -height / 2],
    [width / 2, height / 2],
    [-width / 2, height / 2],
  ] as const) {
    const rotatedX = centerX + cornerX * cos - cornerY * sin;
    const rotatedY = centerY + cornerX * sin + cornerY * cos;
    minX = Math.min(minX, rotatedX);
    minY = Math.min(minY, rotatedY);
    maxX = Math.max(maxX, rotatedX);
    maxY = Math.max(maxY, rotatedY);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/** 整张画布的内容包围盒（只含未删除元素）；空画布返回 null。 */
export function exportContentBounds(elements: readonly any[]): ExportRect | null {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let found = false;
  for (const element of liveSceneElements(elements)) {
    const bounds = elementBoundsOf(element);
    if (!bounds) continue;
    found = true;
    minX = Math.min(minX, bounds.x);
    minY = Math.min(minY, bounds.y);
    maxX = Math.max(maxX, bounds.x + bounds.width);
    maxY = Math.max(maxY, bounds.y + bounds.height);
  }
  if (!found || maxX <= minX || maxY <= minY) return null;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/**
 * 把一块矩形切成若干不超过 `maxPixels` 的图块。
 * 返回坐标为相对矩形左上角；只有超过上限时才会切成多块，未超限永远是一块（保持旧行为）。
 */
export function planRectTiles(
  rect: ExportRect,
  scale: number,
  maxPixels: number = EXPORT_MAX_PIXELS_PER_IMAGE,
): ExportRect[] {
  const safeScale = clampExportScale(scale);
  const width = Number(rect.width);
  const height = Number(rect.height);
  if (!(width > 0 && height > 0)) return [];

  const totalPixels = width * height * safeScale * safeScale;
  if (totalPixels <= maxPixels) {
    return [{ x: 0, y: 0, width, height }];
  }

  const maxSideLogical = Math.sqrt(maxPixels * TILE_SAFETY_RATIO) / safeScale;
  const columns = Math.max(1, Math.ceil(width / maxSideLogical));
  const rows = Math.max(1, Math.ceil(height / maxSideLogical));
  const tileWidth = width / columns;
  const tileHeight = height / rows;

  const tiles: ExportRect[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      tiles.push({
        x: column * tileWidth,
        y: row * tileHeight,
        width: tileWidth,
        height: tileHeight,
      });
    }
  }
  return tiles;
}

/** 整张画布在指定倍率下的大致像素数，用于在渲染前决定是否走异步分块。 */
export function estimateExportPixels(
  elements: readonly any[],
  scale: number = 1,
  padding: number = EXPORT_PADDING,
): number {
  const bounds = exportContentBounds(elements);
  if (!bounds) return 0;
  const safeScale = clampExportScale(scale);
  return (bounds.width + padding * 2) * (bounds.height + padding * 2) * safeScale * safeScale;
}

/**
 * 导出页面计划：
 * - `scope = "canvas"`：整张画布一页（与历史行为一致），超过单图上限时同一页切成多块；
 * - `scope = "frames"`：每个 Frame 一页，按画布位置排序，页面尺寸就是 Frame 尺寸。
 * 没有 Frame 时 frames 模式返回空数组，由调用方提示「画板里还没有 Frame」。
 */
export function planExportPages(
  elements: readonly any[],
  options: {
    scope?: ExportScope;
    scale?: number;
    padding?: number;
    maxPixelsPerImage?: number;
  } = {},
): ExportPagePlan[] {
  const scope = options.scope ?? "canvas";
  const scale = clampExportScale(options.scale ?? 1);
  const padding = options.padding ?? EXPORT_PADDING;
  const maxPixels = options.maxPixelsPerImage ?? EXPORT_MAX_PIXELS_PER_IMAGE;

  if (scope === "frames") {
    return collectPresentationFrames(elements).map((frame, index) => ({
      kind: "frame" as const,
      frameId: frame.id,
      name: frame.name || `Frame ${index + 1}`,
      width: frame.width,
      height: frame.height,
      scale,
      originX: frame.x,
      originY: frame.y,
      images: planRectTiles(
        { x: 0, y: 0, width: frame.width, height: frame.height },
        scale,
        maxPixels,
      ),
    }));
  }

  const bounds = exportContentBounds(elements);
  if (!bounds) return [];
  const width = bounds.width + padding * 2;
  const height = bounds.height + padding * 2;
  return [
    {
      kind: "canvas",
      name: "",
      width,
      height,
      scale,
      originX: bounds.x - padding,
      originY: bounds.y - padding,
      images: planRectTiles({ x: 0, y: 0, width, height }, scale, maxPixels),
    },
  ];
}

