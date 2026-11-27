-- 分享链接可辨识信息（M5-3.1）。
--
-- `label` 是所有者自己填的备注名（如「给设计组」「发给客户 A」），
-- 用于列表展示与撤销确认，避免只有「只读 / 12-03 到期」这类难以区分的行。
-- 短码指纹不落库：由 `token_hash` 前 4 位在查询时派生，旧链接（label 为 null）
-- 直接用它兜底展示。

alter table share_links add column if not exists label text;
