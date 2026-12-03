-- ---------------------------------------------------------------
-- 素材库目录项的「添加到内置」记录
--
-- 原图仍是应用静态资源（public/handbook/<slug>/），这里只存引用：
-- - 登录用户：永久归属账号，换设备登录后按 user_id 拉回；
-- - 游客：按签名 wb_gid 归属，expires_at 到期后由 guestGc 清理。
-- ---------------------------------------------------------------
create table if not exists user_library_themes (
  user_id    uuid not null references users (id) on delete cascade,
  theme_slug text not null,
  added_at   timestamptz not null default now(),
  primary key (user_id, theme_slug)
);

create index if not exists user_library_themes_user_idx
  on user_library_themes (user_id, added_at desc);

create table if not exists guest_library_themes (
  guest_id   text not null,
  theme_slug text not null,
  added_at   timestamptz not null default now(),
  expires_at timestamptz not null,
  primary key (guest_id, theme_slug)
);

create index if not exists guest_library_themes_expiry_idx
  on guest_library_themes (expires_at);
