import '../load-env.js';
import { sceneFontManifest } from '@whiteboard/shared';
import { config } from '../config.js';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { HISTORY_ARCHIVE_HOUR, HISTORY_ARCHIVE_MINUTE } from '../domain/retention.js';
import { snapshotContentSignature, snapshotElementsFromState } from '../domain/boardHistory.js';
import { reconstructBoardAt } from '../domain/boardHistoryStore.js';
import {
  planArchiveBoundary,
  type ArchiveAuthorSummary,
} from '../domain/boardHistoryArchivePolicy.js';
import { startDailyJob } from './dailySchedule.js';
import { withJobLock } from './jobLock.js';
import { hasRunToday, markRunCompleted } from './jobRuns.js';

/**
 * 版本历史压缩归档（0029）。
 *
 * 对每块板算出**归档边界**：保留最近 `keepOps` 条 op 与最近 `retentionDays` 天的 op，
 * 两者任一被超过时，把更旧的部分：
 *   1. 先在边界 seq 落一份快照（回滚重放的新起点，且不会被常规快照清理删掉）；
 *   2. 把原始 op 从 `board_ops` 移入 `board_ops_archive`；
 *   3. 写一条 `board_archive_records` 摘要（范围 / 条数 / 作者分布）。
 *
 * 幂等与并发：
 * - 整个板的归档在同一个事务里完成，事务开头取板级 advisory xact lock
 *   （与 op 写入、回滚同一个 key），同一块板不会被两个实例同时归档；
 * - 计划边界的纯函数在 `throughSeq <= archivedThroughSeq` 时返回 null，
 *   重复执行不会重复移档；
 * - 每日任务外层再包 `withJobLock`，滚动发布时也只会有一个副本真正跑一轮。
 */

export type BoardArchiveOptions = {
  apply?: boolean;
  keepOps?: number;
  retentionDays?: number;
};

export type BoardArchiveResult = {
  boardId: string;
  mode: 'apply' | 'dry-run';
  /** 本次归档覆盖到该 seq（含）；0 表示没有归档 */
  throughSeq: number;
  fromSeq: number | null;
  toSeq: number | null;
  opCount: number;
  authorCount: number;
  /** 没有执行的原因 */
  skipped: 'below-threshold' | 'already-archived' | null;
  error?: string;
};

export type BoardArchiveSummary = {
  mode: 'apply' | 'dry-run';
  keepOps: number;
  retentionDays: number;
  generatedAt: string;
  boards: number;
  archived: number;
  archivedOps: number;
  failed: number;
  results: BoardArchiveResult[];
};

const MIN_KEEP_OPS = 100;
const MAX_KEEP_OPS = 200_000;

function resolveOptions(options: BoardArchiveOptions) {
  const keepOps = options.keepOps ?? config.HISTORY_ARCHIVE_KEEP_OPS;
  const retentionDays = options.retentionDays ?? config.HISTORY_ARCHIVE_RETENTION_DAYS;
  if (!Number.isInteger(keepOps) || keepOps < MIN_KEEP_OPS || keepOps > MAX_KEEP_OPS) {
    throw new RangeError(`keepOps 必须是 ${MIN_KEEP_OPS}..${MAX_KEEP_OPS} 的整数`);
  }
  if (!Number.isInteger(retentionDays) || retentionDays < 0 || retentionDays > 3_650) {
    throw new RangeError('retentionDays 必须是 0..3650 的整数');
  }
  return { apply: options.apply === true, keepOps, retentionDays };
}

/** 归档单块板；`apply:false` 只报告计划，不改任何表。 */
export async function archiveBoardHistory(
  boardId: string,
  options: BoardArchiveOptions = {},
): Promise<BoardArchiveResult> {
  const { apply, keepOps, retentionDays } = resolveOptions(options);
  const client = await pool.connect();

  try {
    await client.query('begin');
    // 与 op 写入 / 回滚共用同一把板级锁：归档期间不会插入边界之前的 op
    await client.query('select pg_advisory_xact_lock(hashtextextended($1, 0))', [boardId]);

    const state = await client.query<{ archived_through_seq: string }>(
      'select archived_through_seq from board_archive_state where board_id = $1',
      [boardId],
    );
    const archivedThroughSeq = Number(state.rows[0]?.archived_through_seq ?? 0);

    const stats = await client.query<{ total: string }>(
      'select count(*)::text as total from board_ops where board_id = $1',
      [boardId],
    );
    const totalOps = Number(stats.rows[0]?.total ?? 0);

    let countCutoffSeq: number | null = null;
    if (totalOps > keepOps) {
      const cutoff = await client.query<{ seq: string }>(
        'select seq from board_ops where board_id = $1 order by seq desc offset $2 limit 1',
        [boardId, keepOps],
      );
      countCutoffSeq = cutoff.rows[0] ? Number(cutoff.rows[0].seq) : null;
    }

    let timeCutoffSeq: number | null = null;
    if (retentionDays > 0) {
      const cutoff = await client.query<{ seq: string | null }>(
        `select max(seq)::text as seq
           from board_ops
          where board_id = $1
            and created_at < now() - make_interval(days => $2::int)`,
        [boardId, retentionDays],
      );
      timeCutoffSeq = cutoff.rows[0]?.seq ? Number(cutoff.rows[0].seq) : null;
    }

    const plan = planArchiveBoundary({
      totalOps,
      countCutoffSeq,
      timeCutoffSeq,
      archivedThroughSeq,
    });

    if (!plan) {
      await client.query('rollback');
      return {
        boardId,
        mode: apply ? 'apply' : 'dry-run',
        throughSeq: 0,
        fromSeq: null,
        toSeq: null,
        opCount: 0,
        authorCount: 0,
        // 已经归档过、当前又没有新的超阈值 op：视为已归档，避免重复搬运
        skipped:
          countCutoffSeq === null && timeCutoffSeq === null && archivedThroughSeq === 0
            ? 'below-threshold'
            : 'already-archived',
      };
    }

    const range = await client.query<{
      op_count: string;
      from_seq: string | null;
      to_seq: string | null;
      first_op_at: Date | null;
      last_op_at: Date | null;
    }>(
      `select count(*)::text as op_count,
              min(seq)::text as from_seq,
              max(seq)::text as to_seq,
              min(created_at) as first_op_at,
              max(created_at) as last_op_at
         from board_ops
        where board_id = $1 and seq > $2 and seq <= $3`,
      [boardId, archivedThroughSeq, plan.throughSeq],
    );
    const rangeRow = range.rows[0];
    const opCount = Number(rangeRow?.op_count ?? 0);
    const fromSeq = rangeRow?.from_seq ? Number(rangeRow.from_seq) : null;
    const toSeq = rangeRow?.to_seq ? Number(rangeRow.to_seq) : null;
    const firstOpAt = rangeRow?.first_op_at ?? null;
    const lastOpAt = rangeRow?.last_op_at ?? null;

    if (opCount <= 0 || fromSeq === null || toSeq === null) {
      await client.query('rollback');
      return {
        boardId,
        mode: apply ? 'apply' : 'dry-run',
        throughSeq: plan.throughSeq,
        fromSeq: null,
        toSeq: null,
        opCount: 0,
        authorCount: 0,
        skipped: 'already-archived',
      };
    }

    const authors = await client.query<ArchiveAuthorSummary>(
      `select coalesce(o.actor_name, u.display_name,
                       case when o.guest_id like 'system:%' then '系统' else '游客' end) as name,
              count(*)::int as count
         from board_ops o
         left join users u on u.id = o.user_id
        where o.board_id = $1 and o.seq > $2 and o.seq <= $3
        group by 1
        order by count desc, name asc
        limit 20`,
      [boardId, archivedThroughSeq, plan.throughSeq],
    );
    const authorCountResult = await client.query<{ count: string }>(
      `select count(distinct coalesce(o.actor_name, u.display_name,
                       case when o.guest_id like 'system:%' then '系统' else '游客' end))::text as count
         from board_ops o
         left join users u on u.id = o.user_id
        where o.board_id = $1 and o.seq > $2 and o.seq <= $3`,
      [boardId, archivedThroughSeq, plan.throughSeq],
    );
    const authorCount = Number(authorCountResult.rows[0]?.count ?? 0);

    if (!apply) {
      await client.query('rollback');
      return {
        boardId,
        mode: 'dry-run',
        throughSeq: plan.throughSeq,
        fromSeq,
        toSeq,
        opCount,
        authorCount,
        skipped: null,
      };
    }

    // 边界快照：先重放到边界，再固化成快照；回滚从这里继续，不再依赖已归档的 op
    const boundary = await reconstructBoardAt(boardId, plan.throughSeq, client);
    const elements = snapshotElementsFromState(boundary.visible);
    await client.query(
      `insert into board_snapshots (board_id, seq, state, element_count, content_sig)
       values ($1, $2, $3::jsonb, $4, $5)
       on conflict (board_id, seq) do nothing`,
      [
        boardId,
        plan.throughSeq,
        JSON.stringify({ elements, fonts: sceneFontManifest(elements) }),
        elements.length,
        snapshotContentSignature(elements),
      ],
    );

    const moved = await client.query<{ seq: string }>(
      `with moved as (
         delete from board_ops
          where board_id = $1 and seq > $2 and seq <= $3
         returning board_id, seq, op_id, client_id, user_id, guest_id, kind,
                   element_id, payload, actor_name, rollback_id, created_at,
                   summary, summary_kind, summary_detail, batch_id
       )
       insert into board_ops_archive
         (board_id, seq, op_id, client_id, user_id, guest_id, kind,
          element_id, payload, actor_name, rollback_id, created_at, archived_at,
          summary, summary_kind, summary_detail, batch_id)
       select board_id, seq, op_id, client_id, user_id, guest_id, kind,
              element_id, payload, actor_name, rollback_id, created_at, now(),
              summary, summary_kind, summary_detail, batch_id
         from moved
       returning seq`,
      [boardId, archivedThroughSeq, plan.throughSeq],
    );

    await client.query(
      `insert into board_archive_records
         (board_id, from_seq, to_seq, op_count, author_count, authors, first_op_at, last_op_at)
       values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
       on conflict (board_id, to_seq) do nothing`,
      [
        boardId,
        fromSeq,
        toSeq,
        moved.rows.length,
        authorCount,
        JSON.stringify(authors.rows),
        firstOpAt,
        lastOpAt,
      ],
    );

    await client.query(
      `insert into board_archive_state
         (board_id, archived_through_seq, archived_op_count, last_run_at, updated_at)
       values ($1, $2, $3, now(), now())
       on conflict (board_id) do update
         set archived_through_seq = greatest(board_archive_state.archived_through_seq, excluded.archived_through_seq),
             archived_op_count = board_archive_state.archived_op_count + excluded.archived_op_count,
             last_run_at = now(),
             updated_at = now()`,
      [boardId, plan.throughSeq, moved.rows.length],
    );

    await client.query('commit');

    logger.info(
      {
        boardId,
        throughSeq: plan.throughSeq,
        fromSeq,
        toSeq,
        opCount: moved.rows.length,
        authorCount,
      },
      'board history archived',
    );

    return {
      boardId,
      mode: 'apply',
      throughSeq: plan.throughSeq,
      fromSeq,
      toSeq,
      opCount: moved.rows.length,
      authorCount,
      skipped: null,
    };
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

/** 扫描所有有 op 的板，逐块归档；单块失败不影响其它板。 */
export async function runBoardHistoryArchive(
  options: BoardArchiveOptions = {},
): Promise<BoardArchiveSummary> {
  const { apply, keepOps, retentionDays } = resolveOptions(options);
  const { rows } = await pool.query<{ board_id: string }>(
    'select distinct board_id from board_ops order by board_id',
  );

  const results: BoardArchiveResult[] = [];
  let archivedOps = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      const result = await archiveBoardHistory(row.board_id, { apply, keepOps, retentionDays });
      results.push(result);
      if (result.skipped === null) archivedOps += result.opCount;
    } catch (err) {
      failed += 1;
      const result: BoardArchiveResult = {
        boardId: row.board_id,
        mode: apply ? 'apply' : 'dry-run',
        throughSeq: 0,
        fromSeq: null,
        toSeq: null,
        opCount: 0,
        authorCount: 0,
        skipped: null,
        error: err instanceof Error ? err.message : String(err),
      };
      results.push(result);
      logger.error({ boardId: row.board_id, err: result.error }, 'board history archive failed');
    }
  }

  return {
    mode: apply ? 'apply' : 'dry-run',
    keepOps,
    retentionDays,
    generatedAt: new Date().toISOString(),
    boards: rows.length,
    archived: results.filter((result) => result.skipped === null && result.opCount > 0).length,
    archivedOps,
    failed,
    results,
  };
}

/** API 进程内每日调度；调用方用 `HISTORY_ARCHIVE_ENABLED` 决定是否注册。 */
export function startBoardHistoryArchive(): () => void {
  return startDailyJob({
    name: 'board-history-archive',
    hour: HISTORY_ARCHIVE_HOUR,
    minute: HISTORY_ARCHIVE_MINUTE,
    run: async () => {
      // 拿到 advisory lock 后再查当天是否已跑，避免滚动发布时两个副本先后进入
      const outcome = await withJobLock('board-history-archive', async () => {
        if (await hasRunToday('board-history-archive')) {
          logger.info({ job: 'board-history-archive' }, 'already ran today, skip');
          return null;
        }
        const summary = await runBoardHistoryArchive({ apply: true });
        await markRunCompleted('board-history-archive');
        return summary;
      });
      if (!outcome.locked || !outcome.result) return;
      const summary = outcome.result;
      logger.info(
        {
          boards: summary.boards,
          archived: summary.archived,
          archivedOps: summary.archivedOps,
          failed: summary.failed,
          keepOps: summary.keepOps,
          retentionDays: summary.retentionDays,
        },
        'board history archive finished',
      );
    },
  });
}

const isDirectRun = Boolean(process.argv[1] && /boardHistoryArchive\.(ts|js)$/.test(process.argv[1]));

if (isDirectRun) {
  const args = process.argv.slice(2);
  const valueOf = (name: string): string | undefined =>
    args.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];
  const parseArg = (name: string, fallback: number): number => {
    const raw = valueOf(name);
    return raw === undefined ? fallback : Number(raw);
  };

  runBoardHistoryArchive({
    apply: args.includes('--apply'),
    keepOps: parseArg('keep-ops', config.HISTORY_ARCHIVE_KEEP_OPS),
    retentionDays: parseArg('retention-days', config.HISTORY_ARCHIVE_RETENTION_DAYS),
  })
    .then((summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (summary.mode === 'dry-run') {
        console.log(
          `\n[history-archive] dry-run：${summary.boards} 块板中 ${summary.archived} 块待归档，` +
            `共 ${summary.archivedOps} 条 op。未改动任何数据；加 --apply 执行归档。`,
        );
      } else {
        console.log(
          `\n[history-archive] apply：${summary.boards} 块板中归档 ${summary.archived} 块、` +
            `移动 ${summary.archivedOps} 条 op，失败 ${summary.failed} 块。`,
        );
      }
    })
    .catch((err) => {
      console.error('[history-archive] 执行失败', err);
      process.exitCode = 1;
    })
    .finally(() => pool.end().catch(() => undefined));
}
