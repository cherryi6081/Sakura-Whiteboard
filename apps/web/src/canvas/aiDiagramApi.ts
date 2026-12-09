import type { AiDiagramKind, AiDiagramPlan, AiDiagramStatus } from "@whiteboard/shared";
import { request, type ApiResult } from "../auth/authApi";

/**
 * AI 可编辑图表 REST 客户端（服务端代理智谱 GLM）。
 *
 * 结果不是图片资产，而是带坐标的图表 plan；调用方用
 * `BoardCanvasHandle.insertAiDiagram` 转成原生元素插入画布。
 */

export function fetchAiDiagramStatus(): Promise<ApiResult<AiDiagramStatus>> {
  return request<AiDiagramStatus>("/api/ai-diagrams/status");
}

export function generateAiDiagram(
  boardId: string,
  input: { prompt: string; kind: AiDiagramKind },
): Promise<ApiResult<{ plan: AiDiagramPlan }>> {
  return request<{ plan: AiDiagramPlan }>(
    `/api/boards/${encodeURIComponent(boardId)}/ai-diagrams`,
    { method: "POST", body: JSON.stringify(input) },
  );
}
