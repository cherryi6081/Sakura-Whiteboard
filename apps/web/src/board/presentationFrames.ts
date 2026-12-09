import type { VisibleRect } from "./fitViewport";

/**
 * 演示模式的 Frame 选择与视口计算（纯函数，便于单测）。
 *
 * Excalidraw 的 frame 就是普通元素（`type === "frame"`），子元素通过 `frameId` 归属；
 * 这里只负责「有哪些 Frame、按什么顺序播、每个 Frame 该用多大 zoom / 多远 scroll」。
 */

export type PresentationFrame = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export const PRESENTATION_MIN_ZOOM = 0.1;
export const PRESENTATION_MAX_ZOOM = 4;
/** 与 fitViewport 一样留白，Frame 边界不贴死可视区 */
export const PRESENTATION_FIT_PADDING = 40;

export function collectPresentationFrames(elements: readonly any[]): PresentationFrame[] {
  const frames: PresentationFrame[] = [];
  for (const element of elements) {
    if (!element || element.isDeleted || element.type !== "frame") continue;
    const width = Number(element.width);
    const height = Number(element.height);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) continue;
    frames.push({
      id: String(element.id),
      name: String(element.name ?? "").trim(),
      x: Number(element.x) || 0,
      y: Number(element.y) || 0,
      width,
      height,
    });
  }
  // 默认按画布上的位置从上到下、从左到右；用户在演示面板里可以再调顺序
  frames.sort((a, b) => a.y - b.y || a.x - b.x || a.name.localeCompare(b.name));
  return frames;
}

export function presentationFrameLabel(frame: PresentationFrame | undefined, index: number): string {
  if (frame?.name) return frame.name;
  return `Frame ${index + 1}`;
}

/** 按自定义顺序排列：先按 order 里的 id，未列出的 Frame 按默认顺序追加。 */
export function orderPresentationFrames(
  frames: readonly PresentationFrame[],
  order: readonly string[],
): PresentationFrame[] {
  const byId = new Map(frames.map((frame) => [frame.id, frame]));
  const ordered: PresentationFrame[] = [];
  const seen = new Set<string>();
  for (const id of order) {
    const frame = byId.get(id);
    if (!frame || seen.has(id)) continue;
    seen.add(id);
    ordered.push(frame);
  }
  for (const frame of frames) {
    if (seen.has(frame.id)) continue;
    ordered.push(frame);
  }
  return ordered;
}

/** 自定义播放顺序里的上移 / 下移；越界时原样返回。 */
export function moveFrameOrder(order: readonly string[], index: number, delta: number): string[] {
  const next = [...order];
  const target = index + delta;
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) return next;
  const [item] = next.splice(index, 1);
  if (item === undefined) return next;
  next.splice(target, 0, item);
  return next;
}

export function clampPresentationZoom(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(PRESENTATION_MAX_ZOOM, Math.max(PRESENTATION_MIN_ZOOM, value));
}

/**
 * 把 Frame 完整放进可视区：
 * - zoom 取宽高拟合值的较小者，并夹在库的可接受区间；
 * - 以可视区中心对齐 Frame 中心（与库的 `client = (scene + scroll) * zoom + offset` 一致）。
 */
export function planFrameViewport(input: {
  frame: PresentationFrame;
  rect: VisibleRect;
  offsetLeft: number;
  offsetTop: number;
  padding?: number;
}): { zoom: number; scrollX: number; scrollY: number } | null {
  const { frame, rect, offsetLeft, offsetTop } = input;
  const padding = input.padding ?? PRESENTATION_FIT_PADDING;
  const availW = rect.width - padding * 2;
  const availH = rect.height - padding * 2;
  if (availW <= 0 || availH <= 0) return null;
  if (frame.width <= 0 || frame.height <= 0) return null;
  const zoom = clampPresentationZoom(Math.min(availW / frame.width, availH / frame.height));
  return {
    zoom,
    scrollX: (rect.left + rect.width / 2 - offsetLeft) / zoom - (frame.x + frame.width / 2),
    scrollY: (rect.top + rect.height / 2 - offsetTop) / zoom - (frame.y + frame.height / 2),
  };
}

/** 视口是否足够不同，避免同一帧重复 updateScene。 */
export function viewportChanged(
  current: { zoom: number; scrollX: number; scrollY: number },
  next: { zoom: number; scrollX: number; scrollY: number },
): boolean {
  return (
    Math.abs(current.zoom - next.zoom) > 0.001 ||
    Math.abs(current.scrollX - next.scrollX) > 0.5 ||
    Math.abs(current.scrollY - next.scrollY) > 0.5
  );
}
