import { useCallback, useEffect, useRef, useState } from "react";
import { NOTIFICATION_KIND_LABEL, type NotificationKind } from "@whiteboard/shared";
import { IconBell } from "../ui/icons";
import {
  fetchNotificationPreferences,
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationPreference,
  type NotificationItem,
  type NotificationPreference,
} from "./notificationsApi";

/**
 * 顶栏通知中心（0025）。
 *
 * - 未读角标每 30s 轻量轮询一次，只打 `/unread-count`；
 * - 打开面板时才拉列表与偏好，避免每次进入白板都多两个请求；
 * - 点击通知先标已读再跳转 `targetUrl`（服务端下发，前端不拼业务路径）；
 * - 设置区按类型关闭站内 / 邮件通知，关闭后服务端不再落库 / 发信。
 */

const POLL_MS = 30_000;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "刚刚";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  return date.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" });
}

export function NotificationBell({ showLabel = true }: { showLabel?: boolean }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<NotificationPreference[] | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const refreshUnread = useCallback(async () => {
    const res = await fetchUnreadCount();
    if (res.ok) setUnread(res.data.unreadCount);
  }, []);

  useEffect(() => {
    void refreshUnread();
    const timer = window.setInterval(() => void refreshUnread(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [refreshUnread]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const load = useCallback(async (offset = 0) => {
    setLoading(true);
    setError(null);
    const [list, preferences] = await Promise.all([
      fetchNotifications({ limit: 30, offset }),
      fetchNotificationPreferences(),
    ]);
    setLoading(false);
    if (!list.ok) {
      setError("通知没能加载，请稍后重试。");
      return;
    }
    setItems((prev) => (offset === 0 ? list.data.items : [...prev, ...list.data.items]));
    setHasMore(list.data.hasMore);
    setUnread(list.data.unreadCount);
    if (preferences.ok) setPrefs(preferences.data.preferences);
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void load(0);
  };

  const openItem = async (item: NotificationItem) => {
    if (!item.readAt) {
      const res = await markNotificationRead(item.id);
      if (res.ok) {
        setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, readAt: new Date().toISOString() } : row)));
        setUnread((count) => Math.max(0, count - 1));
      }
    }
    window.location.assign(item.targetUrl);
  };

  const readAll = async () => {
    const res = await markAllNotificationsRead();
    if (!res.ok) return;
    setItems((prev) => prev.map((row) => ({ ...row, readAt: row.readAt ?? new Date().toISOString() })));
    setUnread(0);
  };

  const setPreference = async (kind: NotificationKind, patch: { inApp?: boolean; email?: boolean }) => {
    setPrefs((prev) =>
      prev ? prev.map((row) => (row.kind === kind ? { ...row, ...patch } : row)) : prev,
    );
    const res = await updateNotificationPreference({ kind, ...patch });
    if (!res.ok) {
      setError("偏好保存失败，请重试。");
      void load(0);
    }
  };

  return (
    <div className="wb-notif" ref={rootRef}>
      <button
        className="wb-user-chip wb-notif__trigger"
        type="button"
        data-testid="notifications-open"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread > 0 ? `通知，${unread} 条未读` : "通知"}
        title="通知"
        onClick={toggle}
      >
        <IconBell />
        {showLabel ? <span className="wb-board__share-text">通知</span> : null}
        {unread > 0 ? (
          <span className="wb-notif__badge wb-nums" data-testid="notifications-badge">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="wb-notif__panel" role="dialog" aria-label="通知中心" data-testid="notifications-panel">
          <div className="wb-notif__head">
            <div>
              <div className="wb-notif__title">通知</div>
              <div className="wb-caption">{unread > 0 ? `${unread} 条未读` : "全部已读"}</div>
            </div>
            <div className="wb-notif__head-actions">
              <button className="wb-btn wb-btn--ghost wb-btn--sm" type="button" onClick={() => void readAll()} disabled={unread === 0}>
                全部已读
              </button>
              <button
                className="wb-btn wb-btn--ghost wb-btn--sm"
                type="button"
                aria-pressed={prefsOpen}
                onClick={() => setPrefsOpen((value) => !value)}
              >
                设置
              </button>
            </div>
          </div>

          {prefsOpen ? (
            <div className="wb-notif__prefs" data-testid="notifications-prefs">
              <div className="wb-caption">站内与邮件可分别关闭；邮件同一类型 10 分钟内最多一封。</div>
              {(prefs ?? []).map((preference) => (
                <div className="wb-notif__pref-row" key={preference.kind}>
                  <span>{NOTIFICATION_KIND_LABEL[preference.kind]}</span>
                  <label>
                    <input
                      type="checkbox"
                      checked={preference.inApp}
                      onChange={(event) => void setPreference(preference.kind, { inApp: event.target.checked })}
                    />
                    站内
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={preference.email}
                      onChange={(event) => void setPreference(preference.kind, { email: event.target.checked })}
                    />
                    邮件
                  </label>
                </div>
              ))}
              {prefs === null ? <div className="wb-caption">读取中…</div> : null}
            </div>
          ) : null}

          {error ? (
            <div className="wb-inline-note wb-inline-note--warning" role="alert">
              {error}
            </div>
          ) : null}

          {loading && items.length === 0 ? <div className="wb-caption">读取中…</div> : null}
          {!loading && items.length === 0 && !error ? (
            <div className="wb-caption" data-testid="notifications-empty">
              还没有通知。
            </div>
          ) : null}

          <ul className="wb-notif__list">
            {items.map((item) => (
              <li
                key={item.id}
                className="wb-notif__item"
                data-testid="notification-item"
                data-unread={item.readAt ? "0" : "1"}
              >
                <button className="wb-notif__item-btn" type="button" onClick={() => void openItem(item)}>
                  <div className="wb-notif__item-top">
                    <span className="wb-notif__kind">{NOTIFICATION_KIND_LABEL[item.kind]}</span>
                    <span className="wb-notif__time">{formatTime(item.createdAt)}</span>
                    {!item.readAt ? <span className="wb-notif__dot" aria-label="未读" /> : null}
                  </div>
                  <div className="wb-notif__item-title">{item.title}</div>
                  {item.snippet ? <div className="wb-notif__snippet">{item.snippet}</div> : null}
                  <div className="wb-notif__source">
                    {item.boardTitle ? `白板 · ${item.boardTitle}` : item.spaceName ? `空间 · ${item.spaceName}` : "系统通知"}
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {hasMore ? (
            <button
              className="wb-btn wb-btn--ghost wb-btn--pill"
              type="button"
              onClick={() => void load(items.length)}
              disabled={loading}
            >
              {loading ? "加载中…" : "加载更多"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
