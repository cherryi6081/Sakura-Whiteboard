-- 0024: 白板版本历史与回滚
--
-- 背景：`board_ops` 已经逐条记录了元素级改动（seq / user_id / guest_id），
-- 但作者昵称只存在 users 表里：账号改名、注销后历史就失去可读的作者信息。
-- 这里在写 op 时冗余一份 `actor_name`，让历史列表与元素追溯不依赖用户表的当前状态。
--
-- `rollback_id` 把「回滚」批量产生的一批 op 串到同一条 `board_rollbacks` 记录上：
-- 板级历史列表只展示回滚事件本身（不展开成 N 条元素改动），按元素追溯时仍能看到
-- 「这个元素是被哪次回滚改的」。
--
-- 查询性能：
-- - 板级历史按 `(board_id, seq desc)` 走主键，不需要新索引；
-- - 「这个元素被谁在什么时候改过」按 `(board_id, element_id, seq desc)`，新增索引；
-- - `board_rollbacks` 按 `(board_id, restored_seq desc)` 与 op 时间轴对齐分页。

alter table board_ops add column if not exists actor_name text;
alter table board_ops add column if not exists rollback_id uuid;

create index if not exists board_ops_board_element_seq_idx
  on board_ops (board_id, element_id, seq desc);

create table if not exists board_rollbacks (
  id             uuid primary key default gen_random_uuid(),
  board_id       text not null references boards (id) on delete cascade,
  -- 用户选择的时间点（恢复到 seq <= target_seq 的状态）
  target_seq     bigint not null check (target_seq > 0),
  -- 回滚完成后板的 seq 水位，与 board_ops.seq 同一条时间轴，供历史分页排序
  restored_seq   bigint not null check (restored_seq >= 0),
  actor_user_id  uuid references users (id) on delete set null,
  actor_guest_id text,
  actor_name     text not null,
  -- 实际被改写的元素数；0 表示恢复到与当前一致的状态
  change_count   integer not null default 0 check (change_count >= 0),
  created_at     timestamptz not null default now()
);

create index if not exists board_rollbacks_board_seq_idx
  on board_rollbacks (board_id, restored_seq desc, created_at desc);
