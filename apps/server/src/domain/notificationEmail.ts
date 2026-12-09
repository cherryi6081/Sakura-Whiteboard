import type { NotificationKind } from '@whiteboard/shared';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { sendMail } from '../infra/mail.js';

/**
 * 通知邮件通道（0025）。
 *
 * 复用 `infra/mail`（与找回密码 / 邮箱验证同一条 SMTP 通道），并做两级控制：
 * 1. 用户偏好：`notification_preferences.email` 关闭后不再发送；
 * 2. 频率控制：同一用户 + 同一类型，在 `EMAIL_THROTTLE_MS` 窗口内最多一封，
 *    窗口内的后续通知只累加 `suppressed_count`，避免评论刷屏时每来一条就发信。
 *
 * 节流判定抽成纯函数 `shouldSendEmail`，单测不依赖数据库 / Redis；
 * 真正的占用额度用行锁 `for update` 串行化，多实例下也只发一封。
 */

export const EMAIL_THROTTLE_MS = 10 * 60 * 1000;

/** 纯函数：距上次发送不足一个窗口时返回 false。 */
export function shouldSendEmail(
  lastSentAtMs: number | null,
  nowMs: number,
  throttleMs: number = EMAIL_THROTTLE_MS,
): boolean {
  if (lastSentAtMs === null) return true;
  return nowMs - lastSentAtMs >= throttleMs;
}

export type EmailDelivery = 'sent' | 'skipped' | 'throttled' | 'failed';

type RecipientRow = {
  email: string | null;
  display_name: string;
  email_enabled: boolean | null;
};

/**
 * 给通知收件人发一封邮件。返回投递结果，内部吞掉所有异常：
 * 通知本身已经落库，邮件失败不能反向影响业务请求。
 */
export async function sendNotificationEmail(input: {
  userId: string;
  kind: NotificationKind;
  subject: string;
  text: string;
  now?: number;
}): Promise<EmailDelivery> {
  try {
    const { rows } = await pool.query<RecipientRow>(
      `select u.email, u.display_name, p.email as email_enabled
         from users u
         left join notification_preferences p
           on p.user_id = u.id and p.kind = $2
        where u.id = $1 and u.status = 'active'`,
      [input.userId, input.kind],
    );
    const recipient = rows[0];
    if (!recipient?.email) return 'skipped';
    if (recipient.email_enabled === false) return 'skipped';

    const now = input.now ?? Date.now();
    const claimed = await claimEmailSlot(input.userId, input.kind, now);
    if (!claimed) return 'throttled';

    await sendMail({ to: recipient.email, subject: input.subject, text: input.text });
    return 'sent';
  } catch (err) {
    logger.warn(
      { err: err instanceof Error ? err.message : String(err), userId: input.userId, kind: input.kind },
      'notification email delivery failed',
    );
    return 'failed';
  }
}

/**
 * 原子占用一个邮件发送额度。
 * - 首次：插入一行，放行；
 * - 窗口内：`suppressed_count + 1`，拒绝；
 * - 窗口外：刷新 `last_sent_at`，放行。
 */
export async function claimEmailSlot(userId: string, kind: NotificationKind, nowMs: number): Promise<boolean> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const { rows } = await client.query<{ last_sent_at: Date; suppressed_count: number }>(
      'select last_sent_at, suppressed_count from notification_email_throttle where user_id = $1 and kind = $2 for update',
      [userId, kind],
    );
    const row = rows[0];

    if (!row) {
      await client.query(
        'insert into notification_email_throttle (user_id, kind, last_sent_at, suppressed_count) values ($1, $2, to_timestamp($3 / 1000.0), 0)',
        [userId, kind, nowMs],
      );
      await client.query('commit');
      return true;
    }

    if (!shouldSendEmail(row.last_sent_at.getTime(), nowMs)) {
      await client.query(
        'update notification_email_throttle set suppressed_count = suppressed_count + 1 where user_id = $1 and kind = $2',
        [userId, kind],
      );
      await client.query('commit');
      return false;
    }

    await client.query(
      'update notification_email_throttle set last_sent_at = to_timestamp($3 / 1000.0), suppressed_count = 0 where user_id = $1 and kind = $2',
      [userId, kind, nowMs],
    );
    await client.query('commit');
    return true;
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
