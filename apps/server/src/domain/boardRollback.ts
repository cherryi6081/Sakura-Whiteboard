import { randomUUID } from 'node:crypto';
import { nanoid } from 'nanoid';
import type { ElementOp, ElementUpsertOp } from '@whiteboard/shared';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { markBoardEdited } from '../jobs/lastEditedFlush.js';
import { allocateSeqRange } from '../realtime/seq.js';
import { getBoardLastSeq } from '../realtime/opStore.js';
import { broadcastToBoard } from '../realtime/boardBroadcast.js';
import { takeSnapshot } from './boardSnapshots.js';
import { buildRollbackOps } from './boardHistory.js';
import { readCurrentElements, reconstructBoardAt } from './boardHistoryStore.js';

/**
 * 整板回滚。
 *
 * 并发边界：持有板级 **session advisory lock**（与 op 写入的 xact lock 同一个 key），
 * 因此回滚期间不会有新 op 插进来；所有读取、重放、写元素、写审计都在锁内完成。
 *
 * 写入方式：不调用 `persistOps`（它会在新连接上再取一次同一个 advisory lock，导致自锁），
 * 而是在持锁连接上开一个事务，按差分批量写 `elements` + `board_ops`。
 * 差分版本号取「当前版本 + 1」，保证在 LWW 下稳定生效。
 *
 * 回滚本身也是历史：`board_rollbacks` 记录执行者、目标 seq 与改动数；
 * 它产生的 op 带同一个 `rollback_id`，板级历史只展示一条事件，按元素追溯仍能看到这批改动。
 */

export type RollbackActor = {
  userId: string | null;
  guestId: string | null;
  /** 写入历史快照的展示名（账号昵称 / 游客） */
  name: string;
};

export type RollbackResult = {
  rollbackId: string;
  targetSeq: number;
  restoredSeq: number;
  changeCount: number;
};

export class RollbackError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function rollbackBoard(
  boardId: string,
  targetSeq: number,
  actor: RollbackActor,
): Promise<RollbackResult> {
  const client = await pool.connect();
  const rollbackId = randomUUID();
  try {
    await client.query('select pg_advisory_lock(hashtextextended($1, 0))', [boardId]);

    const board = await client.query<{ last_seq: string }>(
      'select last_seq from boards where id = $1 and deleted_at is null',
      [boardId],
    );
    const boardRow = board.rows[0];
    if (!boardRow) throw new RollbackError(404, 'NOT_FOUND', 'board not found');

    const currentLastSeq = Number(boardRow.last_seq);
    if (!Number.isInteger(targetSeq) || targetSeq < 1 || targetSeq > currentLastSeq) {
      throw new RollbackError(400, 'INVALID_TARGET_SEQ', '回滚时间点不在该板的历史范围内');
    }

    // 归档边界之前的 op 已移入冷表，只保留摘要与元素追溯；不再提供回滚
    const archiveState = await client.query<{ archived_through_seq: string }>(
      'select archived_through_seq from board_archive_state where board_id = $1',
      [boardId],
    );
    const earliestRollbackSeq = Number(archiveState.rows[0]?.archived_through_seq ?? 0);
    if (targetSeq < earliestRollbackSeq) {
      throw new RollbackError(
        409,
        'ARCHIVED_TARGET',
        `该时间点已压缩归档（最早可回滚 #${earliestRollbackSeq}），请选择归档点之后的版本`,
      );
    }

    const current = await readCurrentElements(boardId, client);
    let target;
    try {
      target = (await reconstructBoardAt(boardId, targetSeq, client)).visible;
    } catch (err) {
      throw new RollbackError(
        409,
        'ROLLBACK_RANGE_TOO_LARGE',
        err instanceof Error ? err.message : '历史区间过大，请选择更近的版本',
      );
    }

    const ops = buildRollbackOps(current, target, {
      makeOpId: () => `rb_${nanoid(20)}`,
      nextNonce: () => Math.floor(Math.random() * 1_000_000_000),
    });

    let seqs: number[] = [];
    if (ops.length > 0) {
      const firstSeq = await allocateSeqRange(boardId, ops.length, () => getBoardLastSeq(boardId));
      seqs = ops.map((_, index) => firstSeq + index);
    }
    const restoredSeq = seqs.length > 0 ? (seqs[seqs.length - 1] ?? currentLastSeq) : currentLastSeq;

    // board_ops 的身份约束要求 user_id / guest_id 至少一个；匿名回滚用一个保留系统 id
    const auditGuestId = actor.userId ? null : (actor.guestId ?? 'system:rollback');

    await client.query('begin');
    try {
      await writeElements(client, boardId, ops);
      await writeOps(client, boardId, ops, seqs, actor, auditGuestId, rollbackId);
      await client.query(
        'update boards set last_seq = greatest(last_seq, $2), last_edited_at = now() where id = $1',
        [boardId, restoredSeq],
      );
      await client.query(
        `insert into board_rollbacks
           (id, board_id, target_seq, restored_seq, actor_user_id, actor_guest_id, actor_name, change_count)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [rollbackId, boardId, targetSeq, restoredSeq, actor.userId, auditGuestId, actor.name, ops.length],
      );
      await client.query('commit');
    } catch (err) {
      await client.query('rollback').catch(() => undefined);
      throw err;
    }

    // 回滚后立刻落一份快照：既作为新的版本锚点，也让 /snapshot 不必现算
    await takeSnapshot(boardId).catch((err: unknown) => {
      logger.warn({ boardId, err: err instanceof Error ? err.message : String(err) }, 'rollback snapshot failed');
    });
    void markBoardEdited(boardId);

    // 在线客户端统一改为「整板重载」：回滚可能涉及大量元素，逐条 op:apply 意义不大
    broadcastToBoard(boardId, 'board:reset', {
      boardId,
      seq: restoredSeq,
      targetSeq,
      by: actor.name,
      reason: 'rollback',
      at: Date.now(),
    });

    logger.info(
      { boardId, targetSeq, restoredSeq, changeCount: ops.length, rollbackId },
      'board rolled back',
    );
    return { rollbackId, targetSeq, restoredSeq, changeCount: ops.length };
  } finally {
    await client
      .query('select pg_advisory_unlock(hashtextextended($1, 0))', [boardId])
      .catch(() => undefined);
    client.release();
  }
}

type QueryClient = {
  query: typeof pool.query;
};

async function writeElements(client: QueryClient, boardId: string, ops: readonly ElementOp[]): Promise<void> {
  const upserts = ops.filter((op): op is ElementUpsertOp => op.kind === 'upsert');
  if (upserts.length > 0) {
    await client.query(
      `insert into elements (board_id, element_id, type, version, version_nonce, zindex_key, is_deleted, data, updated_at)
       select $1, u.element_id, u.type, u.version, u.version_nonce, u.zindex_key, false, u.data::jsonb, now()
         from unnest($2::text[], $3::text[], $4::int[], $5::int[], $6::text[], $7::text[])
           as u(element_id, type, version, version_nonce, zindex_key, data)
       on conflict (board_id, element_id) do update
         set type = excluded.type,
             version = excluded.version,
             version_nonce = excluded.version_nonce,
             zindex_key = excluded.zindex_key,
             is_deleted = false,
             data = excluded.data,
             updated_at = now()`,
      [
        boardId,
        upserts.map((op) => op.id),
        upserts.map((op) => op.type),
        upserts.map((op) => op.version),
        upserts.map((op) => op.versionNonce),
        upserts.map((op) => op.zindexKey),
        upserts.map((op) => JSON.stringify(op.data)),
      ],
    );
  }

  const deletes = ops.filter((op) => op.kind === 'delete');
  if (deletes.length > 0) {
    await client.query(
      `insert into elements (board_id, element_id, type, version, version_nonce, zindex_key, is_deleted, data, updated_at)
       select $1, u.element_id, u.type, u.version, u.version_nonce, '', true, '{}'::jsonb, now()
         from unnest($2::text[], $3::text[], $4::int[], $5::int[])
           as u(element_id, type, version, version_nonce)
       on conflict (board_id, element_id) do update
         set version = excluded.version,
             version_nonce = excluded.version_nonce,
             is_deleted = true,
             data = '{}'::jsonb,
             updated_at = now()`,
      [
        boardId,
        deletes.map((op) => op.id),
        deletes.map((op) => op.type),
        deletes.map((op) => op.version),
        deletes.map((op) => op.versionNonce),
      ],
    );
  }
}

async function writeOps(
  client: QueryClient,
  boardId: string,
  ops: readonly ElementOp[],
  seqs: readonly number[],
  actor: RollbackActor,
  auditGuestId: string | null,
  rollbackId: string,
): Promise<void> {
  if (ops.length === 0) return;
  await client.query(
    `insert into board_ops
       (board_id, seq, op_id, client_id, user_id, guest_id, kind, element_id, payload, actor_name, rollback_id)
     select $1, u.seq, u.op_id, 'rollback', $2::uuid, $3::text, u.kind, u.element_id, u.payload::jsonb, $4, $5::uuid
       from unnest($6::bigint[], $7::text[], $8::text[], $9::text[], $10::text[])
         as u(seq, op_id, kind, element_id, payload)`,
    [
      boardId,
      actor.userId,
      auditGuestId,
      actor.name,
      rollbackId,
      seqs,
      ops.map((op) => op.opId),
      ops.map((op) => op.kind),
      ops.map((op) => op.id),
      ops.map((op) => JSON.stringify(op)),
    ],
  );
}
