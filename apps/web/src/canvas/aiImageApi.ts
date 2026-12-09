import type { AssetInfo } from "../canvas/assetApi";
import { request, type ApiResult } from "../auth/authApi";

/**
 * AI 绘图 REST 客户端（服务端代理智谱 CogView）。
 *
 * 生成结果先由服务端下载并落成白板资产，前端只拿 `asset`，
 * 再用现有 `fetchAssetAsDataUrl` 取字节插入画布。
 */

export const AI_IMAGE_SIZES = ["1024x1024", "1344x768", "768x1344"] as const;
export type AiImageSize = (typeof AI_IMAGE_SIZES)[number];

export type AiImageStatus = {
  configured: boolean;
  model: string;
  sizes: AiImageSize[];
  promptMax: number;
};

export function fetchAiImageStatus(): Promise<ApiResult<AiImageStatus>> {
  return request<AiImageStatus>("/api/ai-images/status");
}

export function generateAiImage(
  boardId: string,
  input: { prompt: string; size: AiImageSize },
): Promise<ApiResult<{ asset: AssetInfo; deduped: boolean }>> {
  return request<{ asset: AssetInfo; deduped: boolean }>(
    `/api/boards/${encodeURIComponent(boardId)}/ai-images`,
    { method: "POST", body: JSON.stringify(input) },
  );
}
