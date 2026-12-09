import { useCallback, useEffect, useState } from "react";
import { request } from "../auth/authApi";
import { IconAlert, IconCheck, IconCopy, IconShare } from "../ui/icons";
import { DialogClose } from "../ui/DialogClose";
import { ListSelect } from "../ui/ListSelect";
import {
  decideEditRequest,
  fetchEditRequests,
  type EditRequestSummary,
} from "./accessRequestApi";

/**
 * 分享抽屉（视觉方案 §4.3）：只读 / 可编辑链接、有效期、创建、复制、吊销。
 * 接口为 M5-2 已实现的 `/api/boards/:id/share-links`；这里只做表现层，不改服务端权限逻辑。
 * 只读（viewer）进入时不给邀请入口，只允许复制当前页链接。
 * 抽屉内的有效期下拉与空间设置「加入后角色」共用 `ListSelect`，按钮统一 32 高胶囊口径。
 */

/** 有效期取值与请求体 `expiresInDays` 保持一致（"forever" → null） */
const EXPIRY_OPTIONS = [
  { value: "7", title: "7 天（默认）" },
  { value: "30", title: "30 天" },
  { value: "forever", title: "永久" },
] as const;

type ShareExpiry = (typeof EXPIRY_OPTIONS)[number]["value"];

type ShareCapability = "view" | "edit" | "copy" | "export" | "download" | "comment";

type ShareAudit = {
  denied24h: number;
  distinctIps24h: number;
  assetFetches24h: number;
  lastEventAt: string | null;
};

type ShareLink = {
  id: string;
  permission: "read" | "edit";
  capabilities: ShareCapability[];
  hasPassword: boolean;
  /** 所有者备注名；旧链接可能为 null */
  label: string | null;
  /** 由 token 哈希派生的 4 位短码，label 为空时用它兜底 */
  shortCode: string;
  expiresAt: string | null;
  revokedAt: string | null;
  useCount: number;
  createdAt: string;
  createdByType: string;
  active: boolean;
  lastUsedAt: string | null;
  lastUsedIp: string | null;
  lastUsedUserAgent: string | null;
  audit: ShareAudit | null;
  anomaly: boolean;
};

type CreateResult = {
  id: string;
  permission: "read" | "edit";
  capabilities: ShareCapability[];
  hasPassword: boolean;
  label: string | null;
  shortCode: string;
  token: string;
  url: string;
  expiresAt: string | null;
  createdAt: string;
};

export function ShareDrawer({
  boardId,
  readonly,
  role,
  onClose,
  onPendingCountChange,
}: {
  boardId: string;
  readonly: boolean;
  /** 当前协作角色；只有 owner 能看到并处理编辑申请 */
  role: string;
  onClose: () => void;
  /** 待处理申请数变化时通知外壳（顶栏分享按钮的角标） */
  onPendingCountChange?: (count: number) => void;
}) {
  const [permission, setPermission] = useState<"read" | "edit">("read");
  const [expiry, setExpiry] = useState<ShareExpiry>("7");
  /** 只读链接的能力位：默认全部关闭（view 恒有），避免“看一眼”变成“整板搬走”。 */
  const [allowComment, setAllowComment] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowExport, setAllowExport] = useState(false);
  const [allowDownload, setAllowDownload] = useState(false);
  const [password, setPassword] = useState("");
  /** 创建时的备注名：用于区分「给设计组」「发给客户 A」 */
  const [newLabel, setNewLabel] = useState("");
  const [links, setLinks] = useState<ShareLink[] | null>(null);
  const [created, setCreated] = useState<CreateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  /** 正在二次确认撤销的那一条（保存整行，确认框要展示备注/短码/权限/有效期/使用次数/最近访问） */
  const [pendingRevoke, setPendingRevoke] = useState<ShareLink | null>(null);
  const [revoking, setRevoking] = useState(false);
  /** 行内重命名 */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  /** 编辑权限申请：仅 owner 加载；pending 列表就是待处理队列 */
  const [requests, setRequests] = useState<EditRequestSummary[] | null>(null);
  const [deciding, setDeciding] = useState<string | null>(null);
  const isOwner = role === "owner" && !readonly;

  const load = useCallback(async () => {
    const res = await request<{ links: ShareLink[] }>(`/api/boards/${boardId}/share-links`);
    if (!res.ok) {
      setError("链接列表没取到，请重试。");
      setLinks([]);
      return;
    }
    setError(null);
    setLinks(res.data.links);
  }, [boardId]);

  const loadRequests = useCallback(async () => {
    if (!isOwner) return;
    const res = await fetchEditRequests(boardId);
    if (!res.ok) {
      setRequests([]);
      return;
    }
    setRequests(res.data.requests);
    onPendingCountChange?.(res.data.requests.length);
  }, [boardId, isOwner, onPendingCountChange]);

  useEffect(() => {
    if (readonly) return;
    void load();
    void loadRequests();
  }, [load, loadRequests, readonly]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const create = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const expiresInDays = expiry === "forever" ? null : Number(expiry);
    const capabilities =
      permission === "read"
        ? [
            "view",
            ...(allowComment ? ["comment"] : []),
            ...(allowCopy ? ["copy"] : []),
            ...(allowExport ? ["export"] : []),
            ...(allowDownload ? ["download"] : []),
          ]
        : undefined;
    const res = await request<CreateResult>(`/api/boards/${boardId}/share-links`, {
      method: "POST",
      body: JSON.stringify({
        permission,
        expiresInDays,
        ...(capabilities ? { capabilities } : {}),
        ...(password ? { password } : {}),
        ...(newLabel.trim() ? { label: newLabel.trim() } : {}),
      }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(
        res.status === 429
          ? "创建太频繁，稍后再试。"
          : res.code === "INVALID_INPUT"
            ? "分享密码至少 4 位。"
            : `没创建成功（${res.code}）。`,
      );
      return;
    }
    setCreated(res.data);
    setCopied(false);
    setPassword("");
    setNewLabel("");
    void load();
  };

  const revoke = async () => {
    if (!pendingRevoke || revoking) return;
    setRevoking(true);
    const linkId = pendingRevoke.id;
    const res = await request<null>(`/api/boards/${boardId}/share-links/${linkId}`, { method: "DELETE" });
    setRevoking(false);
    setPendingRevoke(null);
    if (!res.ok) {
      setError(`吊销失败（${res.code}）。`);
      return;
    }
    if (created?.id === linkId) setCreated(null);
    void load();
  };

  /** 行内重命名：只改 label，服务端不会因此断开在线会话 */
  const rename = async (linkId: string) => {
    const link = links?.find((item) => item.id === linkId);
    const next = editingLabel.trim();
    if (link && (link.label ?? "") === next) {
      setEditingId(null);
      return;
    }
    const res = await request<{ label: string | null }>(`/api/boards/${boardId}/share-links/${linkId}`, {
      method: "PATCH",
      body: JSON.stringify({ label: next || null }),
    });
    if (!res.ok) {
      setError(`改备注失败（${res.code}）。`);
      return;
    }
    setEditingId(null);
    void load();
  };

  /** 改权限：read ↔ edit 互换；服务端会同步清掉该 token 的权限缓存 */
  const changePermission = async (link: ShareLink) => {
    const permission = link.permission === "read" ? "edit" : "read";
    const res = await request<{ permission: string }>(`/api/boards/${boardId}/share-links/${link.id}`, {
      method: "PATCH",
      body: JSON.stringify({ permission }),
    });
    if (!res.ok) {
      setError(`改权限失败（${res.code}）。`);
      return;
    }
    void load();
  };

  /** 批准 / 拒绝编辑申请：批准后申请人立即获得 board_members(editor) */
  const decide = async (requestId: string, status: "approved" | "rejected") => {
    if (deciding) return;
    setDeciding(requestId);
    setError(null);
    const res = await decideEditRequest(boardId, requestId, status);
    setDeciding(null);
    if (!res.ok) {
      setError(
        res.code === "SPACE_ROLE_GOVERNS"
          ? "申请人是空间只读成员，请到空间设置里调整其角色。"
          : `处理失败（${res.code}）。`,
      );
      return;
    }
    await loadRequests();
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("浏览器不允许自动复制，请手动选中链接。");
    }
  };

  return (
    <>
      <div className="wb-scrim" onClick={onClose} />
      <aside className="wb-drawer" role="dialog" aria-modal="true" aria-label="分享这块白板">
        <div className="wb-drawer__head">
          <div>
            <h2 className="wb-title">分享这块白板</h2>
            <p className="wb-caption" style={{ marginTop: "var(--space-1)" }}>
              {readonly ? "你以只读身份进入，无法邀请他人。" : "拿到链接的人可以进入这块板。"}
            </p>
          </div>
          <DialogClose onClose={onClose} />
        </div>

        {readonly ? (
          <div className="wb-inline-note wb-inline-note--warning">
            <IconAlert />
            <span>只读身份只能查看与复制当前链接，不能创建新的邀请链接。</span>
          </div>
        ) : (
          <>
            <div className="wb-field">
              <span className="wb-field__label">权限</span>
              <div className="wb-segmented" role="group" aria-label="链接权限">
                <button
                  type="button"
                  className="wb-segmented__item"
                  aria-pressed={permission === "read"}
                  onClick={() => setPermission("read")}
                >
                  只读
                </button>
                <button
                  type="button"
                  className="wb-segmented__item"
                  aria-pressed={permission === "edit"}
                  onClick={() => setPermission("edit")}
                >
                  可编辑
                </button>
              </div>
            </div>

            {permission === "read" ? (
              <div className="wb-field">
                <span className="wb-field__label">只读链接的额外能力</span>
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={allowComment} onChange={(e) => setAllowComment(e.target.checked)} />
                  允许查看评论并回复（默认开启）
                </label>
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={allowCopy} onChange={(e) => setAllowCopy(e.target.checked)} />
                  允许复制为副本
                </label>
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={allowExport} onChange={(e) => setAllowExport(e.target.checked)} />
                  允许导出 PDF
                </label>
                <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <input type="checkbox" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} />
                  允许下载原图
                </label>
                <span className="wb-caption">评论默认开启；复制 / 导出 / 下载原图默认关闭，只能看画布，图片走短时预览地址。</span>
              </div>
            ) : null}

            <div className="wb-field">
              <span className="wb-field__label">备注名（可选）</span>
              <input
                className="wb-input"
                type="text"
                maxLength={60}
                value={newLabel}
                onChange={(event) => setNewLabel(event.target.value)}
                placeholder="例如：给设计组 / 发给客户 A"
                data-testid="share-label-create"
                style={{ height: 32, padding: "0 10px", borderRadius: 8, border: "1px solid var(--border-default)" }}
              />
              <span className="wb-caption">列表与撤销确认里会显示它；留空则用短码尾号识别。</span>
            </div>

            <div className="wb-field">
              <span className="wb-field__label">访问密码（可选）</span>
              <input
                className="wb-input"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="至少 4 位；留空则不需要密码"
                data-testid="share-password-create"
                style={{ height: 32, padding: "0 10px", borderRadius: 8, border: "1px solid var(--border-default)" }}
              />
            </div>

            <div className="wb-field">
              <span className="wb-field__label" id="wb-share-expiry-label">
                有效期
              </span>
              <ListSelect
                value={expiry}
                options={EXPIRY_OPTIONS}
                onChange={setExpiry}
                labelledBy="wb-share-expiry-label"
                testId="share-expiry-trigger"
                fullWidth
                compact
              />
            </div>

            <button
              className="wb-btn wb-btn--primary wb-btn--pill wb-btn--full"
              type="button"
              onClick={() => void create()}
              disabled={busy}
            >
              {busy ? <span className="wb-spinner" aria-hidden /> : <IconShare size={14} />}
              {busy ? "正在创建…" : "创建链接"}
            </button>

            <p className="wb-caption" style={{ color: "var(--text-secondary)" }}>
              链接可见者即可进入，请谨慎转发。
            </p>
          </>
        )}

        {error ? (
          <div className="wb-inline-note wb-inline-note--danger" role="alert">
            <IconAlert />
            <span>{error}</span>
            {!readonly ? (
              <>
                <span className="wb-banner__spacer" />
                <button className="wb-btn wb-btn--ghost wb-btn--pill wb-btn--danger-text" type="button" onClick={() => void load()}>
                  重试
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        {created ? (
          <div className="wb-field">
            <span className="wb-field__label">新链接（只显示这一次）</span>
            <span className="wb-caption" style={{ display: "block", marginBottom: "var(--space-1)" }}>
              {created.label ? `${created.label} · ` : ""}尾号 {created.shortCode} · 能力：
              {created.capabilities.join(" / ")}
              {created.hasPassword ? " · 需要访问密码" : ""}
            </span>
            <div className="wb-linkbox">
              <span className="wb-linkbox__value" data-testid="share-link-value">
                {window.location.origin + created.url}
              </span>
              <button
                className="wb-btn wb-btn--ghost wb-btn--pill"
                type="button"
                onClick={() => void copy(window.location.origin + created.url)}
              >
                <IconCopy />
                {copied ? "已复制" : "复制"}
              </button>
            </div>
          </div>
        ) : null}

        {isOwner ? (
          <div>
            <h3 className="wb-subtitle" style={{ fontSize: "var(--text-body)" }}>
              编辑申请
              {requests && requests.length > 0 ? (
                <span className="wb-badge wb-badge--role" style={{ marginLeft: "var(--space-2)" }}>
                  {requests.length} 待处理
                </span>
              ) : null}
            </h3>
            {requests === null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                <div className="wb-skeleton" style={{ height: 48 }} />
              </div>
            ) : requests.length === 0 ? (
              <p className="wb-caption" style={{ marginTop: "var(--space-2)" }}>
                暂无待处理的编辑申请。
              </p>
            ) : (
              <div style={{ marginTop: "var(--space-2)" }} data-testid="edit-request-list">
                {requests.map((item) => (
                  <div key={item.id} className="wb-share-row" data-testid="edit-request-row" data-request-id={item.id}>
                    {item.avatarUrl ? (
                      <img
                        src={item.avatarUrl}
                        alt=""
                        style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover" }}
                      />
                    ) : (
                      <span className="wb-badge wb-badge--neutral" aria-hidden>
                        {item.displayName.slice(0, 1)}
                      </span>
                    )}
                    <div className="wb-share-row__meta">
                      <span className="wb-share-row__time">{item.displayName}</span>
                      <span className="wb-caption" style={{ display: "block" }}>
                        {item.note ? item.note : "希望获得编辑权限"}
                      </span>
                    </div>
                    <button
                      className="wb-btn wb-btn--ghost wb-btn--pill"
                      type="button"
                      data-testid="edit-request-approve"
                      disabled={deciding === item.id}
                      onClick={() => void decide(item.id, "approved")}
                    >
                      <IconCheck />
                      批准
                    </button>
                    <button
                      className="wb-btn wb-btn--ghost wb-btn--pill wb-btn--danger-text"
                      type="button"
                      data-testid="edit-request-reject"
                      disabled={deciding === item.id}
                      onClick={() => void decide(item.id, "rejected")}
                    >
                      拒绝
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {!readonly ? (
          <div>
            <h3 className="wb-subtitle" style={{ fontSize: "var(--text-body)" }}>
              已有链接
            </h3>
            {links === null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                <div className="wb-skeleton" style={{ height: 48 }} />
                <div className="wb-skeleton" style={{ height: 48 }} />
                <div className="wb-skeleton" style={{ height: 48 }} />
              </div>
            ) : links.length === 0 ? (
              <p className="wb-caption" style={{ marginTop: "var(--space-2)" }}>
                还没有链接。
              </p>
            ) : (
              <div style={{ marginTop: "var(--space-2)" }}>
                {links.map((link) => (
                  <div
                    key={link.id}
                    className={`wb-share-row${link.revokedAt ? " wb-share-row--revoked" : ""}`}
                    data-testid="share-link-row"
                    data-link-id={link.id}
                    data-short-code={link.shortCode}
                  >
                    <span className={`wb-badge ${link.permission === "read" ? "wb-badge--neutral" : "wb-badge--role"}`}>
                      {link.permission === "read" ? "只读" : "可编辑"}
                    </span>
                    <div className="wb-share-row__meta">
                      {editingId === link.id ? (
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input
                            className="wb-input"
                            type="text"
                            maxLength={60}
                            autoFocus
                            value={editingLabel}
                            onChange={(event) => setEditingLabel(event.target.value)}
                            placeholder="备注名，例如：给设计组"
                            data-testid="share-label-edit-input"
                            style={{ height: 28, padding: "0 8px", borderRadius: 6, border: "1px solid var(--border-default)", minWidth: 0 }}
                          />
                          <button
                            className="wb-btn wb-btn--ghost wb-btn--pill"
                            type="button"
                            data-testid="share-label-save"
                            onClick={() => void rename(link.id)}
                          >
                            保存
                          </button>
                          <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={() => setEditingId(null)}>
                            取消
                          </button>
                        </div>
                      ) : (
                        <span className="wb-share-row__time" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {/* 旧链接没有备注名时用短码兜底，保证每条都能被指认 */}
                          <strong style={{ fontWeight: 600, overflowWrap: "anywhere" }} data-testid="share-link-label">
                            {link.label || "未命名"}
                          </strong>
                          <code
                            className="wb-mono wb-caption"
                            data-testid="share-link-shortcode"
                            style={{
                              padding: "0 4px",
                              borderRadius: 4,
                              background: "var(--surface-sunken, rgba(0,0,0,0.05))",
                              whiteSpace: "nowrap",
                            }}
                          >
                            尾号 {link.shortCode}
                          </code>
                        </span>
                      )}
                      <span className="wb-caption" style={{ display: "block" }}>
                        {link.revokedAt ? "已吊销" : link.expiresAt ? `${formatDay(link.expiresAt)} 到期` : "永久有效"}
                        {" · "}使用 {link.useCount} 次
                        {" · "}创建 {formatDay(link.createdAt)}（{link.createdByType === "user" ? "登录用户" : "游客"}）
                      </span>
                      <span className="wb-caption" style={{ display: "block" }}>
                        {link.capabilities.filter((cap) => cap !== "view").join(" / ") || "仅查看"}
                        {link.hasPassword ? " · 需密码" : ""}
                        {link.anomaly ? " · 异常来源" : ""}
                      </span>
                      <span className="wb-caption wb-mono" style={{ display: "block", opacity: 0.7 }} title={link.lastUsedUserAgent ?? ""}>
                        最近访问 {formatMoment(link.lastUsedAt)}
                        {link.lastUsedIp ? ` · ${link.lastUsedIp}` : ""}
                        {link.lastUsedUserAgent ? ` · ${shortUserAgent(link.lastUsedUserAgent)}` : ""}
                        {link.audit && link.audit.denied24h > 0 ? ` · 24h 拒绝 ${link.audit.denied24h} 次` : ""}
                      </span>
                    </div>
                    {link.revokedAt ? null : (
                      <>
                        <button
                          className="wb-btn wb-btn--ghost wb-btn--pill"
                          type="button"
                          data-testid="share-label-edit"
                          onClick={() => {
                            setEditingId(link.id);
                            setEditingLabel(link.label ?? "");
                          }}
                        >
                          备注
                        </button>
                        <button
                          className="wb-btn wb-btn--ghost wb-btn--pill"
                          type="button"
                          data-testid="share-link-permission-toggle"
                          onClick={() => void changePermission(link)}
                        >
                          改为{link.permission === "read" ? "可编辑" : "只读"}
                        </button>
                        <button
                          className="wb-btn wb-btn--ghost wb-btn--pill wb-btn--danger-text"
                          type="button"
                          data-testid="share-link-revoke"
                          onClick={() => setPendingRevoke(link)}
                        >
                          吊销
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </aside>

      {/*
        撤销二次确认：把这条链接的可辨识信息全部摊开，确认按钮文案直接点名，
        避免列表里只有「只读 / 12-03 到期」时点错。
      */}
      {pendingRevoke ? (
        <>
          <div
            className="wb-scrim"
            style={{ zIndex: 90 }}
            onClick={() => {
              if (!revoking) setPendingRevoke(null);
            }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="撤销分享链接确认"
            data-testid="share-revoke-dialog"
            style={{
              position: "fixed",
              zIndex: 91,
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(380px, calc(100vw - 32px))",
              padding: "var(--space-4, 20px)",
              borderRadius: 12,
              background: "var(--surface-raised, #fff)",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-3, 12px)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.24)",
            }}
          >
            <h3 className="wb-subtitle" style={{ margin: 0, fontSize: "var(--text-body)" }}>
              撤销这条分享链接？
            </h3>

            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "72px 1fr", rowGap: 6, columnGap: 10, fontSize: 13 }}>
              <dt style={{ color: "var(--text-secondary)" }}>备注名</dt>
              <dd style={{ margin: 0, fontWeight: 600, overflowWrap: "anywhere" }} data-testid="share-revoke-label">
                {pendingRevoke.label || "未命名"}
              </dd>
              <dt style={{ color: "var(--text-secondary)" }}>短码</dt>
              <dd style={{ margin: 0 }} className="wb-mono" data-testid="share-revoke-shortcode">
                尾号 {pendingRevoke.shortCode}
              </dd>
              <dt style={{ color: "var(--text-secondary)" }}>权限</dt>
              <dd style={{ margin: 0 }}>
                {pendingRevoke.permission === "read" ? "只读" : "可编辑"}
                {pendingRevoke.capabilities.filter((cap) => cap !== "view").length > 0
                  ? ` · ${pendingRevoke.capabilities.filter((cap) => cap !== "view").join(" / ")}`
                  : ""}
              </dd>
              <dt style={{ color: "var(--text-secondary)" }}>有效期</dt>
              <dd style={{ margin: 0 }}>
                {pendingRevoke.expiresAt ? `${formatDay(pendingRevoke.expiresAt)} 到期` : "永久有效"}
              </dd>
              <dt style={{ color: "var(--text-secondary)" }}>已使用</dt>
              <dd style={{ margin: 0 }}>{pendingRevoke.useCount} 次</dd>
              <dt style={{ color: "var(--text-secondary)" }}>最近访问</dt>
              <dd style={{ margin: 0, overflowWrap: "anywhere" }}>
                {formatMoment(pendingRevoke.lastUsedAt)}
                {pendingRevoke.lastUsedIp ? ` · ${pendingRevoke.lastUsedIp}` : ""}
                {pendingRevoke.lastUsedUserAgent ? ` · ${shortUserAgent(pendingRevoke.lastUsedUserAgent)}` : ""}
              </dd>
            </dl>

            <p className="wb-caption" style={{ margin: 0 }}>
              撤销后，这条链接与当前在线的访客会立即失效，且不可恢复；其它链接不受影响。
            </p>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button
                className="wb-btn wb-btn--ghost wb-btn--pill"
                type="button"
                data-testid="share-revoke-cancel"
                disabled={revoking}
                onClick={() => setPendingRevoke(null)}
              >
                取消
              </button>
              <button
                className="wb-btn wb-btn--primary wb-btn--pill wb-btn--danger"
                type="button"
                data-testid="share-revoke-confirm"
                disabled={revoking}
                onClick={() => void revoke()}
              >
                {revoking
                  ? "正在撤销…"
                  : `确认撤销「${pendingRevoke.label || "未命名"} · 尾号 ${pendingRevoke.shortCode}」`}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

function formatMoment(iso: string | null): string {
  if (!iso) return "还没有人访问";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "还没有人访问";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** UA 只用于人眼识别来源，不追求完整；完整值仍在 title 里。 */
function shortUserAgent(ua: string): string {
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Chrome\//.test(ua)
      ? "Chrome"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Safari\//.test(ua)
          ? "Safari"
          : /curl\//i.test(ua)
            ? "curl"
            : "其它";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} / ${os}` : browser;
}

function formatDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
