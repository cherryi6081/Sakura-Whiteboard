/**
 * 画板缺字提示。
 *
 * 当画布文本引用了「当前账号未添加」的素材册字体时，浮出一条提示：
 * - 「一键补齐」：只安装本板实际用到的字体，装完立即在画板生效；
 * - 「去素材册」：保留原有手动挑选入口。
 *
 * 顶到账号 20 款上限时不静默失败：提示里明确列出哪几款已装、哪几款因上限未装，
 * 并给出当前占用（used/limit）。
 *
 * 刻意不自动注册场景里的字体：否则协作者永远看不到缺字提示。
 */
import type { CSSProperties } from "react";

export type MissingFont = { id: number; name: string };

export type FontFillNotice = {
  kind: "success" | "partial" | "error";
  /** 本次真正装上的字体展示名 */
  installedNames: string[];
  /** 因账号上限未安装的字体展示名 */
  blockedNames: string[];
  /** 画板用到、但素材册里没有（无法自动补齐）的字体展示名 */
  unknownNames: string[];
  limit: number;
  /** 安装后账号当前占用的字体总数 */
  used: number;
  /** error 时的具体原因 */
  message?: string;
};

type Props = {
  fonts: readonly MissingFont[];
  busy: boolean;
  notice: FontFillNotice | null;
  onFill: () => void;
  onOpenFonts: () => void;
  onDismiss: () => void;
};

const barStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  bottom: 18,
  transform: "translateX(-50%)",
  zIndex: 6,
  display: "flex",
  alignItems: "center",
  gap: 10,
  maxWidth: "min(820px, calc(100% - 32px))",
  padding: "9px 12px",
  borderRadius: 10,
  border: "1px solid var(--line-soft, #e5e0d8)",
  background: "var(--surface-raised, #fff)",
  boxShadow: "0 8px 24px rgba(20, 16, 24, 0.16)",
  color: "var(--ink-strong, #1f2328)",
  fontSize: 12.5,
  lineHeight: 1.5,
};

const badgeStyle: CSSProperties = {
  flex: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 22,
  height: 22,
  borderRadius: 6,
  background: "var(--accent-soft, #f4e6ec)",
  color: "var(--accent, #a85c7c)",
  fontSize: 11,
  fontWeight: 600,
};

const actionStyle: CSSProperties = {
  flex: "none",
  border: "1px solid var(--accent, #a85c7c)",
  borderRadius: 7,
  background: "transparent",
  color: "var(--accent, #a85c7c)",
  fontSize: 12,
  padding: "3px 9px",
  cursor: "pointer",
};

const primaryStyle: CSSProperties = {
  ...actionStyle,
  background: "var(--accent, #a85c7c)",
  color: "#fff",
};

const closeStyle: CSSProperties = {
  flex: "none",
  border: "none",
  background: "transparent",
  color: "var(--ink-faint, #8b8480)",
  fontSize: 16,
  lineHeight: 1,
  padding: "0 2px",
  cursor: "pointer",
};

function formatNames(names: readonly string[]): string {
  if (names.length <= 3) return names.join("、");
  return `${names.slice(0, 3).join("、")} 等 ${names.length} 款`;
}

function noticeText(notice: FontFillNotice): string {
  const tail: string[] = [];
  if (notice.unknownNames.length > 0) {
    tail.push(`另有 ${formatNames(notice.unknownNames)} 不在素材册中，只能按默认字形显示。`);
  }

  if (notice.kind === "error") {
    return notice.message || "一键补齐失败，请稍后再试。";
  }

  if (notice.kind === "partial") {
    const installed = notice.installedNames.length
      ? `已补齐 ${notice.installedNames.length} 款：${formatNames(notice.installedNames)}；`
      : "";
    const blocked = `因账号已达 ${notice.limit} 款上限，${formatNames(notice.blockedNames)}未安装。`;
    return `${installed}${blocked}当前占用 ${notice.used}/${notice.limit}，请先到素材册移除部分字体再补齐。${tail.join("")}`;
  }

  const installed = notice.installedNames.length
    ? `已补齐 ${notice.installedNames.length} 款字体：${formatNames(notice.installedNames)}。`
    : "字体已在账号中，已重新加载到画板。";
  return `${installed}当前占用 ${notice.used}/${notice.limit}。${tail.join("")}`;
}

export function MissingFontsBanner({ fonts, busy, notice, onFill, onOpenFonts, onDismiss }: Props) {
  if (!notice && fonts.length === 0) return null;

  if (notice) {
    return (
      <div style={barStyle} role="status" aria-live="polite">
        <span style={badgeStyle}>{notice.kind === "error" ? "!" : "字"}</span>
        <span>{noticeText(notice)}</span>
        {notice.kind === "partial" ? (
          <button type="button" style={actionStyle} disabled={busy} onClick={onFill}>
            {busy ? "补齐中…" : "再次补齐"}
          </button>
        ) : null}
        {notice.kind === "error" || notice.kind === "partial" ? (
          <button type="button" style={actionStyle} onClick={onOpenFonts}>
            去素材册
          </button>
        ) : null}
        <button type="button" style={closeStyle} aria-label="关闭提示" onClick={onDismiss}>
          ×
        </button>
      </div>
    );
  }

  const label = formatNames(fonts.map((font) => font.name));

  return (
    <div style={barStyle} role="status" aria-live="polite">
      <span style={badgeStyle}>字</span>
      <span>
        当前画板使用了 <b>{fonts.length}</b> 款你账号未添加的字体：<b>{label}</b>。
        已按画板携带的字体显示；添加到账号后可在其它白板复用。
      </span>
      <button type="button" style={primaryStyle} disabled={busy} onClick={onFill}>
        {busy ? "补齐中…" : "一键补齐"}
      </button>
      <button type="button" style={actionStyle} onClick={onOpenFonts}>
        去素材册
      </button>
      <button type="button" style={closeStyle} aria-label="关闭提示" onClick={onDismiss}>
        ×
      </button>
    </div>
  );
}
