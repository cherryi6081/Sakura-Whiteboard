import { sceneFontManifest, type SceneFontRef } from '@whiteboard/shared';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { snapshotContentSignature } from './boardHistory.js';

/** 每累计这么多条 op 落一份快照；与客户端 resyncThreshold（500）错开一个量级 */
export const SNAPSHOT_OP_INTERVAL = 100;
/**
 * 每块板保留最近几份。
 *
 * 0001 时只服务加载、留 5 份够用；0024 起快照同时是用户可见的「自动保存点」，
 * 也是回滚重放的起点。保留 20 份（约 2000 条 op）让回滚不必频繁从空板重放，
 * 又不至于让整板 JSON 副本无限增长。
 */
export const SNAPSHOT_KEEP = 20;

export type BoardSnapshot = {
  seq: number;
  elements: Record<string, unknown>[];
  /**
   * 快照里文本元素实际引用的字体 id → slug。
   *
   * 只存这层映射而不是字形：换账号/换机器打开时，客户端据此把这些字体按
   * 画板级地址注册进画布，不再要求对方先把字体「添加到账号」。
   * 老快照没有该字段时由读取方按元素现算，保持向后兼容。
   */
  fonts: SceneFontRef[];
};

type ElementRow = {
  element_id: string;
  version: string;
  version_nonce: string;
  zindex_key: string;
  data: Record<string, unknown>;
};

/** 同一块板在同一实例内只允许一个快照任务在跑，避免并发写同一份 state */
const inFlight = new Set<string>();

/**
 * 写一份当前状态的快照。
 *
 * 先读 `boards.last_seq` 再读元素：元素表只会被更新的 op 覆盖，因此快照里最多多出几条
 * `seq` 之后的改动，客户端按 seq 补拉时会用 LWW 重放，结果一致；
 * 反过来先读元素再读水位，才可能出现"缺 op"的错误快照。
 */
export async function takeSnapshot(boardId: string): Promise<number | null> {
  if (inFlight.has(boardId)) return null;
  inFlight.add(boardId);
  try {
    const { rows: boardRows } = await pool.query<{ last_seq: string }>(
      'select last_seq from boards where id = $1',
      [boardId],
    );
    const seq = Number(boardRows[0]?.last_seq ?? 0);
    if (seq <= 0) return null;

    const { rows } = await pool.query<ElementRow>(
      `select element_id, version, version_nonce, zindex_key, data
         from elements
        where board_id = $1 and is_deleted = false
        order by zindex_key asc, element_id asc`,
      [boardId],
    );
    const elements = rows.map((row) => ({
      ...row.data,
      id: row.element_id,
      version: Number(row.version),
      versionNonce: Number(row.version_nonce),
      // 0024：回滚重放需要知道当时的 z 序；老快照没有该字段，调用方用当前值兜底
      zindexKey: row.zindex_key ?? '',
      isDeleted: false,
    }));
    // 字体映射与元素同一次落盘：只多一个很小的数组，不额外读表，也不影响 op 主链路
    const fonts = sceneFontManifest(elements);

    // 与上一个保存点比较：只看上一份快照落库的内容签名，不再把整板 JSON 读回来逐元素比较
    // （5k 元素时那份比较要 68ms）。签名相同说明元素没被任何 op 改写过，跳过；
    // 0032 之前的老快照没有签名，无法比较，照常写一份。
    const previous = await pool.query<{ content_sig: string | null }>(
      'select content_sig from board_snapshots where board_id = $1 order by seq desc limit 1',
      [boardId],
    );
    const signature = snapshotContentSignature(elements);
    const previousSignature = previous.rows[0]?.content_sig;
    if (previousSignature && previousSignature === signature) return null;

    await pool.query(
      `insert into board_snapshots (board_id, seq, state, element_count, content_sig)
       values ($1, $2, $3::jsonb, $4, $5)
       on conflict (board_id, seq) do nothing`,
      [boardId, seq, JSON.stringify({ elements, fonts }), elements.length, signature],
    );
    // 只留最近 SNAPSHOT_KEEP 份：老的压缩点没有补拉价值，留着只会拖慢 max(seq) 查询。
    // 但归档边界快照（0029）必须一直保留：它是「最早可回滚版本」的重放起点。
    await pool.query(
      // 两个分支各自带 order by / limit，union 时必须加括号，否则 PG 解析报错
      `delete from board_snapshots
        where board_id = $1
          and seq not in (
            (select seq from board_snapshots where board_id = $1 order by seq desc limit $2)
            union
            (select archived_through_seq from board_archive_state where board_id = $1)
          )`,
      [boardId, SNAPSHOT_KEEP],
    );
    return seq;
  } finally {
    inFlight.delete(boardId);
  }
}

/** 累计 op 数达到间隔才落快照；差值同时覆盖多实例各自的批量提交 */
export async function maybeSnapshotBoard(boardId: string, lastSeq: number): Promise<void> {
  if (lastSeq - (await latestSnapshotSeq(boardId)) < SNAPSHOT_OP_INTERVAL) return;
  await takeSnapshot(boardId);
}

/**
 * 最新一份快照的 seq（没有快照时为 0）。
 *
 * 读路径只关心「快照有没有落后」时先看这一列就够了：以前是 `select seq, state`
 * 把整板 JSON 读回来再比较，快照落后（清空类批量 delete 之后很常见）时那份
 * 读回的数据完全白读。现在先判 seq，命中新鲜才按 seq 取 state。
 */
export async function latestSnapshotSeq(boardId: string): Promise<number> {
  const { rows } = await pool.query<{ seq: string | number }>(
    'select coalesce(max(seq), 0) as seq from board_snapshots where board_id = $1',
    [boardId],
  );
  return Number(rows[0]?.seq ?? 0);
}

/** 读指定 seq 的那份快照；不存在返回 null，由调用方回退到现算。 */
export async function snapshotAtSeq(boardId: string, seq: number): Promise<BoardSnapshot | null> {
  const { rows } = await pool.query<{
    seq: string;
    state: { elements?: Record<string, unknown>[]; fonts?: SceneFontRef[] };
  }>('select seq, state from board_snapshots where board_id = $1 and seq = $2', [boardId, seq]);
  const row = rows[0];
  if (!row) return null;
  const elements = Array.isArray(row.state?.elements) ? row.state.elements : [];
  // 0022 之前落的老快照没有 fonts：按元素现算，客户端拿到的字段形状保持一致
  const fonts = Array.isArray(row.state?.fonts) ? row.state.fonts : sceneFontManifest(elements);
  return { seq: Number(row.seq), elements, fonts };
}

/** 快照写入失败只影响读路径的性能，不能把写 op 的主链路带崩。 */
export function scheduleSnapshot(boardId: string, lastSeq: number): void {
  void maybeSnapshotBoard(boardId, lastSeq).catch((err: unknown) => {
    logger.warn({ boardId, err: err instanceof Error ? err.message : String(err) }, 'snapshot failed');
  });
}
