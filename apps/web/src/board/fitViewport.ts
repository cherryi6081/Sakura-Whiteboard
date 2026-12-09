import { useEffect, useRef, type RefObject } from "react";
import type { ExcalidrawImperativeAPI, NormalizedZoomValue } from "@excalidraw/excalidraw/types";

/** 缩放越小内容越完整，但不能低于库的下限（0.1），否则滚轮/命中都会失真 */
export const MIN_FIT_ZOOM = 0.1;
/** fit 与「滚动回到内容」共用的留白：内容边界不贴死容器 */
export const FIT_PADDING = 24;
/** 防抖窗口：拖动窗口边缘时避免逐像素重排 */
export const FIT_DEBOUNCE_MS = 200;

export type VisibleRect = { left: number; top: number; width: number; height: number };
export type SceneBounds = { minX: number; minY: number; maxX: number; maxY: number };

/**
 * 交互画布的真实可视矩形。
 *
 * 素材库是悬浮侧栏，按约定「盖住就让它盖住」——不计入可视区，开关素材库不触发任何拟合；
 * 窄屏下属性面板才是真正参与布局的覆盖层（不占列但必须给内容让位），这里扣掉它；
 * 宽屏停靠时 panel.left 正好等于 canvas.right，min 后无变化。
 */
export function measureVisibleCanvas(): VisibleRect | null {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas.excalidraw__canvas.interactive");
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const visibleRight = rect.right;
  const panelRect = document.querySelector(".excalidraw .App-menu__left")?.getBoundingClientRect();
  if (panelRect && panelRect.width > 0 && panelRect.left > rect.left && panelRect.left < visibleRight) {
    return {
      left: rect.left,
      top: rect.top,
      width: Math.max(0, panelRect.left - rect.left),
      height: rect.height,
    };
  }
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

/** 未删除元素的包围盒；空画布或尺寸退化为 0 时返回 null（这种情况不做任何视口调整） */
export function sceneBounds(elements: readonly any[]): SceneBounds | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const element of elements) {
    if (element.isDeleted) continue;
    minX = Math.min(minX, element.x);
    minY = Math.min(minY, element.y);
    maxX = Math.max(maxX, element.x + element.width);
    maxY = Math.max(maxY, element.y + element.height);
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) return null;
  if (maxX - minX <= 0 || maxY - minY <= 0) return null;
  return { minX, minY, maxX, maxY };
}

/** 交互中：这些状态下重排视口会打断用户，等结束再补 */
export function isInteractionBusy(appState: {
  cursorButton?: string;
  newElement?: unknown;
  selectionElement?: unknown;
  resizingElement?: unknown;
  multiElement?: unknown;
  selectedElementsAreBeingDragged?: boolean;
  editingTextElement?: unknown;
  editingLinearElement?: unknown;
}): boolean {
  return Boolean(
    appState.cursorButton === "down" ||
      appState.newElement ||
      appState.selectionElement ||
      appState.resizingElement ||
      appState.multiElement ||
      appState.selectedElementsAreBeingDragged ||
      appState.editingTextElement ||
      appState.editingLinearElement,
  );
}

export type ViewportPlan = { zoom: number; scrollX: number; scrollY: number };

/**
 * 「保持内容完整可见」的纯计算：
 * - 内容已完整落在可视区（含留白）且不需要恢复 zoom → 返回 null，不动视口；
 * - 缩小时按包围盒拟合，下限 0.1；
 * - `restoreZoom`：窗口变大时传缩窗前的 zoom，允许放大回去，但不超过当前窗口能容纳的拟合值；
 *   传 null 时只缩不放（内容很小时不会突然放大）；
 * - 以可视区中心对齐内容包围盒中心（与库的 client = (scene + scroll) * zoom + offset 一致）。
 */
export function planViewportFit(input: {
  rect: VisibleRect;
  bounds: SceneBounds;
  zoom: number;
  scrollX: number;
  scrollY: number;
  offsetLeft: number;
  offsetTop: number;
  restoreZoom?: number | null;
}): ViewportPlan | null {
  const { rect, bounds, zoom, scrollX, scrollY, offsetLeft, offsetTop, restoreZoom } = input;
  const { minX, minY, maxX, maxY } = bounds;

  const contentLeft = (minX + scrollX) * zoom + offsetLeft;
  const contentRight = (maxX + scrollX) * zoom + offsetLeft;
  const contentTop = (minY + scrollY) * zoom + offsetTop;
  const contentBottom = (maxY + scrollY) * zoom + offsetTop;
  const alreadyVisible =
    contentLeft >= rect.left + FIT_PADDING &&
    contentRight <= rect.left + rect.width - FIT_PADDING &&
    contentTop >= rect.top + FIT_PADDING &&
    contentBottom <= rect.top + rect.height - FIT_PADDING;

  const availW = rect.width - FIT_PADDING * 2;
  const availH = rect.height - FIT_PADDING * 2;
  if (availW <= 0 || availH <= 0) return null;
  const contentW = maxX - minX;
  const contentH = maxY - minY;
  if (contentW <= 0 || contentH <= 0) return null;

  const fitZoom = Math.min(availW / contentW, availH / contentH);
  const cap = restoreZoom && restoreZoom > 0 ? restoreZoom : zoom;
  const nextZoom = Math.max(MIN_FIT_ZOOM, Math.min(cap, fitZoom));
  // 已经完整可见、又不需要放大回缩窗前的 zoom：不碰视口（避免和手动平移打架）
  if (alreadyVisible && nextZoom <= zoom + 0.001) return null;

  const nextScrollX = (rect.left + rect.width / 2 - offsetLeft) / nextZoom - (minX + maxX) / 2;
  const nextScrollY = (rect.top + rect.height / 2 - offsetTop) / nextZoom - (minY + maxY) / 2;
  if (
    Math.abs(nextZoom - zoom) < 0.001 &&
    Math.abs(nextScrollX - scrollX) < 0.5 &&
    Math.abs(nextScrollY - scrollY) < 0.5
  ) {
    return null;
  }
  return { zoom: nextZoom, scrollX: nextScrollX, scrollY: nextScrollY };
}

/**
 * 容器/侧栏尺寸变化后把内容重新 fit 回可视区。
 *
 * 库不会跟着窗口大小调 zoom/scroll，窗口一变小内容就被裁掉。这里监听容器尺寸：
 * - 变小时按包围盒拟合，保证内容完整可见；
 * - 变大时恢复「缩窗前的 zoom」（用户最后一次确认的缩放值），仍不超过当前窗口能容纳的值；
 * - 内容已完整可见且无需恢复时不碰视口，避免和「滚动回到内容」、手动平移打架；
 * - 拖拽 / 框选 / 画新元素 / 按住缩放 / 文本与线性编辑期间跳过，松手或结束编辑后补做；
 * - 空画布直接返回；防抖 200ms。
 *
 * 只有容器真的变大才允许恢复，面板开合这类「尺寸没变、可视区变了」的触发不会把 zoom 拉回。
 * `layoutKey` 用于容器尺寸不变但可视区变化的场景（素材库悬浮侧栏、属性面板停靠/窄屏浮层切换），
 * 变化时显式补一次；首次挂载不算用户动作。
 */
export function useFitViewportOnResize(
  api: ExcalidrawImperativeAPI | null,
  containerRef: RefObject<HTMLElement | null>,
  layoutKey: string,
  enabled = true,
): void {
  const fitNowRef = useRef<(() => void) | null>(null);
  const armedRef = useRef(false);
  /** 用户最后一次确认的 zoom：恢复目标 */
  const savedZoomRef = useRef<number | null>(null);
  /** 上一次由 fit 写入的 zoom，用来区分「用户手动缩放」和「自己改的」 */
  const appliedZoomRef = useRef<number | null>(null);
  /** 上一次 fit 时的可视区尺寸：只有可视区变大才恢复 zoom（窗口拉回、属性面板收起） */
  const lastVisibleRef = useRef<{ width: number; height: number } | null>(null);
  /** 素材库开合状态：按约定不参与拟合，变化时跳过当次 fit */
  const lastLibraryRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (!api) return;
    const node = containerRef.current;
    if (!node) return;
    // 以挂载时素材库的真实状态作为基线，避免开板时库已展开被误判成一次开合
    lastLibraryRef.current = Boolean(document.querySelector(".excalidraw .sidebar"));

    let timer: number | null = null;
    let pending = false;
    /** 首次布局回调就是挂载本身，不当作「窗口变化」，免得覆盖开板时的初始视口 */
    let primed = false;

    const fit = () => {
      const rect = measureVisibleCanvas();
      const bounds = sceneBounds(api.getSceneElements());
      if (!rect || !bounds) return;
      // 素材库开合本身不触发任何 zoom 变化：只更新基线，不做拟合
      const libraryOpen = Boolean(document.querySelector(".excalidraw .sidebar"));
      if (libraryOpen !== lastLibraryRef.current) {
        lastLibraryRef.current = libraryOpen;
        lastVisibleRef.current = { width: rect.width, height: rect.height };
        return;
      }
      const previousVisible = lastVisibleRef.current;
      const grew =
        previousVisible !== null &&
        (rect.width > previousVisible.width + 1 || rect.height > previousVisible.height + 1);
      lastVisibleRef.current = { width: rect.width, height: rect.height };

      const appState = api.getAppState();
      const currentZoom = appState.zoom.value || 1;
      if (savedZoomRef.current === null) savedZoomRef.current = currentZoom;
      const plan = planViewportFit({
        rect,
        bounds,
        zoom: currentZoom,
        scrollX: appState.scrollX,
        scrollY: appState.scrollY,
        offsetLeft: appState.offsetLeft,
        offsetTop: appState.offsetTop,
        restoreZoom: grew ? savedZoomRef.current : null,
      });
      if (!plan) return;
      appliedZoomRef.current = plan.zoom;
      api.updateScene({
        appState: {
          zoom: { value: plan.zoom as NormalizedZoomValue },
          scrollX: plan.scrollX,
          scrollY: plan.scrollY,
        },
      });
    };

    const run = () => {
      timer = null;
      if (isInteractionBusy(api.getAppState())) {
        pending = true;
        return;
      }
      pending = false;
      fit();
    };

    const schedule = (delay = FIT_DEBOUNCE_MS) => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(run, delay);
    };

    const onResize = () => {
      if (!primed) {
        primed = true;
        return;
      }
      schedule();
    };

    // 交互期间跳过的重排，等松手 / 结束编辑后再补一次
    const flushPending = () => {
      if (!pending) return;
      pending = false;
      schedule(0);
    };

    // 用户手动缩放（滚轮 / 捏合 / 快捷键）后把新值记为恢复目标；
    // fit 自己写入的 zoom 会先记录到 appliedZoomRef，这里据此跳过。
    const unsubscribe = api.onScrollChange?.(() => {
      const value = api.getAppState().zoom.value;
      if (appliedZoomRef.current === null || Math.abs(value - appliedZoomRef.current) > 0.002) {
        savedZoomRef.current = value;
        appliedZoomRef.current = value;
      }
    });

    fitNowRef.current = () => {
      primed = true;
      schedule();
    };
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
    observer?.observe(node);
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerup", flushPending, true);
    document.addEventListener("pointercancel", flushPending, true);
    document.addEventListener("keyup", flushPending, true);
    return () => {
      fitNowRef.current = null;
      unsubscribe?.();
      if (timer !== null) window.clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerup", flushPending, true);
      document.removeEventListener("pointercancel", flushPending, true);
      document.removeEventListener("keyup", flushPending, true);
    };
  }, [api, containerRef, enabled]);

  useEffect(() => {
    if (!enabled) return;
    if (!armedRef.current) {
      armedRef.current = true;
      return;
    }
    fitNowRef.current?.();
    // 面板/浮层挂载晚于 class 切换一帧时，第一次量到的可视区可能还是旧布局；补一次兜底
    const retry = window.setTimeout(() => fitNowRef.current?.(), 360);
    return () => window.clearTimeout(retry);
  }, [layoutKey, enabled]);
}
