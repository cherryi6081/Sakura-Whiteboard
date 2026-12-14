-- 0032: 快照内容签名，去重不再逐元素深比较
--
-- 之前每累计 100 条 op 落快照前，都会把上一份快照的整板 JSON 读回来，与当前元素
-- 逐元素比较（忽略 version / versionNonce / updated）。5k 元素时两份 2.6MB JSON 的
-- canonical + 比较实测 68ms，全部堵在 event loop 上。
--
-- 这里把「这份快照长什么样」在写入时算成一行签名落库：
--   元素数 : Σversion : ΣversionNonce : max(updated) : z 序摘要
-- 下一次落快照只读上一行的 content_sig（KB 级），在本进程内线性算一遍当前签名比较，
-- 相同就跳过。签名相同意味着元素表没被改写过，跳过是安全的；反过来版本变了但内容
-- 没变时最多多写一份保存点，不影响回滚与历史正确性。
--
-- 存量快照不回填：老行 content_sig 为空时无法比较，下一次快照照常写入一份，
-- 之后即恢复去重。

alter table board_snapshots add column if not exists content_sig text;
