import { nanoid } from 'nanoid';
import { pool } from '../infra/db.js';

/**
 * 游客独立草稿板（每个签名游客最多一块）。
 *
 * - 归属：`owner_guest_id = guestId`，`is_guest_draft = true`，`is_public = false`；
 *   权限由 `resolveBoardAccess` 的游客分支识别（owner_guest_id 匹配即 owner）。
 * - **幂等**：第一次进入时惰性插入，之后（同一 `wb_gid`）永远返回同一行；
 *   并发请求用游客维度的 advisory lock 串行，数据库唯一索引（0023）兜底。
 * - 公开板 `pub_temp_001` 不在本模块范围内：它继续作为所有人可访问的演示沙盒。
 * - 生命周期沿用既有游客板规则：30 天未编辑软删、软删满 7 天硬删（`jobs/guestGc.ts`）。
 */

export const GUEST_DRAFT_BOARD_TITLE = '我的草稿板';

type DraftRow = {
  id: string;
  title: string;
  last_edited_at: Date;
  created_at: Date;
};

export type GuestDraftBoard = {
  id: string;
  title: string;
  lastEditedAt: string;
  createdAt: string;
};

const DRAFT_COLUMNS = 'id, title, last_edited_at, created_at';
const DRAFT_WHERE =
  'owner_guest_id = $1 and is_guest_draft = true and is_public = false and deleted_at is null';

function toInfo(row: DraftRow): GuestDraftBoard {
  return {
    id: row.id,
    title: row.title,
    lastEditedAt: row.last_edited_at.toISOString(),
    createdAt: row.created_at.toISOString(),
  };
}

async function findDraft(guestId: string): Promise<DraftRow | null> {
  const { rows } = await pool.query<DraftRow>(
    `select ${DRAFT_COLUMNS} from boards
      where ${DRAFT_WHERE}
      order by created_at, id
      limit 1`,
    [guestId],
  );
  return rows[0] ?? null;
}

/** 只读查询：当前游客已有的草稿板，没有则返回 null。 */
export async function getGuestDraftBoard(guestId: string): Promise<GuestDraftBoard | null> {
  const row = await findDraft(guestId);
  return row ? toInfo(row) : null;
}

/** 取（必要时创建）当前游客的草稿板；重复调用永远返回同一块。 */
export async function ensureGuestDraftBoard(guestId: string): Promise<GuestDraftBoard> {
  const existing = await findDraft(guestId);
  if (existing) return toInfo(existing);

  const client = await pool.connect();
  try {
    await client.query('begin');
    // 同一游客的并发首次进入串行：只有一个请求能插行，其余读到同一块
    await client.query('select pg_advisory_xact_lock(hashtext($1))', [`guest-draft:${guestId}`]);
    const { rows: locked } = await client.query<DraftRow>(
      `select ${DRAFT_COLUMNS} from boards
        where ${DRAFT_WHERE}
        order by created_at, id
        limit 1
        for update`,
      [guestId],
    );
    const current = locked[0];
    if (current) {
      await client.query('commit');
      return toInfo(current);
    }

    const { rows } = await client.query<DraftRow>(
      `insert into boards (id, title, owner_id, owner_guest_id, share_mode, is_public, is_guest_draft)
       values ($1, $2, null, $3, 'private', false, true)
       returning ${DRAFT_COLUMNS}`,
      [nanoid(12), GUEST_DRAFT_BOARD_TITLE, guestId],
    );
    const row = rows[0];
    if (!row) throw new Error('guest draft insert returned no row');
    await client.query('commit');
    return toInfo(row);
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    // 唯一索引兜底：并发下若另一个请求已插入，直接返回那一块
    if (typeof err === 'object' && err !== null && (err as { code?: string }).code === '23505') {
      const fallback = await findDraft(guestId);
      if (fallback) return toInfo(fallback);
    }
    throw err;
  } finally {
    client.release();
  }
}
