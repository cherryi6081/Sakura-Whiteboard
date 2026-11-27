-- 0019：账户内白板标题唯一（非空 + 规范化）
--
-- 唯一性口径：
--   owner_id 相同、deleted_at is null、lower(btrim(regexp_replace(title, '\s+', ' ', 'g'))) 相同
-- 即：首尾空格去掉、连续空白折叠、大小写不敏感。游客板 / 公共板 owner_id 为 null，不参与。
--
-- 存量重名处理（非破坏性）：
--   同一 owner 的同一规范化标题，按 created_at、id 排序保留最早一行原标题；
--   其余行依次改为「原名（2）」「原名（3）」…，并避开该 owner 已有标题与 80 字上限。
--   只改 title，不删除、不改 id / 内容 / 归属 / 收藏。

-- 留痕：本迁移改过名的板，便于用户核对 / 按需再改回（不影响业务表）
create table if not exists board_title_renames_0019 (
  board_id text primary key,
  owner_id text,
  old_title text not null,
  new_title text not null,
  renamed_at timestamptz not null default now()
);

do $$
declare
  grp record;
  dup record;
  base text;
  suffix text;
  candidate text;
  n int;
begin
  for grp in
    select owner_id, lower(btrim(regexp_replace(title, '\s+', ' ', 'g'))) as key
      from boards
     where owner_id is not null
       and deleted_at is null
     group by owner_id, lower(btrim(regexp_replace(title, '\s+', ' ', 'g')))
    having count(*) > 1
  loop
    for dup in
      select id, title
        from boards
       where owner_id = grp.owner_id
         and deleted_at is null
         and lower(btrim(regexp_replace(title, '\s+', ' ', 'g'))) = grp.key
       order by created_at, id
      offset 1
    loop
      base := btrim(regexp_replace(dup.title, '\s+', ' ', 'g'));
      if base = '' then
        base := '未命名白板';
      end if;

      n := 2;
      loop
        suffix := '（' || n || '）';
        candidate := btrim(left(base, 80 - char_length(suffix))) || suffix;
        exit when not exists (
          select 1
            from boards b
           where b.owner_id = grp.owner_id
             and b.deleted_at is null
             and lower(btrim(regexp_replace(b.title, '\s+', ' ', 'g'))) = lower(candidate)
        );
        n := n + 1;
      end loop;

      insert into board_title_renames_0019 (board_id, owner_id, old_title, new_title)
      values (dup.id, grp.owner_id, dup.title, candidate)
      on conflict (board_id) do update set new_title = excluded.new_title, renamed_at = now();

      update boards set title = candidate where id = dup.id;
    end loop;
  end loop;
end
$$;

-- 不允许空白标题落库；建板 / 复制会在应用层回落到默认名，改名会明确拒绝。
alter table boards
  add constraint boards_title_not_blank
  check (btrim(regexp_replace(title, '\s+', ' ', 'g')) <> '');

create unique index if not exists boards_owner_title_uidx
  on boards (owner_id, lower(btrim(regexp_replace(title, '\s+', ' ', 'g'))))
  where owner_id is not null and deleted_at is null;

comment on index boards_owner_title_uidx is
  '同一 owner、未删除白板的规范化标题唯一；应用层负责把 23505 转为可读提示';
