import { useEffect, useState } from "react";
import {
  AI_DIAGRAM_KINDS,
  AI_DIAGRAM_KIND_LABEL,
  AI_DIAGRAM_PROMPT_MAX,
  aiDiagramPlanSchema,
  type AiDiagramKind,
  type AiDiagramPlan,
  type AiDiagramStatus,
} from "@whiteboard/shared";
import { fetchAiDiagramStatus, generateAiDiagram } from "../canvas/aiDiagramApi";
import { DialogClose } from "../ui/DialogClose";
import { IconAlert } from "../ui/icons";

/**
 * AI 可编辑图表面板：输入一句话 → 服务端生成「节点 + 连线」→ 插入原生元素。
 *
 * 与位图生成（AiDrawDialog）刻意分开：这里是可选中、可改字、可移动的图表，
 * 不是图片。仅登录且可编辑时才会被打开（由 BoardPage 收口）。
 */

const KIND_HINT: Record<AiDiagramKind, string> = {
  flowchart: "例如：用户注册流程，含手机号校验、验证码校验和注册成功/失败分支",
  mindmap: "例如：以「产品发布」为中心，展开市场、研发、运营、客服四个主题",
  swimlane: "例如：电商退款流程，分用户、客服、仓库三条泳道",
};

function errorMessageOf(code: string, fallback?: string): string {
  switch (code) {
    case "AI_NOT_CONFIGURED":
      return "服务端未配置 AI 图表（缺少 ZHIPU_API_KEY），请联系管理员。";
    case "AI_AUTH_FAILED":
      return "AI 图表凭证无效，请联系管理员检查智谱 API Key。";
    case "AI_RATE_LIMITED":
    case "RATE_LIMITED":
      return "生成太频繁或额度已用尽，请稍后再试。";
    case "AI_PROMPT_REJECTED":
      return "提示词被图表服务拒绝，请调整后重试。";
    case "AI_UPSTREAM":
      return "图表服务暂不可用，请稍后重试。";
    case "AI_BAD_RESPONSE":
      return "没有拿到可用的图表内容，请重试。";
    case "AI_DIAGRAM_INVALID":
      return "模型返回的图表结构不完整或不合规，请换个说法重试。";
    case "UNAUTHENTICATED":
      return "登录后才能使用 AI 图表。";
    case "FORBIDDEN":
      return "只读白板上不能使用 AI 图表。";
    case "INVALID_INPUT":
      return "提示词不合法，请调整后重试。";
    default:
      return fallback ?? `生成失败（${code}），请重试`;
  }
}

export function AiDiagramDialog({
  boardId,
  onClose,
  onGenerated,
}: {
  boardId: string;
  onClose: () => void;
  /** 生成成功：父层负责把 plan 插入画布，通常顺便关闭面板。 */
  onGenerated: (plan: AiDiagramPlan) => void;
}) {
  const [status, setStatus] = useState<AiDiagramStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [kind, setKind] = useState<AiDiagramKind>("flowchart");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void fetchAiDiagramStatus().then((res) => {
      if (!alive) return;
      if (res.ok) setStatus(res.data);
      else setStatusError("无法读取 AI 图表配置，请稍后重试。");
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

  const promptMax = status?.promptMax ?? AI_DIAGRAM_PROMPT_MAX;
  const configured = status?.configured ?? true;
  const usable = status !== null && configured && statusError === null;
  const canSubmit = usable && !busy && prompt.trim().length >= 2;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const res = await generateAiDiagram(boardId, { prompt: prompt.trim(), kind });
    if (!res.ok) {
      setBusy(false);
      setError(errorMessageOf(res.code, res.message));
      return;
    }
    // 插入前再做一次契约校验：服务端异常或中间层改写都不会把半成品画到画布上
    const parsed = aiDiagramPlanSchema.safeParse(res.data.plan);
    if (!parsed.success) {
      setBusy(false);
      setError("图表数据不完整，请重试。");
      return;
    }
    onGenerated(parsed.data as AiDiagramPlan);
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
        aria-labelledby="wb-ai-diagram-title"
        data-testid="ai-diagram-dialog"
      >
        <DialogClose onClose={onClose} disabled={busy} />

        <header>
          <p className="wb-space-settings__eyebrow">AI 图表</p>
          <h2 className="wb-dialog__title" id="wb-ai-diagram-title">
            用一句话生成可编辑图表
          </h2>
          <p className="wb-caption">
            生成的是原生元素：可选中、改文字、移动和重新连线。想生成一张图片请用「AI 绘图」。
          </p>
        </header>

        <div className="wb-field">
          <span className="wb-field__label">图表类型</span>
          <div className="wb-ai-draw__sizes" role="group" aria-label="图表类型">
            {AI_DIAGRAM_KINDS.map((option) => (
              <button
                key={option}
                type="button"
                className="wb-ai-draw__size"
                aria-pressed={kind === option}
                data-testid={`ai-diagram-kind-${option}`}
                disabled={busy || !usable}
                onClick={() => setKind(option)}
              >
                {AI_DIAGRAM_KIND_LABEL[option]}
              </button>
            ))}
          </div>
        </div>

        <div className="wb-field">
          <label className="wb-field__label" htmlFor="wb-ai-diagram-prompt">
            描述
          </label>
          <textarea
            className="wb-textarea"
            id="wb-ai-diagram-prompt"
            data-testid="ai-diagram-prompt"
            rows={4}
            maxLength={promptMax}
            placeholder={KIND_HINT[kind]}
            value={prompt}
            disabled={busy}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <span className="wb-help">
            {prompt.length}/{promptMax}
          </span>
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
              服务端还没有配置智谱 API Key（ZHIPU_API_KEY），AI 图表暂不可用。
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
            data-testid="ai-diagram-generate"
            disabled={!canSubmit}
            onClick={() => void submit()}
          >
            {busy ? "生成中…" : error ? "重试生成" : "生成可编辑图表"}
          </button>
        </div>

        {busy ? <p className="wb-help">生成通常需要 5–20 秒，请稍候。</p> : null}
      </div>
    </div>
  );
}
