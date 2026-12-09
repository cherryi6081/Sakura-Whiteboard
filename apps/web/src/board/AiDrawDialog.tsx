import { useEffect, useState } from "react";
import type { AssetInfo } from "../canvas/assetApi";
import {
  fetchAiImageStatus,
  generateAiImage,
  type AiImageSize,
  type AiImageStatus,
} from "../canvas/aiImageApi";
import { DialogClose } from "../ui/DialogClose";
import { IconAlert } from "../ui/icons";

/**
 * AI 绘图面板：输入提示词 → 服务端调用免费智谱 CogView → 生成结果作为图片插入画布。
 *
 * 仅登录且可编辑时才会被打开（由 BoardPage 收口）；本组件只负责表单、状态与错误文案。
 */

const SIZE_OPTIONS: Array<{ value: AiImageSize; label: string }> = [
  { value: "1024x1024", label: "方形 1:1" },
  { value: "1344x768", label: "横版 7:4" },
  { value: "768x1344", label: "竖版 4:7" },
];

function errorMessageOf(code: string, fallback?: string): string {
  switch (code) {
    case "AI_NOT_CONFIGURED":
      return "服务端未配置 AI 绘图（缺少 ZHIPU_API_KEY），请联系管理员。";
    case "AI_AUTH_FAILED":
      return "AI 绘图凭证无效，请联系管理员检查智谱 API Key。";
    case "AI_RATE_LIMITED":
    case "RATE_LIMITED":
      return "生成太频繁或额度已用尽，请稍后再试。";
    case "AI_PROMPT_REJECTED":
      return "提示词被生图服务拒绝，请调整后重试。";
    case "AI_UPSTREAM":
      return "生图服务暂不可用，请稍后重试。";
    case "AI_BAD_RESPONSE":
      return "没有拿到可用图片，请重试。";
    case "UNAUTHENTICATED":
      return "登录后才能使用 AI 绘图。";
    case "FORBIDDEN":
      return "只读白板上不能使用 AI 绘图。";
    case "INVALID_INPUT":
      return "提示词不合法，请调整后重试。";
    default:
      return fallback ?? `生成失败（${code}）`;
  }
}

export function AiDrawDialog({
  boardId,
  onClose,
  onGenerated,
}: {
  boardId: string;
  onClose: () => void;
  /** 生成成功：父层负责取回字节并插入画布，通常顺便关闭面板。 */
  onGenerated: (asset: AssetInfo) => void;
}) {
  const [status, setStatus] = useState<AiImageStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState<AiImageSize>("1024x1024");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchAiImageStatus().then((res) => {
      if (!alive) return;
      if (res.ok) setStatus(res.data);
      else setStatusError("无法读取 AI 绘图配置，请稍后重试。");
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const promptMax = status?.promptMax ?? 800;
  const configured = status?.configured ?? true;
  const usable = status !== null && configured && statusError === null;
  const canSubmit = usable && !busy && prompt.trim().length >= 2;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const res = await generateAiImage(boardId, { prompt: prompt.trim(), size });
    if (!res.ok) {
      setBusy(false);
      setError(errorMessageOf(res.code, res.message));
      return;
    }
    onGenerated(res.data.asset);
  };

  return (
    <div
      className="wb-overlay"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="wb-dialog wb-ai-draw"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wb-ai-draw-title"
        data-testid="ai-draw-dialog"
      >
        <DialogClose onClose={onClose} disabled={busy} />

        <header>
          <p className="wb-space-settings__eyebrow">AI 绘图</p>
          <h2 className="wb-dialog__title" id="wb-ai-draw-title">
            用一句话生成图片
          </h2>
          <p className="wb-caption">提示词越具体越好；生成结果会作为图片插入画布中心。</p>
        </header>

        <div className="wb-field">
          <label className="wb-field__label" htmlFor="wb-ai-prompt">
            提示词
          </label>
          <textarea
            className="wb-textarea"
            id="wb-ai-prompt"
            data-testid="ai-prompt"
            rows={4}
            maxLength={promptMax}
            placeholder="例如：一只在窗边看书的橘猫，柔和晨光，水彩插画风格"
            value={prompt}
            disabled={busy}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <span className="wb-help">
            {prompt.length}/{promptMax}
          </span>
        </div>

        <div className="wb-field">
          <span className="wb-field__label">画面比例</span>
          <div className="wb-ai-draw__sizes" role="group" aria-label="画面比例">
            {SIZE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className="wb-ai-draw__size"
                aria-pressed={size === option.value}
                data-testid={`ai-size-${option.value}`}
                disabled={busy || !usable}
                onClick={() => setSize(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {statusError ? (
          <p className="wb-inline-note wb-inline-note--danger" role="alert">
            <IconAlert />
            <span className="wb-inline-note__text">{statusError}</span>
          </p>
        ) : null}

        {status && !status.configured ? (
          <p className="wb-inline-note wb-inline-note--warning" role="alert">
            <IconAlert />
            <span className="wb-inline-note__text">
              服务端还没有配置智谱 API Key（ZHIPU_API_KEY），AI 绘图暂不可用。
            </span>
          </p>
        ) : null}

        {error ? (
          <p className="wb-inline-note wb-inline-note--danger" role="alert">
            <IconAlert />
            <span className="wb-inline-note__text">{error}</span>
          </p>
        ) : null}

        <div className="wb-dialog__actions">
          <button type="button" className="wb-btn wb-btn--ghost wb-btn--pill" disabled={busy} onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="wb-btn wb-btn--primary wb-btn--pill"
            data-testid="ai-generate"
            disabled={!canSubmit}
            onClick={() => void submit()}
          >
            {busy ? "生成中…" : "生成并插入"}
          </button>
        </div>

        {busy ? <p className="wb-help">生成通常需要 5–20 秒，请稍候。</p> : null}
      </div>
    </div>
  );
}
