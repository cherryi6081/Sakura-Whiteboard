/**
 * 「本次打开公共临时板」的会话标记（tab 级 sessionStorage）。
 *
 * 每次真正重新打开 `/board/pub_temp_001` 都算新的一次打开：换一个 `id`，
 * 登录后可以再问一次「要不要把当前公共板保存到账户」。同一文档内（含 React
 * StrictMode 的双 effect）只认第一次 `ensure`，不会重复轮换；登录回跳是一次新的
 * 文档加载，但 `pending=true` 会沿用同一 `id`，所以回来还能接上这次打开。
 *
 * 与 `claimIntent` 的区别：
 * - `claimIntent`：这次登录来自白板页，决定要不要出现「历史临时板」入口；
 * - `publicBoardSaveOpen`：这次公共板打开是否还要问「保存当前公共板」。
 */
const PUBLIC_OPEN_KEY = "wb:publicBoardSaveOpen";
const PUBLIC_OPEN_TTL_MS = 12 * 60 * 60 * 1000;

export type PublicBoardOpen = {
  /** 本次打开的唯一 id */
  id: string;
  boardId: string;
  /** 已给过答案（保存 / 暂不），本次打开不再自动问 */
  asked: boolean;
  /** 本次打开发起了登录，等待回跳后消费 */
  pending: boolean;
  /** 发起登录时画布是否非空；为空则不问 */
  hasContent: boolean;
  at: number;
};

/** 只在本模块内记录「本文档已经 ensure 过」，整页刷新后自然重置。 */
let ensuredForDocument: string | null = null;

function readPublicOpen(): PublicBoardOpen | null {
  try {
    const raw = sessionStorage.getItem(PUBLIC_OPEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PublicBoardOpen>;
    if (
      typeof parsed.id !== "string" ||
      typeof parsed.boardId !== "string" ||
      typeof parsed.asked !== "boolean" ||
      typeof parsed.pending !== "boolean" ||
      typeof parsed.hasContent !== "boolean" ||
      typeof parsed.at !== "number"
    ) {
      return null;
    }
    if (Date.now() - parsed.at > PUBLIC_OPEN_TTL_MS) return null;
    return parsed as PublicBoardOpen;
  } catch {
    return null;
  }
}

function writePublicOpen(state: PublicBoardOpen): void {
  try {
    sessionStorage.setItem(PUBLIC_OPEN_KEY, JSON.stringify(state));
  } catch {
    /* 存不了就当没有本次打开，不影响登录 */
  }
}

function newOpenId(): string {
  return `open_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 进入公共板时调用（StrictMode 下可能调用两次）。
 * - 登录回跳：沿用 `pending` 的这次打开；
 * - 其它情况：本次文档首次进入 → 新开一次；同文档重复调用 → 原样返回。
 */
export function ensurePublicBoardOpen(boardId: string): PublicBoardOpen {
  const existing = readPublicOpen();
  if (ensuredForDocument === boardId && existing) return existing;
  ensuredForDocument = boardId;

  if (existing && existing.boardId === boardId && existing.pending) return existing;

  const fresh: PublicBoardOpen = {
    id: newOpenId(),
    boardId,
    asked: false,
    pending: false,
    hasContent: false,
    at: Date.now(),
  };
  writePublicOpen(fresh);
  return fresh;
}

/** 公共板内点登录时调用：记下本次打开发起了登录、以及当时画布是否非空。 */
export function markPublicSaveLogin(boardId: string, hasContent: boolean): void {
  const state = readPublicOpen();
  if (!state || state.boardId !== boardId || state.asked) return;
  writePublicOpen({ ...state, pending: true, hasContent, at: Date.now() });
}

/**
 * 游客态白板列表页点登录时调用：这里不在公共板文档内，没有「本次打开」上下文。
 * 每次从列表页发起登录都视为一次新的询问机会；`hasContent` 由调用方先查公共板快照得出。
 */
export function markPublicSaveFromList(boardId: string, hasContent: boolean): void {
  writePublicOpen({
    id: newOpenId(),
    boardId,
    asked: false,
    pending: true,
    hasContent,
    at: Date.now(),
  });
}

/** 登录流程里是否需要为「保存当前公共板」让路（避免和历史认领弹窗连弹两个）。 */
export function hasPendingPublicSave(): boolean {
  const state = readPublicOpen();
  return state !== null && state.pending && state.hasContent && !state.asked;
}

/** 登录回跳后是否应该弹「保存当前公共板」。 */
export function shouldOfferPublicSave(boardId: string): boolean {
  const state = readPublicOpen();
  return state !== null && state.boardId === boardId && state.pending && state.hasContent && !state.asked;
}

/** 弹过（或已经给出答案）后调用：本次打开不再自动问。 */
export function markPublicSaveAsked(boardId: string): void {
  const state = readPublicOpen();
  if (!state || state.boardId !== boardId) return;
  writePublicOpen({ ...state, asked: true, pending: false });
}

/** 本次登录回跳但没有内容可保存：只清 pending，不锁定本次打开。 */
export function settlePublicSaveLogin(boardId: string): void {
  const state = readPublicOpen();
  if (!state || state.boardId !== boardId) return;
  writePublicOpen({ ...state, pending: false });
}

/** 从非白板来源登录（首页 / 直接打开 /login）时清掉遗留的待保存，避免之后误弹。 */
export function clearPendingPublicSave(): void {
  const state = readPublicOpen();
  if (!state || !state.pending) return;
  writePublicOpen({ ...state, pending: false });
}
