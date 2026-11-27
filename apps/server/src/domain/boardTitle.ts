/**
 * 白板标题规范化与自动改名。
 *
 * 唯一性口径（与数据库部分唯一索引一致）：
 * - 首尾空格去掉；
 * - 连续空白（含换行 / Tab / 全角空格）折叠成一个半角空格；
 * - 大小写不敏感；
 * - 规范化后为空视为「未命名白板」（建板 / 复制），手动改名为空则拒绝。
 */

/** 与 0001_init.sql 的 `char_length(title) between 1 and 80` 保持一致 */
export const BOARD_TITLE_MAX = 80;

/** 展示用标题：trim + 连续空白折叠。 */
export function normalizeBoardTitle(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

/** 唯一性比较键：规范化后再小写。数据库索引使用同一表达式。 */
export function boardTitleKey(raw: string): string {
  return normalizeBoardTitle(raw).toLowerCase();
}

export function uniqueBoardTitle(desired: string, taken: readonly string[]): string {
  const base = normalizeBoardTitle(desired).slice(0, BOARD_TITLE_MAX) || '未命名白板';
  const used = new Set(taken.map(boardTitleKey));
  if (!used.has(boardTitleKey(base))) return base;

  for (let n = 2; n <= 999; n += 1) {
    const suffix = `（${n}）`;
    const candidate = `${base.slice(0, BOARD_TITLE_MAX - suffix.length).trimEnd()}${suffix}`;
    if (!used.has(boardTitleKey(candidate))) return candidate;
  }

  // 极端情况下（同名 999 块）退回时间戳后缀，仍然保证不重名且不超长
  const suffix = `（${Date.now().toString(36)}）`;
  return `${base.slice(0, BOARD_TITLE_MAX - suffix.length).trimEnd()}${suffix}`;
}

