import { useCallback, useEffect, useRef, useState } from "react";
import { IconAlert, IconRestore } from "../ui/icons";
import { DialogClose } from "../ui/DialogClose";
import {
  fetchBoardHistory,
  rollbackBoardTo,
  type HistoryAuthor,
  type HistoryEntry,
} from "./historyApi";

/**
 * 版本历史抽屉（0024）。
 *
 * - 按时间倒序列出改动：作者、时间、元素/操作摘要；快照作为「自动保存点」一同展示。
 * - 每条可「只看此元素」，把列表收窄成该元素的 git blame 视图。
 * - owner / editor 可回滚到任意一条记录的时间点；只读成员与分享访客只能看。
 * - 回滚成功后服务端会广播 `board:reset`，画布由协作层整板重载。
 */

const PAGE_SIZE = 50;

function shortId(id: string): string {
  return id.length <= 8 ? id : id.slice(-6);
}

function authorText(author: HistoryAuthor): string {
  if (author.kind === "guest" && author.id) return `${author.name} · ${shortId(author.id)}`;
  return author.name;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryDrawer({
  boardId,
  canRollback,
  onClose,
  onRolledBack,
}: {
  boardId: string;
  canRollback: boolean;
  onClose: () => void;
  /** 回滚成功后的通知（提示文案 / 兜底再同步一次） */
  onRolledBack?: (result: { targetSeq: number; changeCount: number }) => void;
}) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [nextBeforeSeq, setNextBeforeSeq] = useState<number | null>(null);
  /** 归档边界：早于它的记录只能看摘要/追溯，不再提供回滚 */
  const [earliestRollbackSeq, setEarliestRollbackSeq] = useState(0);
  const [elementFilter, setElementFilter] = useState<{ id: string; label: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** 已点击一次、等待二次确认回滚的条目 */
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    // StrictMode 会「挂载 → 清理 → 再挂载」复用同一个 ref；清理时不能把它永久留在 false，
    // 否则重挂载后的首次请求虽然成功，也会被当成已卸载丢掉，抽屉永远停在「读取中」。
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const load = useCallback(
    async (beforeSeq: number | null, append: boolean) => {
      setLoading(true);
      setError(null);
      const res = await fetchBoardHistory(boardId, {
        limit: PAGE_SIZE,
        beforeSeq,
        elementId: elementFilter?.id ?? null,
      });
      if (!aliveRef.current) return;
      if (!res.ok) {
        // 服务端对「无权查看 / 不存在」统一回 404；401 只可能是会话失效。
        // 都给出明确提示，避免看起来像一直在加载。
        setError(
          res.status === 401
            ? "登录状态已失效，请刷新页面后重试。"
            : res.status === 404
              ? "这块白板不存在、已被删除，或当前身份无权查看它的历史。"
              : "历史记录没取到，请重试。",
        );
        setLoading(false);
        return;
      }
      setEntries((prev) => {
        if (!append) return res.data.entries;
        const seen = new Set(prev.map((entry) => entry.id));
        return [...prev, ...res.data.entries.filter((entry) => !seen.has(entry.id))];
      });
      setNextBeforeSeq(res.data.nextBeforeSeq);
      setEarliestRollbackSeq(res.data.earliestRollbackSeq ?? 0);
      setLoading(false);
    },
    [boardId, elementFilter?.id],
  );

  useEffect(() => {
    setEntries([]);
    setNextBeforeSeq(null);
    setEarliestRollbackSeq(0);
    void load(null, false);
  }, [load]);

  const rollback = async (entry: HistoryEntry) => {
    if (busyId !== null) return;
    if (confirmId !== entry.id) {
      setConfirmId(entry.id);
      return;
    }
    setBusyId(entry.id);
    setError(null);
    const res = await rollbackBoardTo(boardId, entry.sortSeq);
    if (!aliveRef.current) return;
    setBusyId(null);
    setConfirmId(null);
    if (!res.ok) {
      setError(
        res.code === "FORBIDDEN"
          ? "当前身份没有回滚权限。"
          : res.code === "INVALID_TARGET_SEQ"
            ? "这个时间点不在该板的历史范围内。"
            : res.code === "ARCHIVED_TARGET"
              ? "这个时间点已压缩归档，只能查看摘要/追溯，请选择归档点之后的版本。"
              : (res.message ?? "回滚失败，请重试。"),
      );
      return;
    }
    onRolledBack?.({ targetSeq: res.data.targetSeq, changeCount: res.data.changeCount });
    // 回滚记录会出现在列表顶部；有元素筛选时清掉筛选（effect 会自动重拉），否则直接重拉第一页
    if (elementFilter) setElementFilter(null);
    else void load(null, false);
  };

  return (
    <>
      <div className="wb-scrim" onClick={onClose} />
      <aside className="wb-drawer wb-history" role="dialog" aria-modal="true" aria-label="版本历史">
        <div className="wb-drawer__head">
          <div>
            <h2 className="wb-title">版本历史</h2>
            <p className="wb-caption" style={{ marginTop: "var(--space-1)" }}>
              {canRollback
                ? earliestRollbackSeq > 0
                  ? `每条改动都能追溯到作者；#${earliestRollbackSeq} 之前已压缩归档，只能看摘要/追溯，不能回滚。`
                  : "每条改动都能追溯到作者；选择任意时间点可把整板恢复到那一版。"
                : "当前身份只能查看历史，回滚需要编辑权限。"}
            </p>
          </div>
          <DialogClose onClose={onClose} />
        </div>

        {elementFilter ? (
          <div className="wb-history__filter" data-testid="history-element-filter">
            <span>
              只看元素 <code className="wb-mono">{shortId(elementFilter.id)}</code>
              {elementFilter.label ? ` · ${elementFilter.label}` : ""}
            </span>
            <button
              className="wb-btn wb-btn--ghost wb-btn--pill"
              type="button"
              onClick={() => setElementFilter(null)}
            >
              清除筛选
            </button>
          </div>
        ) : null}

        {error ? (
          <div className="wb-inline-note wb-inline-note--warning" role="alert">
            <IconAlert />
            <span>{error}</span>
          </div>
        ) : null}

        {entries.length === 0 && !loading ? (
          <p className="wb-caption" data-testid="history-empty">
            还没有可追溯的改动。
          </p>
        ) : null}

        <ol className="wb-history__list" data-testid="history-list">
          {entries.map((entry) => {
            const confirming = confirmId === entry.id;
            const busy = busyId === entry.id;
            const archived = entry.archived === true;
            // 以服务端判断为准，再兜一层本地边界，避免旧响应里缺少 rollbackable 时给出会失败的按钮
            const rollbackable =
              canRollback && entry.rollbackable !== false && entry.sortSeq >= earliestRollbackSeq;
            return (
              <li
                key={entry.id}
                className="wb-history__row"
                data-testid="history-entry"
                data-source={entry.source}
                data-action={entry.action}
                data-archived={archived ? "true" : undefined}
              >
                <div className="wb-history__main">
                  <div className="wb-history__top">
                    <span className="wb-history__author" data-testid="history-author">
                      {authorText(entry.author)}
                    </span>
                    <span className="wb-history__time">{formatTime(entry.createdAt)}</span>
                  </div>
                  <div className="wb-history__summary">{entry.summary}</div>
                  {entry.details && entry.details.length > 1 ? (
                    <details className="wb-history__details" data-testid="history-details">
                      <summary>展开 {entry.details.length} 条明细</summary>
                      <ul>
                        {entry.details.map((detail) => (
                          <li key={detail.id}>
                            <span>{detail.summary}</span>
                            {detail.elementId ? (
                              <code className="wb-mono">{shortId(detail.elementId)}</code>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                  <div className="wb-history__meta">
                    <span className="wb-mono">#{entry.sortSeq}</span>
                    {entry.elementId ? (
                      <span className="wb-mono" title={entry.elementId}>
                        元素 {shortId(entry.elementId)}
                      </span>
                    ) : null}
                    {archived ? (
                      <span className="wb-history__badge" data-testid="history-archived">
                        {entry.source === "archive" ? "归档摘要" : "已归档 · 仅追溯"}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="wb-history__actions">
                  {entry.elementId ? (
                    <button
                      className="wb-btn wb-btn--ghost wb-btn--pill"
                      type="button"
                      data-testid="history-filter-element"
                      onClick={() =>
                        setElementFilter({ id: entry.elementId as string, label: entry.elementType ?? "" })
                      }
                    >
                      只看此元素
                    </button>
                  ) : null}
                  {rollbackable ? (
                    <button
                      className={`wb-btn wb-btn--pill ${confirming ? "wb-btn--danger" : "wb-btn--ghost"}`}
                      type="button"
                      data-testid="history-rollback"
                      disabled={busy || (busyId !== null && !busy)}
                      onClick={() => void rollback(entry)}
                    >
                      <IconRestore />
                      {busy ? "回滚中…" : confirming ? "确认回滚" : "回滚到此"}
                    </button>
                  ) : archived ? (
                    <span
                      className="wb-history__locked"
                      data-testid="history-rollback-locked"
                      title="该时间点已压缩归档，只能查看摘要或按元素追溯，不能回滚"
                    >
                      已归档 · 仅可追溯
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>

        {loading ? <p className="wb-caption">读取中…</p> : null}

        {nextBeforeSeq !== null && !loading ? (
          <button
            className="wb-btn wb-btn--ghost wb-btn--pill"
            type="button"
            data-testid="history-more"
            onClick={() => void load(nextBeforeSeq, true)}
          >
            加载更早的记录
          </button>
        ) : null}
      </aside>
    </>
  );
}
