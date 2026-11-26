import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';

/**
 * 分享访问审计（M5-3）。
 *
 * 只记录与“授权判定”相关的事件，避免把每一次画布请求都写进库：
 * - `session`：token 换会话（成功 / 需要密码 / 密码错误 / 链接无效）
 * - `asset_url`：签发图片地址（original / preview）
 * - `copy` / `export`：能力位拒绝或放行
 *
 * 写入一律 fire-and-forget：审计失败不能让业务请求失败。
 */

export type ShareAuditAction = 'session' | 'asset_url' | 'copy' | 'export';

export type ShareAuditOutcome =
  | 'granted'
  | 'denied'
  | 'password_required'
  | 'password_failed'
  | 'original'
  | 'preview';

export type ShareAuditEntry = {
  linkId: string | null;
  boardId: string;
  tokenHash?: string | null;
  sessionId?: string | null;
  action: ShareAuditAction;
  outcome: ShareAuditOutcome;
  ip?: string | null;
  userAgent?: string | null;
  detail?: Record<string, unknown> | null;
};

export function logShareAccess(entry: ShareAuditEntry): void {
  void pool
    .query(
      `insert into share_access_log
         (link_id, board_id, token_hash, session_id, action, outcome, ip, user_agent, detail)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        entry.linkId,
        entry.boardId,
        entry.tokenHash ?? null,
        entry.sessionId ?? null,
        entry.action,
        entry.outcome,
        entry.ip ?? null,
        entry.userAgent ? entry.userAgent.slice(0, 300) : null,
        entry.detail ?? null,
      ],
    )
    .catch((err: unknown) => {
      logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'share audit insert failed');
    });
}

export type ShareAuditSummary = {
  /** 近 24h 被拒绝次数（密码错误 / 能力位拒绝） */
  denied24h: number;
  /** 近 24h 出现过的不同 IP 数 */
  distinctIps24h: number;
  /** 近 24h 图片地址签发次数（original + preview） */
  assetFetches24h: number;
  lastEventAt: string | null;
};

const EMPTY_SUMMARY: ShareAuditSummary = {
  denied24h: 0,
  distinctIps24h: 0,
  assetFetches24h: 0,
  lastEventAt: null,
};

/** 一条 SQL 汇总多个链接，避免列表页 N+1。 */
export async function summarizeShareAccess(linkIds: string[]): Promise<Map<string, ShareAuditSummary>> {
  const result = new Map<string, ShareAuditSummary>();
  if (linkIds.length === 0) return result;

  try {
    const { rows } = await pool.query<{
      link_id: string;
      denied_24h: string;
      distinct_ips_24h: string;
      asset_fetches_24h: string;
      last_event_at: Date | null;
    }>(
      `select link_id,
              count(*) filter (where created_at > now() - interval '24 hours' and outcome = 'denied')::text as denied_24h,
              count(distinct ip) filter (where created_at > now() - interval '24 hours')::text as distinct_ips_24h,
              count(*) filter (where created_at > now() - interval '24 hours' and action = 'asset_url')::text as asset_fetches_24h,
              max(created_at) as last_event_at
         from share_access_log
        where link_id = any($1::uuid[])
        group by link_id`,
      [linkIds],
    );
    for (const row of rows) {
      result.set(row.link_id, {
        denied24h: Number(row.denied_24h),
        distinctIps24h: Number(row.distinct_ips_24h),
        assetFetches24h: Number(row.asset_fetches_24h),
        lastEventAt: row.last_event_at ? row.last_event_at.toISOString() : null,
      });
    }
  } catch (err) {
    logger.warn({ err: err instanceof Error ? err.message : String(err) }, 'share audit summary failed');
  }

  for (const id of linkIds) {
    if (!result.has(id)) result.set(id, { ...EMPTY_SUMMARY });
  }
  return result;
}

/** 判定“异常来源”的展示口径：有拒绝记录，或近 24h 出现 3 个以上不同 IP。 */
export function isAnomalous(summary: ShareAuditSummary): boolean {
  return summary.denied24h > 0 || summary.distinctIps24h >= 3;
}
