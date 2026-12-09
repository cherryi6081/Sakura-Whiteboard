-- ---------------------------------------------------------------
-- 0023：游客独立草稿板
--
-- 未登录访客不再共用公共临时板 pub_temp_001：每个签名游客（wb_gid）最多拥有
-- 一块自己的草稿板，首次访问时惰性创建，之后按 owner_guest_id 回访同一块。
-- 公共临时板（is_public = true）保持不变，继续作为所有人可访问的演示沙盒。
--
-- 用 is_guest_draft 标记「游客草稿板」，而不是要求 owner_guest_id 全局唯一：
-- 升级前可能存在历史游客板（同一 guest 多块），这些板仍保留给认领流程，
-- 不能被迁移破坏；只把每个游客最近编辑的一块认作草稿板。
-- ---------------------------------------------------------------

alter table boards add column if not exists is_guest_draft boolean not null default false;

-- 每个游客最多认领一块历史板为草稿板：最近编辑的优先
with ranked as (
  select id,
         row_number() over (
           partition by owner_guest_id
           order by last_edited_at desc, created_at desc, id desc
         ) as rn
    from boards
   where owner_guest_id is not null
     and is_public = false
     and deleted_at is null
)
update boards b
   set is_guest_draft = true
  from ranked r
 where b.id = r.id
   and r.rn = 1
   and not b.is_guest_draft;

-- 活跃草稿板同一游客只能有一块；软删后的行不参与唯一约束，
-- 以便 GC 软删到期板后，仍持有同一 cookie 的游客能拿到一块新草稿板。
create unique index if not exists boards_guest_draft_uidx
  on boards (owner_guest_id)
  where owner_guest_id is not null
    and is_guest_draft
    and is_public = false
    and deleted_at is null;

comment on column boards.is_guest_draft is
  '游客独立草稿板标记；每个 owner_guest_id 最多一块活跃草稿板';
