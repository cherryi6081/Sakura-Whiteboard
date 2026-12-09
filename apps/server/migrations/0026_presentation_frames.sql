-- 演示模式：Excalidraw 的 frame（画框）需要落库才能被协作者与刷新后的页面识别。
-- 0004 的 check 约束只允许 8 种内置图形，这里补上 'frame'。
do $$
begin
  if exists (select 1 from pg_constraint where conname = 'elements_type_check') then
    alter table elements drop constraint elements_type_check;
  end if;
  alter table elements add constraint elements_type_check
    check (type in ('rectangle', 'ellipse', 'diamond', 'arrow', 'text', 'freedraw', 'note', 'image', 'frame'));
end $$;
