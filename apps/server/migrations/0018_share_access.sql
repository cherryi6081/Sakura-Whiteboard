-- 分享链接升级为“可吊销的授权会话”（M5-3）。
--
-- 1. `capabilities`：能力位，替代单一 read/edit 判定；旧行按原 permission 回填，
--    保证已发出的链接行为不变（edit 仍可编辑/复制/导出/下载，read 仅可看）。
-- 2. `password_hash`：可选访问密码（argon2id），空表示不需要密码。
-- 3. `last_used_*`：最近一次成功换取分享会话的来源，供列表页展示异常来源。
-- 4. `share_access_log`：访问审计（换取会话 / 拒绝 / 下载 / 复制 / 导出）。

alter table share_links add column if not exists capabilities text[] not null default '{view}';
alter table share_links add column if not exists password_hash text;
alter table share_links add column if not exists last_used_at timestamptz;
alter table share_links add column if not exists last_used_ip text;
alter table share_links add column if not exists last_used_ua text;

-- 历史数据回填：只有仍是默认值的 edit 链接需要提升为完整能力位。
-- read 链接保持 '{view}'，这是本次收窄的预期结果。
update share_links
   set capabilities = array['view', 'edit', 'copy', 'export', 'download']::text[]
 where permission = 'edit'
   and capabilities = array['view']::text[];

create table if not exists share_access_log (
  id         bigserial primary key,
  link_id    uuid references share_links (id) on delete set null,
  board_id   text not null,
  token_hash text,
  session_id text,
  action     text not null,
  outcome    text not null,
  ip         text,
  user_agent text,
  detail     jsonb,
  created_at timestamptz not null default now()
);

create index if not exists share_access_log_link_idx on share_access_log (link_id, created_at desc);
create index if not exists share_access_log_board_idx on share_access_log (board_id, created_at desc);
