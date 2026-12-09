import { request, type ApiResult } from '../auth/authApi';

/** 版本历史 REST 客户端（0024）：与 `authApi.request` 共用同源 cookie 与错误口径。 */

export type HistoryAuthor = {
  kind: 'user' | 'guest' | 'system';
  id: string | null;
  /** 写入时冗余的展示名：账号改名 / 注销后历史仍可读 */
  name: string;
};

export type HistoryEntry = {
  id: string;
  source: 'op' | 'rollback' | 'snapshot' | 'archive';
  /** 时间轴序号（op.seq / rollback.restoredSeq / snapshot.seq / archive.toSeq） */
  sortSeq: number;
  createdAt: string;
  author: HistoryAuthor;
  action: 'create' | 'update' | 'move' | 'delete' | 'rollback-change' | 'rollback' | 'snapshot' | 'archive';
  summary: string;
  elementId: string | null;
  elementType: string | null;
  targetSeq?: number;
  changeCount?: number;
  elementCount?: number;
  /** 来自归档冷表（元素追溯） */
  archived?: boolean;
  /** 该时间点是否还能回滚；早于归档边界为 false */
  rollbackable?: boolean;
  archiveFromSeq?: number;
  archiveToSeq?: number;
  opCount?: number;
  authorCount?: number;
  /** 同一批同类操作聚合后的逐条明细 */
  details?: Array<{
    id: string;
    summary: string;
    elementId: string | null;
    elementType: string | null;
    createdAt: string;
  }>;
};

export type HistoryPage = {
  boardId: string;
  entries: HistoryEntry[];
  nextBeforeSeq: number | null;
  /** 可回滚的最早 seq；0 表示从未归档 */
  earliestRollbackSeq: number;
};

export type RollbackResult = {
  boardId: string;
  rollbackId: string;
  targetSeq: number;
  restoredSeq: number;
  changeCount: number;
  actorName: string;
};

export function fetchBoardHistory(
  boardId: string,
  options: { limit?: number; beforeSeq?: number | null; elementId?: string | null } = {},
): Promise<ApiResult<HistoryPage>> {
  const query = new URLSearchParams({ limit: String(options.limit ?? 50) });
  if (typeof options.beforeSeq === 'number') query.set('beforeSeq', String(options.beforeSeq));
  if (options.elementId) query.set('elementId', options.elementId);
  return request<HistoryPage>(`/api/boards/${encodeURIComponent(boardId)}/history?${query.toString()}`);
}

export function rollbackBoardTo(boardId: string, targetSeq: number): Promise<ApiResult<RollbackResult>> {
  return request<RollbackResult>(`/api/boards/${encodeURIComponent(boardId)}/history/rollback`, {
    method: 'POST',
    body: JSON.stringify({ targetSeq }),
  });
}
