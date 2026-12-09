import type { NotificationKind } from '@whiteboard/shared';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { sendNotificationEmail } from './notificationEmail.js';

/**
 * 站内通知中心（0025）。
 *
 * 设计口径：
 * - 通知只发给**登录用户**；游客没有收件箱，前端顶栏也不显示铃铛。
 * - 站内与邮件是两条独立通道：站内按 `notification_preferences.in_app` 落库，
 *   邮件按 `notification_preferences.email` 且经过节流（见 notificationEmail.ts）。
 * - 所有通知都必须带一个可直接跳转的 `targetUrl`（相对地址），
 *   前端不自行拼接业务路径，避免规则散落。
 */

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

export type CreateNotificationInput = {
  userId: string;
  kind: NotificationKind;
  title: string;
  targetUrl: string;
  body?: string | null;
  snippet?: string | null;
  actorName?: string | null;
  boardId?: string | null;
  spaceId?: string | null;
  payload?: Record<string, unknown>;
  /** 邮件标题 / 正文；缺省用站内标题 / 正文 */
  emailSubject?: string;
  emailText?: string;
};

type ContextRows = {
  boardTitle: string | null;
  spaceId: string | null;
  spaceName: string | null;
};

/** 一次取齐来源板 / 空间名称；板被删或空间被解散时返回空上下文。 */
async function loadContext(boardId?: string | null, spaceId?: string | null): Promise<ContextRows> {
  let resolvedSpaceId = spaceId ?? null;
  let boardTitle: string | null = null;

  if (boardId) {
    const { rows } = await pool.query<{ title: string; space_id: string | null }>(
      'select title, space_id from boards where id = $1',
      [boardId],
    );
    boardTitle = rows[0]?.title ?? null;
    resolvedSpaceId = resolvedSpaceId ?? rows[0]?.space_id ?? null;
  }

  let spaceName: string | null = null;
  if (resolvedSpaceId) {
    const { rows } = await pool.query<{ name: string }>(
      'select name from spaces where id = $1 and deleted_at is null',
      [resolvedSpaceId],
    );
    spaceName = rows[0]?.name ?? null;
  }

  return { boardTitle, spaceId: resolvedSpaceId, spaceName };
}

async function inAppEnabled(userId: string, kind: NotificationKind): Promise<boolean> {
  const { rows } = await pool.query<{ in_app: boolean }>(
    'select in_app from notification_preferences where user_id = $1 and kind = $2',
    [userId, kind],
  );
  return rows[0]?.in_app ?? true;
}

/**
 * 创建一条通知。返回通知 id；站内被关闭时返回 null（邮件仍可能发送）。
 * 邮件的节流 / 失败都在内部吞掉，绝不影响业务请求。
 */
export async function createNotification(input: CreateNotificationInput): Promise<string | null> {
  const { userId, kind, title, targetUrl } = input;

  const emailText = input.emailText ?? [input.body, input.snippet].filter(Boolean).join('\n\n');
  // 邮件异步发送：站内落库不等待 SMTP，避免评论 / 邀请接口被邮件拖慢
  void sendNotificationEmail({
    userId,
    kind,
    subject: input.emailSubject ?? `[桜花白板] ${title}`,
    text: `${title}\n\n${emailText}\n\n查看：${targetUrl}`,
  }).catch((err) => {
    logger.warn(
      { err: err instanceof Error ? err.message : String(err), userId, kind },
      'notification email failed',
    );
  });

  const enabled = await inAppEnabled(userId, kind);
  if (!enabled) return null;

  const context = await loadContext(input.boardId, input.spaceId);
  const { rows } = await pool.query<{ id: string }>(
    `insert into notifications
       (user_id, kind, board_id, space_id, board_title, space_name, actor_name,
        title, body, snippet, target_url, payload)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)
     returning id`,
    [
      userId,
      kind,
      input.boardId ?? null,
      context.spaceId,
      context.boardTitle,
      context.spaceName,
      input.actorName ?? null,
      title,
      input.body ?? null,
      input.snippet ?? null,
      targetUrl,
      JSON.stringify(input.payload ?? {}),
    ],
  );
  return rows[0]?.id ?? null;
}

type NotificationRow = {
  id: string;
  kind: NotificationKind;
  board_id: string | null;
  board_title: string | null;
  space_id: string | null;
  space_name: string | null;
  actor_name: string | null;
  title: string;
  body: string | null;
  snippet: string | null;
  target_url: string;
  read_at: Date | null;
  created_at: Date;
};

const toItem = (row: NotificationRow): NotificationItem => ({
  id: row.id,
  kind: row.kind,
  boardId: row.board_id,
  boardTitle: row.board_title,
  spaceId: row.space_id,
  spaceName: row.space_name,
  actorName: row.actor_name,
  title: row.title,
  body: row.body,
  snippet: row.snippet,
  targetUrl: row.target_url,
  readAt: row.read_at ? row.read_at.toISOString() : null,
  createdAt: row.created_at.toISOString(),
});

export async function listNotifications(
  userId: string,
  options: { limit: number; offset: number },
): Promise<{ items: NotificationItem[]; unreadCount: number; hasMore: boolean }> {
  const [{ rows }, unread] = await Promise.all([
    pool.query<NotificationRow>(
      `select id, kind, board_id, board_title, space_id, space_name, actor_name,
              title, body, snippet, target_url, read_at, created_at
         from notifications
        where user_id = $1
        order by created_at desc, id desc
        limit $2 offset $3`,
      [userId, options.limit + 1, options.offset],
    ),
    pool.query<{ count: string }>(
      'select count(*)::text as count from notifications where user_id = $1 and read_at is null',
      [userId],
    ),
  ]);

  const page = rows.slice(0, options.limit);
  return {
    items: page.map(toItem),
    unreadCount: Number(unread.rows[0]?.count ?? 0),
    hasMore: rows.length > options.limit,
  };
}

export async function unreadNotificationCount(userId: string): Promise<number> {
  const { rows } = await pool.query<{ count: string }>(
    'select count(*)::text as count from notifications where user_id = $1 and read_at is null',
    [userId],
  );
  return Number(rows[0]?.count ?? 0);
}

export async function markNotificationRead(userId: string, id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    'update notifications set read_at = coalesce(read_at, now()) where id = $1 and user_id = $2',
    [id, userId],
  );
  return Boolean(rowCount);
}

export async function markAllNotificationsRead(userId: string): Promise<number> {
  const { rowCount } = await pool.query(
    'update notifications set read_at = now() where user_id = $1 and read_at is null',
    [userId],
  );
  return rowCount ?? 0;
}

/* ------------------------------------------------------------------------------------
 * 偏好
 * ------------------------------------------------------------------------------------ */

export type NotificationPreference = {
  kind: NotificationKind;
  inApp: boolean;
  email: boolean;
};

export async function listNotificationPreferences(userId: string): Promise<NotificationPreference[]> {
  const { rows } = await pool.query<{ kind: NotificationKind; in_app: boolean; email: boolean }>(
    'select kind, in_app, email from notification_preferences where user_id = $1',
    [userId],
  );
  const saved = new Map(rows.map((row) => [row.kind, row]));
  return NOTIFICATION_KIND_ORDER.map((kind) => {
    const row = saved.get(kind);
    return { kind, inApp: row?.in_app ?? true, email: row?.email ?? true };
  });
}

export async function setNotificationPreference(
  userId: string,
  kind: NotificationKind,
  patch: { inApp?: boolean; email?: boolean },
): Promise<NotificationPreference> {
  const { rows } = await pool.query<{ in_app: boolean; email: boolean }>(
    `insert into notification_preferences (user_id, kind, in_app, email)
     values ($1, $2, coalesce($3, true), coalesce($4, true))
     on conflict (user_id, kind) do update
       set in_app = coalesce($3, notification_preferences.in_app),
           email = coalesce($4, notification_preferences.email),
           updated_at = now()
     returning in_app, email`,
    [userId, kind, patch.inApp ?? null, patch.email ?? null],
  );
  return { kind, inApp: rows[0]?.in_app ?? true, email: rows[0]?.email ?? true };
}

const NOTIFICATION_KIND_ORDER: NotificationKind[] = [
  'comment',
  'reply',
  'mention',
  'board_invite',
  'space_invite',
  'edit_request',
  'permission_change',
];

/* ------------------------------------------------------------------------------------
 * @ 提醒解析（纯函数，单测覆盖）
 * ------------------------------------------------------------------------------------ */

export type MentionCandidate = { id: string; displayName: string };

/**
 * 从评论正文里解析 `@昵称`。
 *
 * 规则：
 * - 昵称按字面包含匹配，但**要求 @ 之后紧邻昵称**；
 * - 昵称后面若还是字母 / 数字 / 下划线 / 汉字，说明是更长的昵称，不算命中
 *   （避免 `@张三` 误伤 `@张三丰`）；
 * - 按候选顺序去重，返回用户 id。
 */
export function extractMentions(body: string, candidates: readonly MentionCandidate[]): string[] {
  const found = new Set<string>();
  const ordered = [...candidates].sort((a, b) => b.displayName.length - a.displayName.length);

  for (const candidate of ordered) {
    const name = candidate.displayName.trim();
    if (!name) continue;
    let from = 0;
    while (from < body.length) {
      const index = body.indexOf(`@${name}`, from);
      if (index < 0) break;
      const next = body[index + 1 + name.length];
      if (next === undefined || !/[\p{L}\p{N}_]/u.test(next)) {
        found.add(candidate.id);
        break;
      }
      from = index + 1;
    }
  }
  return [...found];
}

/* ------------------------------------------------------------------------------------
 * 业务通知构造器
 * ------------------------------------------------------------------------------------ */

export async function notifyBoardInvite(input: {
  boardId: string;
  targetUserId: string;
  actorName: string;
}): Promise<void> {
  const context = await loadContext(input.boardId);
  const title = `${input.actorName} 邀请你协作「${context.boardTitle ?? '白板'}」`;
  await createNotification({
    userId: input.targetUserId,
    kind: 'board_invite',
    title,
    body: '你已被添加为这块白板的协作者，点击即可打开。',
    actorName: input.actorName,
    boardId: input.boardId,
    spaceId: context.spaceId,
    targetUrl: `/board/${input.boardId}`,
  });
}

export async function notifyBoardRoleChanged(input: {
  boardId: string;
  targetUserId: string;
  actorName: string;
  role: 'editor' | 'viewer';
}): Promise<void> {
  const context = await loadContext(input.boardId);
  const roleText = input.role === 'editor' ? '可编辑' : '只读';
  await createNotification({
    userId: input.targetUserId,
    kind: 'permission_change',
    title: `你在「${context.boardTitle ?? '白板'}」的权限变为${roleText}`,
    body: `${input.actorName} 调整了你的协作者角色。`,
    actorName: input.actorName,
    boardId: input.boardId,
    spaceId: context.spaceId,
    targetUrl: `/board/${input.boardId}`,
  });
}

export async function notifyBoardMemberRemoved(input: {
  boardId: string;
  targetUserId: string;
  actorName: string;
}): Promise<void> {
  const context = await loadContext(input.boardId);
  await createNotification({
    userId: input.targetUserId,
    kind: 'permission_change',
    title: `你已被移出「${context.boardTitle ?? '白板'}」`,
    body: `${input.actorName} 将你从这块白板的协作者中移除。`,
    actorName: input.actorName,
    boardId: input.boardId,
    spaceId: context.spaceId,
    targetUrl: `/board/${input.boardId}`,
  });
}

export async function notifySpaceRoleChanged(input: {
  spaceId: string;
  targetUserId: string;
  actorName: string;
  role: 'owner' | 'editor' | 'viewer';
}): Promise<void> {
  const context = await loadContext(null, input.spaceId);
  const roleText = input.role === 'owner' ? '所有者' : input.role === 'editor' ? '可编辑' : '只读';
  await createNotification({
    userId: input.targetUserId,
    kind: 'permission_change',
    title: `你在「${context.spaceName ?? '空间'}」的角色变为${roleText}`,
    body: `${input.actorName} 调整了你的空间角色。`,
    actorName: input.actorName,
    spaceId: input.spaceId,
    targetUrl: `/boards?space=${input.spaceId}`,
  });
}

export async function notifySpaceMemberRemoved(input: {
  spaceId: string;
  targetUserId: string;
  actorName: string;
}): Promise<void> {
  const context = await loadContext(null, input.spaceId);
  await createNotification({
    userId: input.targetUserId,
    kind: 'permission_change',
    title: `你已被移出空间「${context.spaceName ?? '空间'}」`,
    body: `${input.actorName} 将你从该空间中移除。`,
    actorName: input.actorName,
    spaceId: input.spaceId,
    targetUrl: '/boards',
  });
}

export async function notifySpaceInviteAccepted(input: {  spaceId: string;
  targetUserId: string;
  spaceName: string;
  role: 'editor' | 'viewer';
}): Promise<void> {
  const roleText = input.role === 'editor' ? '可编辑' : '只读';
  await createNotification({
    userId: input.targetUserId,
    kind: 'space_invite',
    title: `你已加入空间「${input.spaceName}」`,
    body: `当前角色：${roleText}。`,
    spaceId: input.spaceId,
    targetUrl: `/boards?space=${input.spaceId}`,
  });
}

export async function notifyEditRequestSubmitted(input: {
  boardId: string;
  ownerUserId: string;
  requesterName: string;
  note: string | null;
}): Promise<void> {
  const context = await loadContext(input.boardId);
  await createNotification({
    userId: input.ownerUserId,
    kind: 'edit_request',
    title: `${input.requesterName} 申请编辑「${context.boardTitle ?? '白板'}」`,
    body: input.note ? `备注：${input.note}` : '对方希望获得这块白板的编辑权限。',
    snippet: input.note,
    actorName: input.requesterName,
    boardId: input.boardId,
    spaceId: context.spaceId,
    targetUrl: `/board/${input.boardId}`,
  });
}

export async function notifyEditRequestDecided(input: {
  boardId: string;
  requesterUserId: string;
  actorName: string;
  approved: boolean;
}): Promise<void> {
  const context = await loadContext(input.boardId);
  await createNotification({
    userId: input.requesterUserId,
    kind: 'edit_request',
    title: input.approved
      ? `你对「${context.boardTitle ?? '白板'}」的编辑申请已通过`
      : `你对「${context.boardTitle ?? '白板'}」的编辑申请被拒绝`,
    body: input.approved ? '现在可以编辑这块白板了。' : '如需编辑权限，请联系白板所有者。',
    actorName: input.actorName,
    boardId: input.boardId,
    spaceId: context.spaceId,
    targetUrl: `/board/${input.boardId}`,
  });
}

export async function notifyCommentCreated(input: {
  boardId: string;
  commentId: string;
  rootId: string;
  authorUserId: string | null;
  authorName: string;
  body: string;
  recipients: { userId: string; kind: 'comment' | 'reply' | 'mention' }[];
}): Promise<void> {
  const context = await loadContext(input.boardId);
  const snippet = input.body.slice(0, 120);
  const targetUrl = `/board/${input.boardId}?comment=${input.commentId}`;

  for (const recipient of input.recipients) {
    if (recipient.userId === input.authorUserId) continue;
    const kindText =
      recipient.kind === 'mention' ? '在评论中提到了你' : recipient.kind === 'reply' ? '回复了评论' : '发表了评论';
    await createNotification({
      userId: recipient.userId,
      kind: recipient.kind,
      title: `${input.authorName} 在「${context.boardTitle ?? '白板'}」${kindText}`,
      body: snippet,
      snippet,
      actorName: input.authorName,
      boardId: input.boardId,
      spaceId: context.spaceId,
      targetUrl,
      payload: { commentId: input.commentId, rootId: input.rootId },
    });
  }
}
