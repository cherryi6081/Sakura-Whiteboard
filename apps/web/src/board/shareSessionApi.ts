import { request, type ApiResult } from "../auth/authApi";

/**
 * 分享授权会话（M5-3）。
 *
 * 链接里的 token 只用来调用一次 `POST /api/share-sessions`，换回一个 HttpOnly 的
 * `wb_share` cookie；之后的数据请求（快照 / op / 图片 / WS）都靠 cookie，不再带 token。
 * 刷新页面后用 `GET /current` 恢复能力位。
 */

export type ShareCapability = "view" | "edit" | "copy" | "export" | "download" | "comment";

export type ShareSessionInfo = {
  boardId: string;
  permission: "read" | "edit";
  capabilities: ShareCapability[];
  expiresAt?: string;
};

export function exchangeShareSession(input: {
  boardId: string;
  token: string;
  password?: string;
}): Promise<ApiResult<ShareSessionInfo>> {
  return request<ShareSessionInfo>("/api/share-sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchShareSession(
  boardId: string,
): Promise<ApiResult<{ active: boolean } & Partial<ShareSessionInfo>>> {
  return request<{ active: boolean } & Partial<ShareSessionInfo>>(
    `/api/share-sessions/current?boardId=${encodeURIComponent(boardId)}`,
  );
}
