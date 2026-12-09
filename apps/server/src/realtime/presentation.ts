import type { AccessRole } from '../domain/access.js';

/**
 * 演示模式（Frame 逐个播放 + 跟随视角）的服务端状态与纯校验。
 *
 * 演示状态是**板级单例**：同一块板同一时刻只有一个演示者连接。状态本身很小，
 * 只存当前播放顺序、当前帧与最新视口；激光点走独立合帧广播，不进这里。
 */

export const PRESENTATION_FRAME_MAX = 200;
export const PRESENTATION_ID_MAX = 128;
export const PRESENTATION_ZOOM_MIN = 0.05;
export const PRESENTATION_ZOOM_MAX = 16;
/** 视口坐标的合法区间：与光标使用同一口径，拦下 NaN / 极端脏数据。 */
export const PRESENTATION_COORD_LIMIT = 1e7;

export type PresentationViewport = {
  zoom: number;
  scrollX: number;
  scrollY: number;
};

export type PresentationState = {
  boardId: string;
  presenterConnectionId: string;
  presenterIdentity: string;
  presenterDisplayName: string;
  frameIds: string[];
  index: number;
  frameId: string | null;
  startedAt: number;
  /** 最近一次由演示者上报的视口；观众选择跟随时用它还原 */
  viewport: PresentationViewport | null;
};

/** 只有可编辑成员（owner / editor）能发起演示；只读分享访客只能观看。 */
export function canPresent(role: AccessRole): boolean {
  return role === 'owner' || role === 'editor';
}

/** 帧 id 列表：去重、限长；非法输入返回 null。 */
export function sanitizeFrameIds(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > PRESENTATION_FRAME_MAX) return null;
  const seen = new Set<string>();
  const frameIds: string[] = [];
  for (const item of input) {
    if (typeof item !== 'string') return null;
    const id = item.trim();
    if (!id || id.length > PRESENTATION_ID_MAX) return null;
    if (seen.has(id)) continue;
    seen.add(id);
    frameIds.push(id);
  }
  return frameIds.length > 0 ? frameIds : null;
}

/** 视口：有限值 + 缩放夹在库的可接受区间；非法返回 null。 */
export function sanitizeViewport(input: unknown): PresentationViewport | null {
  if (!input || typeof input !== 'object') return null;
  const { zoom, scrollX, scrollY } = input as Record<string, unknown>;
  if (typeof zoom !== 'number' || !Number.isFinite(zoom)) return null;
  if (typeof scrollX !== 'number' || !Number.isFinite(scrollX)) return null;
  if (typeof scrollY !== 'number' || !Number.isFinite(scrollY)) return null;
  if (Math.abs(scrollX) > PRESENTATION_COORD_LIMIT || Math.abs(scrollY) > PRESENTATION_COORD_LIMIT) return null;
  return {
    zoom: Math.min(PRESENTATION_ZOOM_MAX, Math.max(PRESENTATION_ZOOM_MIN, zoom)),
    scrollX,
    scrollY,
  };
}

/** 切换帧：越界时夹到有效范围；`frameId` 不在播放顺序里时以 index 为准。 */
export function movePresentation(
  state: PresentationState,
  input: { index: number; frameId?: string | null },
): PresentationState {
  if (state.frameIds.length === 0) return { ...state, index: 0, frameId: null };
  const index = Math.max(0, Math.min(Math.floor(input.index), state.frameIds.length - 1));
  const frameId =
    input.frameId && state.frameIds.includes(input.frameId) ? input.frameId : (state.frameIds[index] ?? null);
  return { ...state, index, frameId };
}

/** 从 Redis / 本地缓存恢复时做一次形状校验，脏数据一律当成没有演示。 */
export function isPresentationState(value: unknown): value is PresentationState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state.boardId === 'string' &&
    typeof state.presenterConnectionId === 'string' &&
    typeof state.presenterIdentity === 'string' &&
    typeof state.presenterDisplayName === 'string' &&
    Array.isArray(state.frameIds) &&
    state.frameIds.every((id) => typeof id === 'string') &&
    typeof state.index === 'number' &&
    Number.isFinite(state.index) &&
    (state.frameId === null || typeof state.frameId === 'string') &&
    typeof state.startedAt === 'number' &&
    (state.viewport === null || sanitizeViewport(state.viewport) !== null)
  );
}
