/**
 * 「我的白板」列表的排序与分页规则（纯函数，可在 Node 里单测）。
 *
 * 排序契约：置顶优先 → 最近打开倒序 → id 兜底（同一时间戳也不抖序）。
 * 手动模式（用户拖过某一组后）在同一分组内改为按 `rank` 升序，没排过的仍回落到时间。
 * 分页契约：12 只是**网格每屏格数**（首屏 11 张 + 1 个占位格）；所有账号都不限量，
 * 列表按页拉全、网格自然续行，不做 `slice(0, 12)` 截断。
 * 游客视图至多一张：自己的草稿板；公共演示沙盒另行以文字入口提供，不占列表卡片。
 */

import { BOARD_CAPACITY, PUBLIC_BOARD_ID } from "@whiteboard/shared";

/** 与 `packages/shared` 同一常量，前端只做别名，不再写第二个数字 */
export const BOARDS_CAPACITY = BOARD_CAPACITY;

/** 游客列表的数据源：服务端 `/api/guest/boards` 里属于自己的那块草稿板。 */
export type GuestDraftSource = {
  /** 当前游客自己的草稿板；服务端保证每个签名游客至多一块 */
  draft?: { id: string; title: string; lastEditedAt: string } | null;
};

/** 游客列表卡片（沿用本机最近记录的字段形状，供列表统一渲染）。 */
export type GuestBoardCard = { id: string; title: string; lastEditedAt: string; pinned: boolean };

/**
 * 未登录游客列表的展示口径：**至多一张，只展示自己的草稿板**。
 *
 * 公共演示沙盒（`PUBLIC_BOARD_ID`）虽然仍由 `/api/guest/boards` 的 `publicBoard`
 * 字段返回，但它不再是列表卡片——页面上另有「进入公共演示沙盒」文字入口。
 * 因此这里不接受 `publicBoard`；`slice(0, 1)` 是兜底校验：
 * 后续若有人往这里追加第二张卡（例如把公共沙盒塞回来），也只会显示第一张。
 */
export function guestBoardCards(source?: GuestDraftSource | null): GuestBoardCard[] {
  const draft = source?.draft;
  // 防御：服务端异常把公共沙盒当成草稿板返回时，也不能让它以卡片形式出现
  if (!draft || draft.id === PUBLIC_BOARD_ID) return [];
  return [{ id: draft.id, title: draft.title, lastEditedAt: draft.lastEditedAt, pinned: false }].slice(0, 1);
}

export type SortMode = "auto" | "manual";

export type PinnableBoard = {
  id: string;
  lastEditedAt: string;
  /** 游客/本机列表用的布尔标记 */
  pinned?: boolean;
  /** 登录用户列表用的服务端时间戳 */
  pinnedAt?: string | null;
  /** 手动顺序；null = 这一块还没有 rank（回落到时间） */
  rank?: number | null;
};

export function isPinned(board: PinnableBoard): boolean {
  return board.pinned === true || Boolean(board.pinnedAt);
}

function rankOf(board: PinnableBoard): number | null {
  return typeof board.rank === "number" && Number.isFinite(board.rank) ? board.rank : null;
}

/**
 * 板名搜索的本地匹配：游客列表在本机，搜索只能本地过滤。
 * 两边 trim、空查询视为不过滤，大小写不敏感的子串匹配（对齐服务端 ILIKE）。
 */
export function matchesBoardTitle(title: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return title.trim().toLowerCase().includes(needle);
}

export function sortBoards<T extends PinnableBoard>(boards: readonly T[], mode: SortMode = "auto"): T[] {
  return [...boards].sort((a, b) => {
    const pinDiff = Number(isPinned(b)) - Number(isPinned(a));
    if (pinDiff !== 0) return pinDiff;

    if (mode === "manual") {
      const aRank = rankOf(a);
      const bRank = rankOf(b);
      if (aRank !== null && bRank !== null && aRank !== bRank) return aRank - bRank;
      // 有 rank 的排在没 rank 的前面（新板 / 置顶后又取消置顶的板回落到时间比较）
      if (aRank === null !== (bRank === null)) return aRank === null ? 1 : -1;
    }

    const aTime = Date.parse(a.lastEditedAt);
    const bTime = Date.parse(b.lastEditedAt);
    const aValid = Number.isFinite(aTime);
    const bValid = Number.isFinite(bTime);
    // 脏时间戳排到有效时间之后，避免把一条坏数据顶到列表首位
    if (aValid !== bValid) return aValid ? -1 : 1;
    if (aValid && aTime !== bTime) return bTime - aTime;

    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}
