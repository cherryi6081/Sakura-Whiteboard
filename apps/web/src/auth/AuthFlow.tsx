import { useEffect, useState } from "react";
import { AuthPage } from "./AuthPage";
import { ClaimDialog } from "./ClaimDialog";
import { migrateGuestLocalData } from "./claimLocalData";
import { fetchClaimPreview, type ClaimPreview } from "./authApi";
import { shouldOfferClaimAfterAuth } from "./claimGate";
import {
  clearClaimIntentFromBoard,
  markClaimIntentPrompted,
} from "./claimIntent";
import { clearPendingPublicSave, hasPendingPublicSave } from "./publicBoardSave";

/**
 * 登录/注册完整流程（M5，开发文档 §8.6.3）：
 * 表单 → 成功后**仅当来源是白板页**（`from=board`）才拉 `claim-preview`
 * → `count > 0` 时弹「全部转入 / 暂不」→ 关闭/完成后跳回 `next`（仅站内路径）或首页。
 *
 * 首页 / 列表页点「登录 / 注册」不带 `from`，登录后直接回跳，不弹认领弹窗。
 */
export function AuthFlow({
  mode,
  next,
  from,
}: {
  mode: "login" | "register";
  next: string | null;
  from: "board" | null;
}) {
  const [currentMode, setCurrentMode] = useState(mode);
  const [preview, setPreview] = useState<ClaimPreview | null>(null);
  const [done, setDone] = useState(false);

  const gotoNext = () => {
    window.location.href = next ?? "/";
  };

  useEffect(() => {
    if (!done) return;
    if (preview && preview.count > 0) return;
    gotoNext();
    // next/preview 变化时不应重复跳转，这里只关心一次完成事件
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, preview]);

  // 非白板来源的登录（首页 / 列表页 / 直接打开 /login）主动清掉上一次的残留意图，
  // 避免首页登录后 /boards 又冒出认领横幅。
  useEffect(() => {
    if (!shouldOfferClaimAfterAuth(from)) {
      clearClaimIntentFromBoard();
      clearPendingPublicSave();
    }
  }, [from]);

  const afterAuth = async () => {
    if (!shouldOfferClaimAfterAuth(from)) {
      gotoNext();
      return;
    }
    // 公共板「保存当前这块板」优先：本次登录不再弹历史认领弹窗，避免连弹两个；
    // 认领意图保留，之后进 /boards 仍会以横幅出现。
    if (hasPendingPublicSave()) {
      gotoNext();
      return;
    }
    const res = await fetchClaimPreview();
    if (res.ok && res.data.count > 0 && res.data.guestActive !== false) {
      // 标记已弹过：回跳到白板页时不再补弹；横幅仍可提示。
      markClaimIntentPrompted();
      setPreview(res.data);
      return;
    }
    clearClaimIntentFromBoard();
    gotoNext();
  };

  return (
    <>
      <AuthPage mode={currentMode} next={next} onDone={() => void afterAuth()} onModeChange={setCurrentMode} />
      {preview ? (
        <ClaimDialog
          preview={preview}
          onClose={() => {
            setPreview(null);
            setDone(true);
          }}
          onClaimed={(result) => {
            setPreview(null);
            clearClaimIntentFromBoard();
            if (result.transferred > 0) {
              // 先把本机缩略图/最近打开搬到账号下，再跳转，避免列表首帧没有图
              void migrateGuestLocalData(result.userId, result.boards.map((board) => board.id)).finally(() => {
                window.location.href = next ?? "/";
              });
              return;
            }
            setDone(true);
          }}
        />
      ) : null}
    </>
  );
}
