import { pool } from '../infra/db.js';

/**
 * 游客「添加到内置」记录的到期清理。
 *
 * 与游客板同一套保留期（GUEST_BOARD_RETENTION_DAYS），由 guestGc 每日任务
 * 一起执行；这里只删引用行，原图是应用静态资源，不涉及对象存储。
 */
export async function purgeExpiredGuestLibraryThemes(): Promise<number> {
  // 游客收藏的公开包计数随游客记录一起过期；先清 add 行，再删收藏行。
  await pool.query(
    `delete from library_pack_adds a
      where a.guest_id is not null
        and not exists (
          select 1 from guest_library_themes g
           where g.guest_id = a.guest_id and g.expires_at > now()
        )`,
  );
  const { rowCount } = await pool.query('delete from guest_library_themes where expires_at <= now()');
  return rowCount ?? 0;
}

/** dry-run 报告用：当前已过期待清理的行数。 */
export async function countExpiredGuestLibraryThemes(): Promise<number> {
  const { rows } = await pool.query<{ count: string }>(
    'select count(*)::text as count from guest_library_themes where expires_at <= now()',
  );
  return Number(rows[0]?.count ?? 0);
}
