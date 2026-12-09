import { request, type ApiResult } from "../auth/authApi";
import type { NotificationKind } from "@whiteboard/shared";

/** 通知中心 REST 客户端（0025）。 */

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  boardId: string | null;
  boardTitle: string | null;
  spaceId: string | null;
  spaceName: string | null;
  actorName: string | null;
  title: string;
  body: string | null;
  snippet: string | null;
  targetUrl: string;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPreference = { kind: NotificationKind; inApp: boolean; email: boolean };

export function fetchNotifications(options: { limit?: number; offset?: number } = {}) {
  const params = new URLSearchParams();
  params.set("limit", String(options.limit ?? 30));
  params.set("offset", String(options.offset ?? 0));
  return request<{ items: NotificationItem[]; unreadCount: number; hasMore: boolean }>(
    `/api/notifications?${params.toString()}`,
  );
}

export function fetchUnreadCount(): Promise<ApiResult<{ unreadCount: number }>> {
  return request<{ unreadCount: number }>("/api/notifications/unread-count");
}

export function markNotificationRead(id: string): Promise<ApiResult<{ id: string; read: true }>> {
  return request<{ id: string; read: true }>(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: "POST",
  });
}

export function markAllNotificationsRead(): Promise<ApiResult<{ updated: number }>> {
  return request<{ updated: number }>("/api/notifications/read-all", { method: "POST" });
}

export function fetchNotificationPreferences(): Promise<ApiResult<{ preferences: NotificationPreference[] }>> {
  return request<{ preferences: NotificationPreference[] }>("/api/notifications/preferences");
}

export function updateNotificationPreference(input: {
  kind: NotificationKind;
  inApp?: boolean;
  email?: boolean;
}): Promise<ApiResult<{ preference: NotificationPreference }>> {
  return request<{ preference: NotificationPreference }>("/api/notifications/preferences", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}
