import type { Pool, PoolClient } from 'pg';
import { pool } from '../infra/db.js';
import {
  changeSummary,
  reconstructElements,
  visibleElements,
  type ElementState,
  type HistoryAction,
  type HistoryOpRow,
} from './boardHistory.js';

/**
 * 版本历史的数据库读写。
 *
 * 查询走三条索引：
 * - 板级改动：`board_ops` 主键 `(board_id, seq)` 倒序；
 * - 元素追溯：`board_ops_board_element_seq_idx (board_id, element_id, seq desc)`；
 * - 回滚与快照：各自 `(board_id, seq)` 索引。
 *
 * 三个来源在应用层合并分页：它们在同一个 seq 空间里，按 `sortSeq` 倒序就是用户看到的时间轴。
 * 单页最多 100 条，每个来源最多取 limit 条，避免一次扫描全表。
 */

type Queryable = Pool | PoolClient;

export type HistoryAuthor = {
  kind: 'user' | 'guest' | 'system';
  id: string | null;
  name: string;
};

export type HistoryEntry = {
  /** 稳定 id：`op:<seq>` / `rb:<uuid>` / `snap:<seq>` */
  id: string;
  source: 'op' | 'rollback' | 'snapshot';
  /** 时间轴序号：op 用 seq，回滚用 restored_seq，快照用自己的 seq */
  sortSeq: number;
  createdAt: string;
  author: HistoryAuthor;
  action: HistoryAction;
  summary: string;
  elementId: string | null;
  elementType: string | null;
  /** 回滚事件：用户选择的时间点 */
  targetSeq?: number;
  /** 回滚事件：实际改写的元素数 */
  changeCount?: number;
  /** 快照事件：快照内的元素数 */
  elementCount?: number;
};

export type HistoryPage = {
  boardId: string;
  entries: HistoryEntry[];
  /** 下一页游标（不含）；null 表示已经到底 */
  nextBeforeSeq: number | null;
};

export type HistoryQuery = {
  limit: number;
  /** 只返回 sortSeq < beforeSeq 的记录 */
  beforeSeq: number | null;
  /** 只看某个元素的改动 */
  elementId: string | null;
};

function authorOf(input: {
  userId: string | null;
  guestId: string | null;
  actorName: string | null;
}): HistoryAuthor {
  if (input.userId) {
    return {
      kind: 'user',
      id: input.userId,
      name: input.actorName?.trim() || '用户',
    };
  }
  if (input.guestId) {
    const system = input.guestId.startsWith('system:');
    return {
      kind: system ? 'system' : 'guest',
      id: system ? null : input.guestId,
      name: system ? input.actorName?.trim() || '系统' : input.actorName?.trim() || '游客',
    };
  }
  return { kind: 'system', id: null, name: input.actorName?.trim() || '系统' };
}

type OpHistoryRow = {
  seq: string;
  kind: string;
  element_id: string;
  user_id: string | null;
  guest_id: string | null;
  actor_name: string | null;
  rollback_id: string | null;
  created_at: Date;
  element_type: string | null;
  is_create: boolean;
};

type RollbackHistoryRow = {
  id: string;
  target_seq: string;
  restored_seq: string;
  actor_user_id: string | null;
  actor_guest_id: string | null;
  actor_name: string | null;
  change_count: number;
  created_at: Date;
};

type SnapshotHistoryRow = {
  seq: string;
  created_at: Date;
  element_count: number;
};

/** 板级历史 + 元素追溯共用；三个来源各自取 limit 条后在应用层合并。 */
export async function listBoardHistory(boardId: string, query: HistoryQuery): Promise<HistoryPage> {
  const { limit, beforeSeq, elementId } = query;
  const elementOnly = elementId !== null;

  const [opsResult, rollbacksResult, snapshotsResult] = await Promise.all([
    pool.query<OpHistoryRow>(
      `select o.seq, o.kind, o.element_id, o.user_id, o.guest_id,
              coalesce(o.actor_name, u.display_name) as actor_name,
              o.rollback_id, o.created_at,
              o.payload->>'type' as element_type,
              (o.payload->>'baseVersion') is null as is_create
         from board_ops o
         left join users u on u.id = o.user_id
        where o.board_id = $1
          and ($2::bigint is null or o.seq < $2::bigint)
          and ($3::text is null or o.element_id = $3::text)
          and ($3::text is not null or o.rollback_id is null)
        order by o.seq desc
        limit $4`,
      [boardId, beforeSeq, elementId, limit],
    ),
    elementOnly
      ? Promise.resolve({ rows: [] as RollbackHistoryRow[] })
      : pool.query<RollbackHistoryRow>(
          `select r.id, r.target_seq, r.restored_seq,
                  r.actor_user_id, r.actor_guest_id,
                  coalesce(r.actor_name, u.display_name) as actor_name,
                  r.change_count, r.created_at
             from board_rollbacks r
             left join users u on u.id = r.actor_user_id
            where r.board_id = $1
              and ($2::bigint is null or r.restored_seq < $2::bigint)
            order by r.restored_seq desc, r.created_at desc
            limit $3`,
          [boardId, beforeSeq, limit],
        ),
    elementOnly
      ? Promise.resolve({ rows: [] as SnapshotHistoryRow[] })
      : pool.query<SnapshotHistoryRow>(
          `select s.seq, s.created_at,
                  case when jsonb_typeof(s.state->'elements') = 'array'
                       then jsonb_array_length(s.state->'elements') else 0 end as element_count
             from board_snapshots s
            where s.board_id = $1 and s.seq > 0
              and ($2::bigint is null or s.seq < $2::bigint)
            order by s.seq desc
            limit $3`,
          [boardId, beforeSeq, limit],
        ),
  ]);

  const candidates: HistoryEntry[] = [];

  for (const row of opsResult.rows) {
    const seq = Number(row.seq);
    const viaRollback = row.rollback_id !== null;
    const action: HistoryAction = viaRollback
      ? 'rollback-change'
      : row.kind === 'delete'
        ? 'delete'
        : row.is_create
          ? 'create'
          : 'update';
    candidates.push({
      id: `op:${seq}`,
      source: 'op',
      sortSeq: seq,
      createdAt: row.created_at.toISOString(),
      author: authorOf({ userId: row.user_id, guestId: row.guest_id, actorName: row.actor_name }),
      action,
      summary: changeSummary({
        kind: row.kind,
        type: row.element_type,
        isCreate: row.is_create,
        viaRollback,
      }),
      elementId: row.element_id,
      elementType: row.element_type,
    });
  }

  for (const row of rollbacksResult.rows) {
    const targetSeq = Number(row.target_seq);
    const restoredSeq = Number(row.restored_seq);
    candidates.push({
      id: `rb:${row.id}`,
      source: 'rollback',
      sortSeq: restoredSeq,
      createdAt: row.created_at.toISOString(),
      author: authorOf({
        userId: row.actor_user_id,
        guestId: row.actor_guest_id,
        actorName: row.actor_name,
      }),
      action: 'rollback',
      summary: `回滚到版本 #${targetSeq}（改动 ${row.change_count} 个元素）`,
      elementId: null,
      elementType: null,
      targetSeq,
      changeCount: row.change_count,
    });
  }

  for (const row of snapshotsResult.rows) {
    const seq = Number(row.seq);
    candidates.push({
      id: `snap:${seq}`,
      source: 'snapshot',
      sortSeq: seq,
      createdAt: row.created_at.toISOString(),
      author: { kind: 'system', id: null, name: '系统' },
      action: 'snapshot',
      summary: `自动保存点（${row.element_count} 个元素）`,
      elementId: null,
      elementType: null,
      elementCount: row.element_count,
    });
  }

  candidates.sort((a, b) => {
    if (a.sortSeq !== b.sortSeq) return b.sortSeq - a.sortSeq;
    // 同一 seq：先展示事件（回滚），再展示改动，最后是快照；同源再按时间倒序
    const priority = (entry: HistoryEntry) => (entry.source === 'rollback' ? 0 : entry.source === 'op' ? 1 : 2);
    return (
      priority(a) - priority(b) ||
      b.createdAt.localeCompare(a.createdAt) ||
      a.id.localeCompare(b.id)
    );
  });

  const entries = candidates.slice(0, limit);
  const hasMore =
    candidates.length > limit || opsResult.rows.length === limit || rollbacksResult.rows.length === limit || snapshotsResult.rows.length === limit;
  const last = entries[entries.length - 1];
  return {
    boardId,
    entries,
    nextBeforeSeq: hasMore && last ? last.sortSeq : null,
  };
}

/** 单次回滚最多重放的历史 op 数；超过时提示选择更近的版本，避免一次请求扫过多行。 */
export const MAX_REPLAY_OPS = 50_000;

export type ReconstructedBoard = {
  /** 目标时间点的可见元素 */
  visible: Map<string, ElementState>;
  /** 重放起点：最近一份快照的 seq，0 表示从空板开始 */
  baseSeq: number;
  replayed: number;
};

/**
 * 还原某个 seq 的可见元素：最近快照 + `seq in (baseSeq, targetSeq]` 的 op。
 * 返回的 Map 只含未删除元素，正是「那一版画布长什么样」。
 */
export async function reconstructBoardAt(
  boardId: string,
  targetSeq: number,
  db: Queryable = pool,
): Promise<ReconstructedBoard> {
  const snapshot = await db.query<{ seq: string; state: { elements?: Record<string, unknown>[] } }>(
    `select seq, state
       from board_snapshots
      where board_id = $1 and seq <= $2 and seq > 0
      order by seq desc
      limit 1`,
    [boardId, targetSeq],
  );
  const snapshotRow = snapshot.rows[0];
  const baseSeq = snapshotRow ? Number(snapshotRow.seq) : 0;
  const snapshotElements = Array.isArray(snapshotRow?.state?.elements) ? snapshotRow.state.elements : [];

  const ops = await db.query<{
    seq: string;
    kind: string;
    element_id: string;
    payload: Record<string, unknown>;
  }>(
    `select seq, kind, element_id, payload
       from board_ops
      where board_id = $1 and seq > $2 and seq <= $3
      order by seq asc
      limit $4`,
    [boardId, baseSeq, targetSeq, MAX_REPLAY_OPS + 1],
  );
  if (ops.rows.length > MAX_REPLAY_OPS) {
    throw new Error(`历史区间过大（> ${MAX_REPLAY_OPS} 条 op），请选择更近的版本`);
  }

  const rows: HistoryOpRow[] = ops.rows.map((row) => ({
    seq: Number(row.seq),
    kind: row.kind,
    elementId: row.element_id,
    payload: row.payload,
  }));
  return {
    visible: visibleElements(reconstructElements(snapshotElements, rows)),
    baseSeq,
    replayed: rows.length,
  };
}

/** 当前元素（含墓碑），用于计算回滚差分。 */
export async function readCurrentElements(boardId: string, db: Queryable = pool): Promise<Map<string, ElementState>> {
  const { rows } = await db.query<{
    element_id: string;
    type: string;
    version: number;
    version_nonce: number;
    zindex_key: string;
    is_deleted: boolean;
    data: Record<string, unknown>;
  }>(
    `select element_id, type, version, version_nonce, zindex_key, is_deleted, data
       from elements
      where board_id = $1`,
    [boardId],
  );
  const state = new Map<string, ElementState>();
  for (const row of rows) {
    state.set(row.element_id, {
      id: row.element_id,
      type: row.type as ElementState['type'],
      version: Number(row.version),
      versionNonce: Number(row.version_nonce),
      zindexKey: row.zindex_key,
      data: row.data,
      isDeleted: row.is_deleted,
    });
  }
  return state;
}
