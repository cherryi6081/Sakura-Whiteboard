import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import type { ElementOp } from '@whiteboard/shared';
import { decideLww, type ExistingElementState } from '../domain/lww.js';
import { describeElementChange } from '../domain/boardChangeDescription.js';

/**
 * 一批 op 的**批量写入**（不含事务边界，调用方负责 begin / advisory lock / commit）。
 *
 * 拆分动机：这条路径只依赖 LWW 裁决与摘要生成，不依赖数据库连接与配置，
 * 因此可以用假 client 直接覆盖「批内同元素多次修改」「落败不覆盖」等关键语义，
 * 不必为了单测去连真实库。对外入口仍是 `opStore.persistOps`。
 *
 * 写入口径（P1-7，3N 条 SQL → 常数条）：
 *
 * 1. **一次** `select ... = any($2) for update` 锁住本批涉及的全部元素（含墓碑）；
 * 2. 按 LWW 逐条裁决，批内演进状态保存在内存里（后一条读到前一条的结果，与逐条查库一致）；
 * 3. `elements` 与 `board_ops` 各用一条多值语句写入；同一元素只保留最后一条生效结果
 *    （多值 upsert 不允许一条命令里二次命中原行）。
 *
 * 批内顺序即提交顺序；事务失败会留下序号空洞，序号只保证严格单调，不保证连续。
 */

export type PersistOpInput = {
  boardId: string;
  clientId: string;
  userId: string | null;
  guestId: string | null;
  seq: number;
  op: ElementOp;
  /** 写入时冗余的作者展示名：账号改名 / 注销后历史仍可读（0024） */
  actorName?: string | null;
  /** 回滚批量产生的 op 统一挂到同一条 board_rollbacks 记录 */
  rollbackId?: string | null;
};

/** LWW 落败时回带的胜者快照：调用方据此只给提交者补发一次胜者，不再广播落败 op。 */
export type WinnerElementState = {
  type: string;
  version: number;
  versionNonce: number;
  isDeleted: boolean;
  zindexKey: string;
  data: Record<string, unknown>;
};

export type PersistOpResult = {
  applied: boolean;
  stale: boolean;
  winner?: WinnerElementState;
};

/** 写库只需要 `query`；测试用假 client 替换，避免为了覆盖批内语义去连真实库。 */
export type OpWriteClient = Pick<PoolClient, 'query'>;

/** 一条 `elements` 行在本批内的演进状态（camelCase 版本，落库时再回填成列） */
type ElementRowState = {
  type: string;
  version: number;
  versionNonce: number;
  zindexKey: string;
  isDeleted: boolean;
  data: Record<string, unknown>;
};

type ElementRow = {
  element_id: string;
  type: string;
  version: number;
  version_nonce: number;
  zindex_key: string;
  is_deleted: boolean;
  data: Record<string, unknown>;
};

const rowStateOf = (row: ElementRow): ElementRowState => ({
  type: row.type,
  version: Number(row.version),
  versionNonce: Number(row.version_nonce),
  zindexKey: row.zindex_key,
  isDeleted: row.is_deleted,
  data: row.data,
});

const winnerOf = (state: ElementRowState): WinnerElementState => ({
  type: state.type,
  version: state.version,
  versionNonce: state.versionNonce,
  isDeleted: state.isDeleted,
  zindexKey: state.zindexKey,
  data: state.data,
});

export async function writeOpsInTransaction(
  client: OpWriteClient,
  inputs: PersistOpInput[],
  batchId = randomUUID(),
): Promise<PersistOpResult[]> {
  const first = inputs[0];
  if (!first) return [];
  const boardId = first.boardId;

  // 一次锁住本批涉及的全部元素；按 element_id 排序，保证同一批的加锁顺序稳定
  const elementIds = [...new Set(inputs.map((input) => input.op.id))];
  const found = await client.query<ElementRow>(
    `select element_id, type, version, version_nonce, zindex_key, is_deleted, data
       from elements
      where board_id = $1 and element_id = any($2::text[])
      order by element_id
        for update`,
    [boardId, elementIds],
  );

  /** 批内演进状态：后一条 op 读到的是前一条 op 在本批内的结果（与逐条查库一致） */
  const current = new Map<string, ElementRowState>();
  for (const row of found.rows) current.set(row.element_id, rowStateOf(row));

  const results: PersistOpResult[] = [];
  /** 本批每个元素「最终要落库的样子」：同元素多条 op 只保留最后一条生效结果 */
  const finalRows = new Map<string, ElementRowState>();
  /** 本批真正生效的 delete：提交前把挂在元素上的评论标为失效（0025） */
  const invalidatedElements: string[] = [];
  const opRows: {
    seq: number;
    clientId: string;
    userId: string | null;
    guestId: string | null;
    op: ElementOp;
    actorName: string | null;
    rollbackId: string | null;
    summary: string;
    summaryKind: string;
    summaryDetail: string;
  }[] = [];

  for (const { clientId, userId, guestId, seq, op, actorName = null, rollbackId = null } of inputs) {
    const state = current.get(op.id) ?? null;
    const existing: ExistingElementState | null = state
      ? { version: state.version, versionNonce: state.versionNonce, isDeleted: state.isDeleted }
      : null;

    // 写入时就把「谁改了什么」算成可读描述；字段 diff 忽略 version/versionNonce/updated
    const before = state && !state.isDeleted ? { type: state.type, data: state.data } : null;
    const description = describeElementChange({
      opKind: op.kind,
      type: op.type,
      data: op.kind === 'upsert' ? op.data : null,
      before,
      zindexKey: op.kind === 'upsert' ? op.zindexKey : null,
      beforeZindexKey: state?.zindexKey ?? null,
      elementId: op.id,
    });

    const verdict = decideLww(existing, op);

    if (verdict.apply) {
      // 删除的两种落库口径与逐条写入保持一致：
      // 有旧行时只翻墓碑（type/zindex/data 保留旧值），无旧行时写一个空壳墓碑
      const next: ElementRowState = op.kind === 'upsert'
        ? {
            type: op.type,
            version: op.version,
            versionNonce: op.versionNonce,
            zindexKey: op.zindexKey,
            isDeleted: false,
            data: op.data,
          }
        : state
          ? { ...state, version: op.version, versionNonce: op.versionNonce, isDeleted: true }
          : {
              type: op.type,
              version: op.version,
              versionNonce: op.versionNonce,
              zindexKey: '',
              isDeleted: true,
              data: {},
            };
      current.set(op.id, next);
      finalRows.set(op.id, next);
      if (op.kind === 'delete') invalidatedElements.push(op.id);
    }

    opRows.push({
      seq,
      clientId,
      userId,
      guestId,
      op,
      actorName,
      rollbackId,
      summary: description.text,
      summaryKind: description.kind,
      summaryDetail: JSON.stringify(description.fields),
    });

    results.push({
      applied: verdict.apply,
      stale: verdict.stale,
      // 落败时把「当前胜者」原样带回：未提交的任何客户端都不需要这条 op，
      // 只有提交者本地可能还挂着失败版本，需要一次胜者补发才能收敛（P1-6）
      ...(verdict.stale && state ? { winner: winnerOf(state) } : {}),
    });
  }

  if (finalRows.size > 0) {
    const states = [...finalRows.values()];
    await client.query(
      `insert into elements (board_id, element_id, type, version, version_nonce, zindex_key, is_deleted, data, updated_at)
       select $1, u.element_id, u.type, u.version, u.version_nonce, u.zindex_key, u.is_deleted, u.data::jsonb, now()
         from unnest($2::text[], $3::text[], $4::int[], $5::int[], $6::text[], $7::boolean[], $8::text[])
              as u(element_id, type, version, version_nonce, zindex_key, is_deleted, data)
       on conflict (board_id, element_id) do update
         set type = excluded.type,
             version = excluded.version,
             version_nonce = excluded.version_nonce,
             zindex_key = excluded.zindex_key,
             is_deleted = excluded.is_deleted,
             data = excluded.data,
             updated_at = now()`,
      [
        boardId,
        [...finalRows.keys()],
        states.map((state) => state.type),
        states.map((state) => state.version),
        states.map((state) => state.versionNonce),
        states.map((state) => state.zindexKey),
        states.map((state) => state.isDeleted),
        states.map((state) => JSON.stringify(state.data)),
      ],
    );
  }

  // 无论是否被 LWW 覆盖，都追加一行 board_ops（审计/补拉需要）；重复 opId 由唯一约束静默丢弃
  await client.query(
    `insert into board_ops
       (board_id, seq, op_id, client_id, user_id, guest_id, kind, element_id, payload,
        actor_name, rollback_id, summary, summary_kind, summary_detail, batch_id)
     select $1, u.seq, u.op_id, u.client_id, u.user_id::uuid, u.guest_id, u.kind, u.element_id,
            u.payload::jsonb, u.actor_name, u.rollback_id::uuid, u.summary, u.summary_kind,
            u.summary_detail::jsonb, $2::uuid
       from unnest($3::bigint[], $4::text[], $5::text[], $6::text[], $7::text[], $8::text[],
                   $9::text[], $10::text[], $11::text[], $12::text[], $13::text[], $14::text[],
                   $15::text[])
            as u(seq, op_id, client_id, user_id, guest_id, kind, element_id, payload,
                 actor_name, rollback_id, summary, summary_kind, summary_detail)
     on conflict (board_id, op_id) do nothing`,
    [
      boardId,
      batchId,
      opRows.map((row) => row.seq),
      opRows.map((row) => row.op.opId),
      opRows.map((row) => row.clientId),
      opRows.map((row) => row.userId),
      opRows.map((row) => row.guestId),
      opRows.map((row) => row.op.kind),
      opRows.map((row) => row.op.id),
      opRows.map((row) => JSON.stringify(row.op)),
      opRows.map((row) => row.actorName),
      opRows.map((row) => row.rollbackId),
      opRows.map((row) => row.summary),
      opRows.map((row) => row.summaryKind),
      opRows.map((row) => row.summaryDetail),
    ],
  );

  // 一批只写一次水位；seq 在批内递增，取最大值即可
  const maxSeq = inputs.reduce((max, input) => Math.max(max, input.seq), 0);
  await client.query('update boards set last_seq = greatest(last_seq, $2) where id = $1', [boardId, maxSeq]);

  // 元素删除后评论不消失，只标记锚点失效；与 op 同一事务，避免读到「已删但评论仍有效」的中间态
  if (invalidatedElements.length > 0) {
    await client.query(
      `update board_comments
          set anchor_invalidated_at = coalesce(anchor_invalidated_at, now())
        where board_id = $1 and element_id = any($2::text[])
          and anchor_invalidated_at is null`,
      [boardId, [...new Set(invalidatedElements)]],
    );
  }

  return results;
}
