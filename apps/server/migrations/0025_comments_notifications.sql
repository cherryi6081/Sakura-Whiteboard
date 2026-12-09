-- 画布评论 / 批注 + 通知中心（0025）。
--
-- 1. `board_comments`：评论与回复共用一张表；回复通过 `root_id` 归到同一条串。
--    锚点分两类：
--      - `element`：记住元素 id + 相对偏移，元素移动后前端按实时元素位置重算坐标；
--      - `point`：固定场景坐标。
--    元素被删除时**不删评论**，只把 `anchor_invalidated_at` 置位（由 op 落库管道触发）。
-- 2. `notifications`：站内通知；`target_url` 是可直接跳转的相对地址。
-- 3. `notification_preferences`：用户按类型关闭站内 / 邮件通知；无行 = 默认开启。
-- 4. `notification_email_throttle`：邮件频率控制（同一用户同一类型一个窗口内最多一封）。
--
-- 分享能力位扩展：只读链接默认带上 `comment`。历史行在这里统一补齐，
-- 保证已发出的只读链接升级后也能看评论并回复（不再只能「只看」）。

alter table share_links
  add column if not exists capabilities text[] not null default '{view}';

update share_links
   set capabilities = array_append(capabilities, 'comment')
 where not ('comment' = any (capabilities));

-- ---------------------------------------------------------------
-- 评论 / 回复
-- ---------------------------------------------------------------
create table if not exists board_comments (
  id                    uuid primary key default gen_random_uuid(),
  board_id              text not null references boards (id) on delete cascade,
  parent_id             uuid references board_comments (id) on delete cascade,
  -- 同一串的根评论 id；根评论的 root_id = 自身 id
  root_id               uuid,
  anchor_type           text not null check (anchor_type in ('element', 'point')),
  element_id            text,
  -- 最近一次已知的场景坐标（元素锚点用于元素被删后的兜底展示）
  anchor_x              double precision not null,
  anchor_y              double precision not null,
  -- 元素锚点的相对偏移（相对元素左上角）；点锚点为 null
  offset_x              double precision,
  offset_y              double precision,
  body                  text not null check (char_length(btrim(body)) between 1 and 2000),
  author_user_id        uuid references users (id) on delete set null,
  author_guest_id       text,
  author_name           text not null,
  -- 被 @ 的用户 id（服务端按昵称解析后落库，便于审计）
  mentions              uuid[] not null default '{}',
  anchor_invalidated_at timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint board_comments_anchor_chk check (
    (anchor_type = 'element' and element_id is not null)
    or (anchor_type = 'point' and element_id is null)
  ),
  constraint board_comments_author_chk check (
    author_user_id is not null or author_guest_id is not null
  )
);

create index if not exists board_comments_board_created_idx
  on board_comments (board_id, created_at asc);
create index if not exists board_comments_board_root_idx
  on board_comments (board_id, root_id);
create index if not exists board_comments_element_idx
  on board_comments (board_id, element_id)
  where element_id is not null;
create index if not exists board_comments_parent_idx
  on board_comments (board_id, parent_id)
  where parent_id is not null;

-- ---------------------------------------------------------------
-- 站内通知
-- ---------------------------------------------------------------
create table if not exists notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users (id) on delete cascade,
  kind        text not null check (kind in (
    'comment', 'reply', 'mention', 'board_invite', 'space_invite',
    'edit_request', 'permission_change'
  )),
  board_id    text references boards (id) on delete cascade,
  space_id    text references spaces (id) on delete set null,
  -- 来源展示快照：板 / 空间被改名后仍保留当时语境
  board_title text,
  space_name  text,
  actor_name  text,
  title       text not null,
  body        text,
  snippet     text,
  target_url  text not null,
  payload     jsonb not null default '{}'::jsonb,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on notifications (user_id, created_at desc, id desc);
create index if not exists notifications_user_unread_idx
  on notifications (user_id, created_at desc)
  where read_at is null;

-- ---------------------------------------------------------------
-- 通知偏好（按类型；无行 = 站内 + 邮件都开）
-- ---------------------------------------------------------------
create table if not exists notification_preferences (
  user_id    uuid not null references users (id) on delete cascade,
  kind       text not null check (kind in (
    'comment', 'reply', 'mention', 'board_invite', 'space_invite',
    'edit_request', 'permission_change'
  )),
  in_app     boolean not null default true,
  email      boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);

-- ---------------------------------------------------------------
-- 邮件节流：同一用户 + 同一类型，一个窗口内最多一封
-- ---------------------------------------------------------------
create table if not exists notification_email_throttle (
  user_id          uuid not null references users (id) on delete cascade,
  kind             text not null,
  last_sent_at     timestamptz not null default now(),
  suppressed_count integer not null default 0,
  primary key (user_id, kind)
);
