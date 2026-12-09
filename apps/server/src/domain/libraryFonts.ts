import { pool } from '../infra/db.js';

/**
 * 游客「添加到账号」字体记录的到期清理。
 *
 * 与游客板、游客素材包同一保留期，由 guestGc 每日任务一起执行；
 * 字体文件是应用静态资源，这里只删引用行。
 */
export async function purgeExpiredGuestLibraryFonts(): Promise<number> {
  const { rowCount } = await pool.query('delete from guest_library_fonts where expires_at <= now()');
  return rowCount ?? 0;
}

/** dry-run 报告用：当前已过期待清理的行数。 */
export async function countExpiredGuestLibraryFonts(): Promise<number> {
  const { rows } = await pool.query<{ count: string }>(
    'select count(*)::text as count from guest_library_fonts where expires_at <= now()',
  );
  return Number(rows[0]?.count ?? 0);
}
