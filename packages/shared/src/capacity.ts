/**
 * 历史游客容量（**已不再用于限制建板**）。
 *
 * 游客现在每人只有一块独立草稿板（`domain/guestDraft.ts`），
 * 12 块 / 24h 3 块这两条规则不再生效。常量暂时保留，
 * 供历史游客板（只有 `owner_guest_id`、无 `owner_id`）的兼容逻辑与审计文案引用；
 * 新代码不要再用它们限制匿名建板。
 */
export const BOARD_CAPACITY = 12;

/** 见 `BOARD_CAPACITY`：历史常量，游客不再有 24h 建板频率限制。 */
export const GUEST_BOARDS_PER_24H = 3;
