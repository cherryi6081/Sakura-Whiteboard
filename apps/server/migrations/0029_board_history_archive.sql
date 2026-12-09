-- 0029: 白板版本历史压缩与归档
--
-- 背景：`board_ops` 是全量审计日志，只增不减；长期高频编辑的板会让这张表无限增长，
-- 拖慢历史分页、元素追溯与回滚重放。这里把「足够旧」的 op 压缩成
-- 「归档边界快照 + 一条摘要记录」，原始 op 移入 `board_ops_archive` 冷表：
--
-- - 历史列表：边界之后仍逐条展示；边界之前用一条 `board_archive_records` 摘要占位，
--   不出现时间轴空洞，摘要里保留时间范围、条数与作者分布；
-- - 元素追溯：查询同时 union 热表与归档表，仍能看到「谁在什么时候改了这个元素」；
-- - 回滚：`board_archive_state.archived_through_seq` 是可回滚的最早 seq；
--   更早的时间点只保留摘要/追溯，不再提供回滚（服务端返回 ARCHIVED_TARGET）。
--
-- 归档边界快照写在 `board_snapshots`（seq = archived_through_seq），
-- 快照清理会额外保留这一份，保证边界及之后的版本始终可还原。

-- ---------------------------------------------------------------
-- 原始 op 冷存储（结构与 board_ops 对齐，额外记录归档时间）
-- ---------------------------------------------------------------
create table if not exists board_ops_archive (
  board_id    text not null references boards (id) on delete cascade,
  seq         bigint not null check (seq > 0),
  op_id       text not null,
  client_id   text not null,
  user_id     uuid references users (id) on delete set null,
  guest_id    text,
  kind        text not null check (kind in ('upsert', 'delete', 'zindex')),
  element_id  text not null,
  payload     jsonb not null default '{}'::jsonb,
  actor_name  text,
  rollback_id uuid,
  created_at  timestamptz not null default now(),
  archived_at timestamptz not null default now(),
  primary key (board_id, seq),
  constraint board_ops_archive_op_id_key unique (board_id, op_id)
);

-- 元素追溯：与热表同一条索引口径
create index if not exists board_ops_archive_board_element_seq_idx
  on board_ops_archive (board_id, element_id, seq desc);

-- 按时间窗口排查/补档
create index if not exists board_ops_archive_board_created_idx
  on board_ops_archive (board_id, created_at);

-- ---------------------------------------------------------------
-- 归档摘要：一条记录覆盖 [from_seq, to_seq] 的原始 op
-- ---------------------------------------------------------------
create table if not exists board_archive_records (
  id           uuid primary key default gen_random_uuid(),
  board_id     text not null references boards (id) on delete cascade,
  from_seq     bigint not null check (from_seq > 0),
  to_seq       bigint not null check (to_seq >= from_seq),
  op_count     integer not null check (op_count > 0),
  author_count integer not null default 0 check (author_count >= 0),
  -- [{ name, count }]，最多保留 20 个作者，避免摘要行过大
  authors      jsonb not null default '[]'::jsonb,
  first_op_at  timestamptz,
  last_op_at   timestamptz,
  created_at   timestamptz not null default now(),
  -- 同一归档边界只允许一条摘要：重复执行（多实例 / 重试）天然幂等
  constraint board_archive_records_board_to_seq_key unique (board_id, to_seq)
);

create index if not exists board_archive_records_board_seq_idx
  on board_archive_records (board_id, to_seq desc);

-- ---------------------------------------------------------------
-- 每块板的归档水位：只要 seq < archived_through_seq 就不可回滚
-- ---------------------------------------------------------------
create table if not exists board_archive_state (
  board_id             text primary key references boards (id) on delete cascade,
  archived_through_seq bigint not null default 0 check (archived_through_seq >= 0),
  archived_op_count    bigint not null default 0 check (archived_op_count >= 0),
  last_run_at          timestamptz,
  updated_at           timestamptz not null default now()
);
