import { pool } from '../infra/db.js';
import { scheduleSnapshot } from '../domain/boardSnapshots.js';
import { writeOpsInTransaction, type PersistOpInput, type PersistOpResult } from './opWriter.js';

/**
 * 一批 op 的落库事务（同一块板、已按提交顺序排好）：
 *
 * 1. 取板级 advisory lock，保证同一块板的元素裁决串行（避免两个实例同时插入同一 (board, element)）；
 * 2. 交给 `writeOpsInTransaction` 做批量写入（一次锁元素 + 一条多值 upsert + 一条多值 insert）；
 * 3. 整批只写一次 `boards.last_seq = GREATEST(...)`，为 Redis `seq` 重建兜底；
 * 4. commit 之后按阈值异步落快照。
 *
 * 批内语义、SQL 口径见 `opWriter.ts` 顶部注释。
 */

export type {
  OpWriteClient,
  PersistOpInput,
  PersistOpResult,
  WinnerElementState,
} from './opWriter.js';

export async function persistOps(inputs: PersistOpInput[]): Promise<PersistOpResult[]> {
  const first = inputs[0];
  if (!first) return [];
  const boardId = first.boardId;
  const client = await pool.connect();

  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(hashtextextended($1, 0))', [boardId]);
    const results = await writeOpsInTransaction(client, inputs);
    await client.query('commit');
    // 累计 op 数到阈值后异步落一份快照；放在 commit 之后，失败也不影响本批写入
    const maxSeq = inputs.reduce((max, input) => Math.max(max, input.seq), 0);
    scheduleSnapshot(boardId, maxSeq);
    return results;
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

/** Redis `seq:` 缺失时用它重建分配器；稳态下每块板只在首次分配时查一次。 */
export async function getBoardLastSeq(boardId: string): Promise<number> {
  const { rows } = await pool.query<{ last_seq: string }>('select last_seq from boards where id = $1', [boardId]);
  return Number(rows[0]?.last_seq ?? 0);
}

export type BoardRow = {
  id: string;
  /** 服务端标题：板内顶栏与导出文件名都以它为准 */
  title: string;
  share_mode: 'private' | 'link_read' | 'link_edit';
  last_seq: number;
  archived_at: Date | null;
  deleted_at: Date | null;
  owner_id: string | null;
  owner_guest_id: string | null;
  /** 归属空间；游客板为 null */
  space_id: string | null;
};

export async function getBoardForJoin(boardId: string): Promise<BoardRow | null> {
  const { rows } = await pool.query<{
    id: string;
    title: string;
    share_mode: BoardRow['share_mode'];
    last_seq: string;
    archived_at: Date | null;
    deleted_at: Date | null;
    owner_id: string | null;
    owner_guest_id: string | null;
    space_id: string | null;
  }>(
    'select id, title, share_mode, last_seq, archived_at, deleted_at, owner_id, owner_guest_id, space_id from boards where id = $1',
    [boardId],
  );

  const row = rows[0];
  if (!row) return null;
  return { ...row, last_seq: Number(row.last_seq) };
}
