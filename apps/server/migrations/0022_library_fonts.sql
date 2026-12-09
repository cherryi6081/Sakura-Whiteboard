-- ---------------------------------------------------------------
-- 素材册字体的「添加到账号」记录
--
-- 字体文件仍是应用静态资源（上传后由前端的 LIBRARY_FONTS 指向），这里只存引用：
-- - 登录用户：永久归属账号，换设备登录后按 user_id 拉回；
-- - 游客：按签名 wb_gid 归属，expires_at 到期后由 guestGc 清理。
-- ---------------------------------------------------------------
create table if not exists user_library_fonts (
  user_id   uuid not null references users (id) on delete cascade,
  font_slug text not null,
  added_at  timestamptz not null default now(),
  primary key (user_id, font_slug)
);

create index if not exists user_library_fonts_user_idx
  on user_library_fonts (user_id, added_at desc);

create table if not exists guest_library_fonts (
  guest_id   text not null,
  font_slug  text not null,
  added_at   timestamptz not null default now(),
  expires_at timestamptz not null,
  primary key (guest_id, font_slug)
);

create index if not exists guest_library_fonts_expiry_idx
  on guest_library_fonts (expires_at);
