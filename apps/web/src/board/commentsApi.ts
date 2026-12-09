import { request, type ApiResult } from "../auth/authApi";

/** 评论 / 批注 REST 客户端（0025）。 */

export type CommentAnchorInput =
  | {
      type: "element";
      elementId: string;
      x: number;
      y: number;
      offsetX?: number;
      offsetY?: number;
    }
  | { type: "point"; x: number; y: number };

export type BoardComment = {
  id: string;
  boardId: string;
  parentId: string | null;
  rootId: string;
  anchorType: "element" | "point";
  elementId: string | null;
  anchorX: number;
  anchorY: number;
  offsetX: number | null;
  offsetY: number | null;
  body: string;
  authorUserId: string | null;
  authorGuestId: string | null;
  authorName: string;
  mentions: string[];
  anchorInvalidatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export function fetchComments(
  boardId: string,
): Promise<ApiResult<{ boardId: string; comments: BoardComment[] }>> {
  return request<{ boardId: string; comments: BoardComment[] }>(
    `/api/boards/${encodeURIComponent(boardId)}/comments`,
  );
}

export function postComment(
  boardId: string,
  input: { body: string; parentId?: string | null; anchor?: CommentAnchorInput },
) {
  return request<{ comment: BoardComment }>(`/api/boards/${encodeURIComponent(boardId)}/comments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
