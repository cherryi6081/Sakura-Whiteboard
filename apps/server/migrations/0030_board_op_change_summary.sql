-- 0030: 版本历史可读改动描述
--
-- 之前历史列表只有「创建了矩形 / 修改了文本」这种类型级摘要，用户看不出具体改了什么。
-- 这里在写入 op 时把字段级 diff 一并落库：
--
-- - `summary`：可直接展示的单条描述（新增 / 删除 / 修改字段、移动）；
-- - `summary_kind`：create / update / delete / move，用于同一批同类操作聚合；
-- - `summary_detail`：`[{ label, before, after }]`，前端展开时用；
-- - `batch_id`：同一次批量写入共用，历史列表把同一批同类操作聚合成
--   「移动 3 个元素」「删除 5 个元素」，展开仍是逐条明细。
--
-- 旧记录这些列为空，读取时按原有类型摘要兜底。归档表同步加列，
-- 压缩时把明细一起搬走，不能把「修改了什么」抹成笼统的「修改」。

alter table board_ops add column if not exists summary text;
alter table board_ops add column if not exists summary_kind text;
alter table board_ops add column if not exists summary_detail jsonb;
alter table board_ops add column if not exists batch_id uuid;

alter table board_ops_archive add column if not exists summary text;
alter table board_ops_archive add column if not exists summary_kind text;
alter table board_ops_archive add column if not exists summary_detail jsonb;
alter table board_ops_archive add column if not exists batch_id uuid;

-- 同一批的 op 通常连续写入；按 batch 聚合时走这条索引
create index if not exists board_ops_board_batch_idx
  on board_ops (board_id, batch_id, seq)
  where batch_id is not null;

create index if not exists board_ops_archive_board_batch_idx
  on board_ops_archive (board_id, batch_id, seq)
  where batch_id is not null;
