-- ---------------------------------------------------------------
-- 用户公开的本地素材包
--
-- 本地导入包的原图仍留在浏览器 IndexedDB；用户点「公开到素材册」时，
-- 逐张上传到服务端存储，素材册里就能像内置目录项一样被其他用户浏览、添加。
-- `slug` 由服务端按 `pub.<id>` 推导，不单独存列，避免和 catalog 白名单混淆。
-- ---------------------------------------------------------------
create table if not exists library_packs (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references users (id) on delete cascade,
  -- 发布者本机的导入 slug，用于把「我的包」与服务端状态对上
  local_slug   text not null,
  title        text not null check (char_length(title) between 1 and 60),
  author       text not null,
  description  text not null default '',
  kind         text not null default 'sticker' check (kind in ('emoji', 'sticker')),
  tags         text[] not null default '{}',
  formats      text not null default '',
  animated     boolean not null default false,
  asset_count  int not null default 0 check (asset_count between 0 and 5000),
  status       text not null default 'draft' check (status in ('draft', 'published', 'unlisted')),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (owner_id, local_slug)
);

create index if not exists library_packs_public_idx
  on library_packs (status, published_at desc nulls last);

create table if not exists library_pack_assets (
  pack_id     uuid not null references library_packs (id) on delete cascade,
  seq         int not null check (seq between 1 and 5000),
  name        text not null,
  short_name  text not null,
  source_file text not null default '',
  format      text not null check (format in ('png', 'gif', 'webp', 'jpg')),
  width       int not null check (width > 0),
  height      int not null check (height > 0),
  bytes       int not null check (bytes > 0),
  hash        text not null default '',
  frames      int not null default 1,
  duration_ms int not null default 0,
  animated    boolean not null default false,
  storage_key text,
  uploaded_at timestamptz,
  primary key (pack_id, seq)
);

-- 谁添加了这个公开包：卡片上的「被添加次数」= 这里的行数。
create table if not exists library_pack_adds (
  pack_id  uuid not null references library_packs (id) on delete cascade,
  user_id  uuid references users (id) on delete cascade,
  guest_id text,
  added_at timestamptz not null default now(),
  check ((user_id is not null)::int + (guest_id is not null)::int = 1)
);

create unique index if not exists library_pack_adds_user_uidx
  on library_pack_adds (pack_id, user_id) where user_id is not null;
create unique index if not exists library_pack_adds_guest_uidx
  on library_pack_adds (pack_id, guest_id) where guest_id is not null;
