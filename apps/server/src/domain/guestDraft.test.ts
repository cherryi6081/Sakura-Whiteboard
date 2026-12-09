import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * 游客草稿板的幂等契约（不依赖真实数据库）。
 *
 * 这里用内存假 Pool 覆盖纯逻辑：同一 guestId 重复调用只插入一次、
 * 不同 guestId 互不共享、首次进入会拿游客维度的 advisory lock。
 */

type DraftRow = {
  id: string;
  title: string;
  owner_guest_id: string;
  is_guest_draft: boolean;
  last_edited_at: Date;
  created_at: Date;
};

const db = vi.hoisted(() => {
  const state = {
    drafts: [] as DraftRow[],
    inserts: [] as DraftRow[],
    locks: [] as string[],
  };

  const query = async (sql: string, params: unknown[] = []) => {
    const text = sql.trim();
    if (text === 'begin' || text === 'commit' || text === 'rollback') return { rows: [] };
    if (text.includes('pg_advisory_xact_lock')) {
      state.locks.push(String(params[0]));
      return { rows: [] };
    }
    if (text.startsWith('insert into boards')) {
      const row: DraftRow = {
        id: String(params[0]),
        title: String(params[1]),
        owner_guest_id: String(params[2]),
        is_guest_draft: true,
        last_edited_at: new Date('2026-01-01T00:00:00.000Z'),
        created_at: new Date('2026-01-01T00:00:00.000Z'),
      };
      state.drafts.push(row);
      state.inserts.push(row);
      return { rows: [row] };
    }
    if (text.startsWith('select') && text.includes('is_guest_draft')) {
      const guestId = String(params[0]);
      return { rows: state.drafts.filter((row) => row.owner_guest_id === guestId).slice(0, 1) };
    }
    return { rows: [] };
  };

  const client = { query, release: () => undefined };
  const pool = { query, connect: async () => client };
  return { state, pool };
});

vi.mock('../infra/db.js', () => ({ pool: db.pool }));

import { ensureGuestDraftBoard, getGuestDraftBoard, GUEST_DRAFT_BOARD_TITLE } from './guestDraft.js';

beforeEach(() => {
  db.state.drafts.length = 0;
  db.state.inserts.length = 0;
  db.state.locks.length = 0;
});

describe('ensureGuestDraftBoard', () => {
  it('首次进入创建一块草稿板，重复调用返回同一块且不再插入', async () => {
    const first = await ensureGuestDraftBoard('g_guest0000000000000001');
    const second = await ensureGuestDraftBoard('g_guest0000000000000001');

    expect(first.id).toBe(second.id);
    expect(first.title).toBe(GUEST_DRAFT_BOARD_TITLE);
    expect(db.state.inserts).toHaveLength(1);
    expect(db.state.inserts[0]?.owner_guest_id).toBe('g_guest0000000000000001');
    expect(db.state.inserts[0]?.is_guest_draft).toBe(true);
    expect(db.state.locks).toContain('guest-draft:g_guest0000000000000001');
  });

  it('不同游客各自一块，互不共用', async () => {
    const a = await ensureGuestDraftBoard('g_guest0000000000000002');
    const b = await ensureGuestDraftBoard('g_guest0000000000000003');

    expect(a.id).not.toBe(b.id);
    expect(db.state.inserts).toHaveLength(2);
  });

  it('已有草稿板时直接复用，不再进入创建事务', async () => {
    db.state.drafts.push({
      id: 'existing0001',
      title: GUEST_DRAFT_BOARD_TITLE,
      owner_guest_id: 'g_guest0000000000000004',
      is_guest_draft: true,
      last_edited_at: new Date('2026-02-01T00:00:00.000Z'),
      created_at: new Date('2026-01-01T00:00:00.000Z'),
    });

    const board = await ensureGuestDraftBoard('g_guest0000000000000004');
    expect(board.id).toBe('existing0001');
    expect(db.state.inserts).toHaveLength(0);
    expect(db.state.locks).toHaveLength(0);
  });
});

describe('getGuestDraftBoard', () => {
  it('没有草稿板时返回 null，创建后可读到同一块', async () => {
    expect(await getGuestDraftBoard('g_guest0000000000000005')).toBeNull();
    const created = await ensureGuestDraftBoard('g_guest0000000000000005');
    const fetched = await getGuestDraftBoard('g_guest0000000000000005');
    expect(fetched?.id).toBe(created.id);
  });
});
