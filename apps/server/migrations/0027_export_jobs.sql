-- ---------------------------------------------------------------
-- 0027：异步导出任务（按 Frame 分页 / 大板分块）
--
-- 背景：PDF 目前由客户端渲染 PNG、服务端封装，单张 PNG 受 24MP 解码上限；
-- 大板或按 Frame 分页时改为「客户端分页/分块渲染 → 提交任务 → 服务端异步组装」，
-- 提交后可以离开页面，之后凭任务 id 取回结果。
--
-- 结果字节直接存 bytea：导出是一次性产物，24h 后由创建任务时顺带清理；
-- 这样多实例部署不依赖某台机器的本地磁盘，也不需要把导出文件混进图片资产命名空间。
-- ---------------------------------------------------------------

create table if not exists export_jobs (
  id               uuid primary key default gen_random_uuid(),
  board_id         text not null references boards (id) on delete cascade,
  format           text not null check (format in ('pdf', 'pptx')),
  scope            text not null default 'canvas' check (scope in ('canvas', 'frames')),
  status           text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  progress         integer not null default 0 check (progress between 0 and 100),
  page_count       integer not null default 0 check (page_count >= 0),
  file_name        text not null,
  mime_type        text not null,
  result_bytes     bytea,
  result_size      integer,
  error_code       text,
  error_message    text,
  created_by_user  uuid references users (id) on delete set null,
  created_by_guest text,
  share_link_id    uuid references share_links (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  expires_at       timestamptz not null
);

create index if not exists export_jobs_board_idx on export_jobs (board_id, created_at desc);
create index if not exists export_jobs_expiry_idx on export_jobs (expires_at);

comment on table export_jobs is '异步导出任务：按 Frame 分页 / 大板分块后的 PDF、PPTX 组装结果（24h 自动过期）';
