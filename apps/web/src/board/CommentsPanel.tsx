import { useMemo, useState } from "react";
import { DialogClose } from "../ui/DialogClose";
import { postComment, type BoardComment, type CommentAnchorInput } from "./commentsApi";

/**
 * 画布评论抽屉（0025）。
 *
 * - 列表按根评论聚合回复，形成一条串；
 * - 元素锚点被删时保留评论并显示「锚点已失效」，仍可定位到最后位置；
 * - 只读成员 / 只读分享访客只要具备 `comment` 能力位就能回复（由服务端判定，
 *   面板只按 `canComment` 决定是否展示输入框）。
 */

function shortId(id: string): string {
  return id.length <= 8 ? id : id.slice(-6);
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

function anchorLabel(comment: BoardComment): string {
  if (comment.anchorType === "element" && comment.elementId) {
    return `元素 #${shortId(comment.elementId)}`;
  }
  return `画布 (${Math.round(comment.anchorX)}, ${Math.round(comment.anchorY)})`;
}

type Thread = { root: BoardComment; replies: BoardComment[] };

export function CommentsPanel({
  boardId,
  comments,
  loading,
  error,
  canComment,
  activeId,
  draftAnchor,
  pickMode,
  onStartPick,
  onCancelPick,
  onClearDraft,
  onLocate,
  onPosted,
  onRefresh,
  onClose,
}: {
  boardId: string;
  comments: BoardComment[];
  loading: boolean;
  error: string | null;
  canComment: boolean;
  activeId: string | null;
  draftAnchor: CommentAnchorInput | null;
  pickMode: boolean;
  onStartPick: () => void;
  onCancelPick: () => void;
  onClearDraft: () => void;
  onLocate: (comment: BoardComment) => void;
  onPosted: (comment: BoardComment) => void;
  onRefresh: () => void;
  onClose: () => void;
}) {
  const [body, setBody] = useState("");
  const [replyTarget, setReplyTarget] = useState<BoardComment | null>(null);
  const [busy, setBusy] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  const threads = useMemo<Thread[]>(() => {
    const roots = comments.filter((comment) => !comment.parentId);
    return roots.map((root) => ({
      root,
      replies: comments.filter((comment) => comment.parentId && comment.rootId === root.id),
    }));
  }, [comments]);

  const submit = async () => {
    const text = body.trim();
    if (!text || busy || !canComment) return;
    if (!replyTarget && !draftAnchor) return;
    setBusy(true);
    setPostError(null);
    const res = replyTarget
      ? await postComment(boardId, { body: text, parentId: replyTarget.id })
      : await postComment(boardId, { body: text, anchor: draftAnchor ?? undefined });
    setBusy(false);
    if (!res.ok) {
      setPostError(
        res.code === "CAPABILITY_REQUIRED"
          ? "当前分享链接没有评论权限。"
          : res.code === "RATE_LIMITED"
            ? "操作太频繁，稍后再试。"
            : "发送失败，请重试。",
      );
      return;
    }
    setBody("");
    setReplyTarget(null);
    onPosted(res.data.comment);
  };

  return (
    <>
      {/* 点选锚点时收起遮罩，否则遮罩会挡住画布上的点击 */}
      {pickMode ? null : <div className="wb-scrim" onClick={onClose} />}
      <aside className="wb-drawer wb-comments" role="dialog" aria-modal="true" aria-label="评论">
        <div className="wb-drawer__head">
          <div>
            <h2 className="wb-title">评论</h2>
            <p className="wb-caption" style={{ marginTop: "var(--space-1)" }}>
              {canComment
                ? "评论会跟随锚点元素移动；元素被删除后评论保留并标记失效。"
                : "当前身份可以查看评论，但没有评论权限。"}
            </p>
          </div>
          <DialogClose testId="comments-close" onClose={onClose} />
        </div>

        <div className="wb-comments__actions">
          <button
            className={`wb-btn wb-btn--pill ${pickMode ? "wb-btn--primary" : "wb-btn--ghost"}`}
            type="button"
            data-testid="comment-pick"
            disabled={!canComment}
            onClick={() => (pickMode ? onCancelPick() : onStartPick())}
          >
            {pickMode ? "取消点选" : "在画布上点选位置"}
          </button>
          <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={onRefresh} disabled={loading}>
            {loading ? "刷新中…" : "刷新"}
          </button>
        </div>

        {error ? (
          <div className="wb-inline-note wb-inline-note--warning" role="alert">
            {error}
          </div>
        ) : null}

        {threads.length === 0 && !loading ? (
          <p className="wb-caption" data-testid="comments-empty">
            还没有评论。点选画布上的元素或空白位置开始第一条。
          </p>
        ) : null}

        <ol className="wb-comments__list" data-testid="comments-list">
          {threads.map(({ root, replies }) => {
            const invalidated = Boolean(root.anchorInvalidatedAt);
            return (
              <li
                key={root.id}
                className="wb-comments__thread"
                data-testid="comment-thread"
                data-invalidated={invalidated ? "1" : "0"}
                data-active={root.id === activeId ? "1" : "0"}
              >
                <div className="wb-comments__meta">
                  <span className="wb-comments__author">{root.authorName}</span>
                  <span className="wb-comments__time">{formatTime(root.createdAt)}</span>
                  <span className={`wb-comments__anchor ${invalidated ? "wb-comments__anchor--invalid" : ""}`}>
                    {anchorLabel(root)}
                    {invalidated ? " · 已失效" : ""}
                  </span>
                  <button
                    className="wb-btn wb-btn--ghost wb-btn--sm"
                    type="button"
                    data-testid="comment-locate"
                    onClick={() => onLocate(root)}
                  >
                    定位
                  </button>
                </div>
                <div className="wb-comments__body">{root.body}</div>

                {replies.length > 0 ? (
                  <ol className="wb-comments__replies">
                    {replies.map((reply) => (
                      <li key={reply.id} className="wb-comments__reply" data-testid="comment-reply">
                        <div className="wb-comments__meta">
                          <span className="wb-comments__author">{reply.authorName}</span>
                          <span className="wb-comments__time">{formatTime(reply.createdAt)}</span>
                        </div>
                        <div className="wb-comments__body">{reply.body}</div>
                      </li>
                    ))}
                  </ol>
                ) : null}

                {canComment ? (
                  <button
                    className="wb-btn wb-btn--ghost wb-btn--sm"
                    type="button"
                    data-testid="comment-reply-open"
                    onClick={() => {
                      setReplyTarget(root);
                      setPostError(null);
                    }}
                  >
                    回复
                  </button>
                ) : null}
              </li>
            );
          })}
        </ol>

        {canComment ? (
          <div className="wb-comments__composer" data-testid="comment-composer">
            <div className="wb-comments__composer-head">
              <span className="wb-caption">
                {replyTarget
                  ? `回复 ${replyTarget.authorName}`
                  : draftAnchor
                    ? draftAnchor.type === "element"
                      ? `新评论 · 元素 #${shortId(draftAnchor.elementId)}`
                      : `新评论 · 画布 (${Math.round(draftAnchor.x)}, ${Math.round(draftAnchor.y)})`
                    : "点选画布位置，或点击某条评论的「回复」"}
              </span>
              {replyTarget ? (
                <button className="wb-btn wb-btn--ghost wb-btn--sm" type="button" onClick={() => setReplyTarget(null)}>
                  取消回复
                </button>
              ) : null}
              {draftAnchor && !replyTarget ? (
                <button className="wb-btn wb-btn--ghost wb-btn--sm" type="button" onClick={onClearDraft}>
                  清除锚点
                </button>
              ) : null}
            </div>
            <textarea
              className="wb-comments__textarea"
              rows={3}
              maxLength={2000}
              value={body}
              placeholder="写下你的评论，@昵称 可以提醒对方"
              data-testid="comment-input"
              onChange={(event) => setBody(event.target.value)}
              disabled={!replyTarget && !draftAnchor}
            />
            {postError ? <div className="wb-inline-note wb-inline-note--warning">{postError}</div> : null}
            <button
              className="wb-btn wb-btn--primary wb-btn--pill"
              type="button"
              data-testid="comment-submit"
              disabled={busy || !body.trim() || (!replyTarget && !draftAnchor)}
              onClick={() => void submit()}
            >
              {busy ? "发送中…" : replyTarget ? "回复" : "发表评论"}
            </button>
          </div>
        ) : (
          <p className="wb-caption">只读身份也可以查看评论；需要回复请联系所有者开放评论权限。</p>
        )}
      </aside>
    </>
  );
}
