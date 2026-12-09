/**
 * 版本历史归档的纯策略计算（不碰 PG / config，便于单测）。
 *
 * 归档边界有两种来源：
 * - 条数：只保留最近 `keepOps` 条 op，更旧的进入归档；
 * - 时间：只保留最近 `retentionDays` 天内写入的 op，更旧的进入归档。
 *
 * 任一阈值被超过都会产生边界；同时命中时取**更靠后**的那个，
 * 即「超出条数」与「超出时间窗口」任一条成立就归档对应部分。
 */

export type ArchiveBoundaryInput = {
  /** 热表 `board_ops` 当前总条数 */
  totalOps: number;
  /** 按条数阈值算出的「第一条待归档 op 的 seq」，没有则为 null */
  countCutoffSeq: number | null;
  /** 按时间窗口算出的「最后一条待归档 op 的 seq」，没有则为 null */
  timeCutoffSeq: number | null;
  /** 已经归档到的 seq（归档水位）；<= 它的 op 已经在冷表里 */
  archivedThroughSeq: number;
};

export type ArchiveBoundaryPlan = {
  /** 本次归档覆盖到该 seq（含） */
  throughSeq: number;
};

/**
 * 计算本次归档边界；返回 null 表示不需要（或已经）归档。
 *
 * 幂等的关键：`throughSeq <= archivedThroughSeq` 一律返回 null，
 * 因此重复执行、多实例抢跑都不会二次归档同一段 op。
 */
export function planArchiveBoundary(input: ArchiveBoundaryInput): ArchiveBoundaryPlan | null {
  if (input.totalOps <= 0) return null;

  const candidates = [input.countCutoffSeq, input.timeCutoffSeq].filter(
    (seq): seq is number => typeof seq === 'number' && Number.isFinite(seq) && seq > 0,
  );
  if (candidates.length === 0) return null;

  const throughSeq = Math.max(...candidates);
  if (throughSeq <= input.archivedThroughSeq) return null;
  return { throughSeq };
}

/**
 * 某个时间点是否仍可回滚：归档点（含）之后可以，归档点之前只能看摘要/追溯。
 * `earliestRollbackSeq = 0` 表示该板从未归档，任意合法 seq 都可回滚。
 */
export function isSeqRollbackable(seq: number, earliestRollbackSeq: number): boolean {
  if (!Number.isFinite(seq)) return false;
  return seq >= Math.max(0, earliestRollbackSeq);
}

export type ArchiveAuthorSummary = { name: string; count: number };

/** 给历史列表用的摘要文案：范围、条数、作者分布（最多列 3 个名字）。 */
export function archiveSummaryText(input: {
  fromSeq: number;
  toSeq: number;
  opCount: number;
  authorCount: number;
  authors: readonly ArchiveAuthorSummary[];
}): string {
  const names = input.authors
    .slice(0, 3)
    .map((author) => author.name)
    .filter((name) => name.trim().length > 0);
  const who = names.length === 0
    ? `${input.authorCount} 位作者`
    : `${input.authorCount} 位作者：${names.join('、')}${input.authors.length > names.length ? ' 等' : ''}`;
  return `已将 #${input.fromSeq}–#${input.toSeq} 的 ${input.opCount} 条改动压缩归档（${who}）`;
}
