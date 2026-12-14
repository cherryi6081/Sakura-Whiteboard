-- 0031: 快照落 element_count
--
-- 历史列表要展示「自动保存点（N 个元素）」，之前每次都对整板 jsonb 调
-- `jsonb_array_length(state->'elements')`：元素多时要把数组头解析一遍，
-- 5k 元素实测约 68ms（每页最多 20 份快照，会重复解 20 次）。
--
-- 快照本来就是在服务端序列化写入的，元素数已知，直接落成列。之后
-- `boardSnapshots.takeSnapshot` 与归档边界快照都带上该列。
--
-- 老快照一次性回填；列保持可空，读路径用 coalesce 兜底，
-- 这样滚动发布期间旧实例写进来的行也不会让历史列表报 0。

alter table board_snapshots add column if not exists element_count integer;

update board_snapshots
   set element_count = case when jsonb_typeof(state->'elements') = 'array'
                            then jsonb_array_length(state->'elements') else 0 end
 where element_count is null;
