import { randomUUID } from 'node:crypto';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { extractMentions, notifyCommentCreated, type MentionCandidate } from './notifications.js';

/**
 * 画布评论 / 批注（0025）。
 *
 * - 评论锚点有两种：元素（`element_id` + 相对偏移）和画布坐标（固定场景坐标）。
 * - 回复不另建串：`root_id` 指向根评论，前端按根聚合成一条串。
 * - 元素被删除时由 op 落库管道调用 `invalidateElementComments`，评论保留但标记失效。
 * - 通知复用 `domain/notifications.ts`；评论写入本身不受通知失败影响。
 */

export type CommentAnchor =
  | {
      type: 'element';
      elementId: string;
      /** 元素左上角场景坐标（创建时快照，元素被删后用于兜底定位） */
      x: number;
      y: number;
      /** 相对元素左上角的偏移；缺省为元素中心 */
      offsetX?: number;
      offsetY?: number;
    }
  | {
      type: 'point';
      x: number;
      y: number;
    };

export type CreateCommentInput = {
  boardId: string;
  body: string;
  /** 根评论必填；回复省略时继承根评论锚点 */
  anchor?: CommentAnchor;
  parentId?: string | null;
  userId: string | null;
  guestId: string | null;
  authorName: string;
};

export type CommentRecord = {
  id: string;
  boardId: string;
  parentId: string | null;
  rootId: string;
  anchorType: 'element' | 'point';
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

type CommentRow = {
  id: string;
  board_id: string;
  parent_id: string | null;
  root_id: string | null;
  anchor_type: 'element' | 'point';
  element_id: string | null;
  anchor_x: number;
  anchor_y: number;
  offset_x: number | null;
  offset_y: number | null;
  body: string;
  author_user_id: string | null;
  author_guest_id: string | null;
  author_name: string;
  mentions: string[] | null;
  anchor_invalidated_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

const SELECT_COLUMNS = `id, board_id, parent_id, root_id, anchor_type, element_id,
  anchor_x, anchor_y, offset_x, offset_y, body, author_user_id, author_guest_id,
  author_name, mentions, anchor_invalidated_at, created_at, updated_at`;

function toRecord(row: CommentRow): CommentRecord {
  return {
    id: row.id,
    boardId: row.board_id,
    parentId: row.parent_id,
    rootId: row.root_id ?? row.id,
    anchorType: row.anchor_type,
    elementId: row.element_id,
    anchorX: Number(row.anchor_x),
    anchorY: Number(row.anchor_y),
    offsetX: row.offset_x === null ? null : Number(row.offset_x),
    offsetY: row.offset_y === null ? null : Number(row.offset_y),
    body: row.body,
    authorUserId: row.author_user_id,
    authorGuestId: row.author_guest_id,
    authorName: row.author_name,
    mentions: row.mentions ?? [],
    anchorInvalidatedAt: row.anchor_invalidated_at ? row.anchor_invalidated_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function listComments(boardId: string): Promise<CommentRecord[]> {
  const { rows } = await pool.query<CommentRow>(
    `select ${SELECT_COLUMNS} from board_comments where board_id = $1 order by created_at asc, id asc`,
    [boardId],
  );
  return rows.map(toRecord);
}

/** 板 / 空间参与者：评论通知收件人与 @ 候选都从这里取。 */
async function boardParticipantIds(boardId: string): Promise<{ ids: string[]; spaceId: string | null }> {
  const { rows } = await pool.query<{ owner_id: string | null; space_id: string | null }>(
    'select owner_id, space_id from boards where id = $1',
    [boardId],
  );
  const board = rows[0];
  const ids = new Set<string>();
  if (board?.owner_id) ids.add(board.owner_id);

  const members = await pool.query<{ user_id: string }>(
    'select user_id from board_members where board_id = $1',
    [boardId],
  );
  for (const row of members.rows) ids.add(row.user_id);

  if (board?.space_id) {
    const spaceMembers = await pool.query<{ user_id: string }>(
      'select user_id from space_members where space_id = $1',
      [board.space_id],
    );
    for (const row of spaceMembers.rows) ids.add(row.user_id);
  }

  return { ids: [...ids], spaceId: board?.space_id ?? null };
}

async function mentionCandidates(ids: readonly string[]): Promise<MentionCandidate[]> {
  if (ids.length === 0) return [];
  const { rows } = await pool.query<{ id: string; display_name: string }>(
    'select id, display_name from users where id = any($1::uuid[]) and status = $2',
    [ids, 'active'],
  );
  return rows.map((row) => ({ id: row.id, displayName: row.display_name }));
}

/** 回复的收件人：根评论 + 串内所有回复作者。 */
async function threadParticipantIds(boardId: string, rootId: string): Promise<string[]> {
  const { rows } = await pool.query<{ author_user_id: string | null }>(
    `select distinct author_user_id from board_comments
      where board_id = $1 and (id = $2 or root_id = $2) and author_user_id is not null`,
    [boardId, rootId],
  );
  return rows.map((row) => row.author_user_id).filter((id): id is string => Boolean(id));
}

export async function createComment(input: CreateCommentInput): Promise<CommentRecord> {
  const id = randomUUID();
  let parentId: string | null = null;
  let rootId: string = id;
  let anchor: CommentAnchor;

  if (input.parentId) {
    const { rows } = await pool.query<CommentRow>(
      `select ${SELECT_COLUMNS} from board_comments where id = $1 and board_id = $2`,
      [input.parentId, input.boardId],
    );
    const parent = rows[0];
    if (!parent) throw new Error('parent_comment_not_found');
    parentId = parent.id;
    rootId = parent.root_id ?? parent.id;
    // 回复统一继承根评论的锚点，保证整条串挂在同一位置
    anchor =
      parent.anchor_type === 'element'
        ? {
            type: 'element',
            elementId: parent.element_id as string,
            x: Number(parent.anchor_x),
            y: Number(parent.anchor_y),
            offsetX: parent.offset_x === null ? undefined : Number(parent.offset_x),
            offsetY: parent.offset_y === null ? undefined : Number(parent.offset_y),
          }
        : { type: 'point', x: Number(parent.anchor_x), y: Number(parent.anchor_y) };
  } else {
    if (!input.anchor) throw new Error('anchor_required');
    anchor = input.anchor;
  }

  let anchorInvalidated = false;
  let anchorX = anchor.x;
  let anchorY = anchor.y;
  let offsetX: number | null = null;
  let offsetY: number | null = null;
  let elementId: string | null = null;

  if (anchor.type === 'element') {
    const { rows } = await pool.query<{ is_deleted: boolean }>(
      'select is_deleted from elements where board_id = $1 and element_id = $2',
      [input.boardId, anchor.elementId],
    );
    anchorInvalidated = !rows[0] || rows[0].is_deleted;
    elementId = anchor.elementId;
    anchorX = anchor.x;
    anchorY = anchor.y;
    offsetX = anchor.offsetX ?? null;
    offsetY = anchor.offsetY ?? null;
  } else {
    anchorX = anchor.x;
    anchorY = anchor.y;
  }

  const mentions = await resolveMentions(input.body, await boardParticipantIds(input.boardId));
  const authorGuestId = input.userId ? null : (input.guestId ?? 'guest');

  const { rows } = await pool.query<CommentRow>(
    `insert into board_comments
       (id, board_id, parent_id, root_id, anchor_type, element_id, anchor_x, anchor_y,
        offset_x, offset_y, body, author_user_id, author_guest_id, author_name,
        mentions, anchor_invalidated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::uuid[], $16)
     returning ${SELECT_COLUMNS}`,
    [
      id,
      input.boardId,
      parentId,
      rootId,
      anchor.type,
      elementId,
      anchorX,
      anchorY,
      offsetX,
      offsetY,
      input.body,
      input.userId,
      authorGuestId,
      input.authorName,
      mentions,
      anchorInvalidated ? new Date() : null,
    ],
  );
  const comment = toRecord(rows[0] as CommentRow);

  await notifyRecipients(comment, input.userId).catch((err) => {
    logger.warn(
      { err: err instanceof Error ? err.message : String(err), boardId: input.boardId, commentId: comment.id },
      'comment notification failed',
    );
  });

  return comment;
}

async function resolveMentions(body: string, participants: { ids: string[]; spaceId: string | null }): Promise<string[]> {
  if (!body.includes('@')) return [];
  const candidates = await mentionCandidates(participants.ids);
  return extractMentions(body, candidates);
}

/**
 * 收件人优先级：@ > 回复 > 评论，同一用户只收一条。
 * 根评论通知板上所有登录参与者；回复只通知串内参与者 + 被 @ 的人。
 */
async function notifyRecipients(comment: CommentRecord, authorUserId: string | null): Promise<void> {
  const priority: Record<'comment' | 'reply' | 'mention', number> = { comment: 0, reply: 1, mention: 2 };
  const recipients = new Map<string, 'comment' | 'reply' | 'mention'>();

  const base = comment.parentId
    ? await threadParticipantIds(comment.boardId, comment.rootId)
    : (await boardParticipantIds(comment.boardId)).ids;
  const baseKind: 'comment' | 'reply' = comment.parentId ? 'reply' : 'comment';
  for (const userId of base) {
    if (userId === authorUserId) continue;
    recipients.set(userId, baseKind);
  }

  for (const userId of comment.mentions) {
    if (userId === authorUserId) continue;
    const current = recipients.get(userId);
    if (!current || priority.mention > priority[current]) recipients.set(userId, 'mention');
  }

  if (recipients.size === 0) return;
  await notifyCommentCreated({
    boardId: comment.boardId,
    commentId: comment.id,
    rootId: comment.rootId,
    authorUserId,
    authorName: comment.authorName,
    body: comment.body,
    recipients: [...recipients.entries()].map(([userId, kind]) => ({ userId, kind })),
  });
}
