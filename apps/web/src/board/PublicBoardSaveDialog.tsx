import { useEffect, useState } from "react";
import { copyBoardToSpace, type CopyBoardResult } from "../board/copyBoardApi";
import { IconAlert } from "../ui/icons";
import { DialogClose } from "../ui/DialogClose";

/**
 * 公共临时板登录后的「保存这块公共板到我的账户」弹窗。
 *
 * 与「转入历史临时板」区分：
 * - 这里保存的是你眼前打开的公共板，确认后复制成一块**新 id** 的私有板；
 * - 公共板本身不变、不清空；
 * - 历史临时板是升级前留在本机游客 cookie 下的板，走另一个入口。
 */
const ERROR_TEXT: Record<string, string> = {
  UNAUTHENTICATED: "登录状态已失效，请重新登录后再保存。",
  CAPABILITY_REQUIRED: "当前无法复制这块公共白板。",
  NOT_FOUND: "公共白板已不可用。",
  STORAGE_UNAVAILABLE: "图片存储暂不可用，请稍后重试；本次没有创建新板。",
};

export function PublicBoardSaveDialog({
  boardId,
  onClose,
  onSaved,
}: {
  boardId: string;
  onClose: () => void;
  onSaved: (result: CopyBoardResult) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await copyBoardToSpace(boardId);
    setBusy(false);
    if (res.ok) {
      onSaved(res.data);
      return;
    }
    setError(ERROR_TEXT[res.code] ?? `保存失败（${res.code}），本次没有创建新板。`);
  };

  return (
    <div className="wb-overlay" data-testid="public-save-dialog" role="dialog" aria-modal="true" aria-labelledby="public-save-title">
      <div className="wb-dialog">
        <DialogClose onClose={onClose} disabled={busy} />
        <div className="wb-dialog__head">
          <div style={{ flex: 1 }}>
            <h2 className="wb-title" id="public-save-title">
              把这块公共白板保存到我的账户？
            </h2>
            <p className="wb-caption" style={{ marginTop: "var(--space-2)" }}>
              会以你的账号新建一块私有白板，内容是当前公共板的副本（含图片）；公共板本身不会改变，也不会被清空。
            </p>
          </div>
        </div>

        {error ? (
          <div className="wb-inline-note wb-inline-note--danger" role="alert">
            <IconAlert />
            <span className="wb-inline-note__text" data-testid="public-save-error">
              {error}
            </span>
          </div>
        ) : null}

        <div className="wb-dialog__actions">
          <span className="wb-banner__spacer" />
          <button
            data-testid="public-save-cancel"
            type="button"
            className="wb-btn wb-btn--secondary"
            onClick={onClose}
            disabled={busy}
          >
            暂不保存
          </button>
          <button
            data-testid="public-save-confirm"
            type="button"
            disabled={busy}
            onClick={() => void submit()}
            className="wb-btn wb-btn--primary"
          >
            {busy ? <span className="wb-spinner" aria-hidden /> : null}
            {busy ? "正在保存…" : "保存到我的账户"}
          </button>
        </div>
      </div>
    </div>
  );
}
