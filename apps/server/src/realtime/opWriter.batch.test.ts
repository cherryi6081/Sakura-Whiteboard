import { describe, expect, it } from 'vitest';
import type { ElementOp } from '@whiteboard/shared';
import { writeOpsInTransaction, type OpWriteClient, type PersistOpInput } from './opWriter.js';

/** 假 client：只记录 SQL 与参数，`select ... from elements` 返回预置行。 */
function fakeClient(rows: Record<string, unknown>[] = []) {
  const calls: { text: string; params: unknown[] }[] = [];
  const client = {
    query: async (text: string, params?: unknown[]) => {
      calls.push({ text, params: params ?? [] });
      if (/^\s*select[\s\S]*from elements/.test(text)) return { rows };
      return { rows: [] };
    },
  } as unknown as OpWriteClient;
  const sqlOf = (needle: string) => calls.filter((call) => call.text.includes(needle));
  return { client, calls, sqlOf };
}

const upsert = (id: string, version: number, nonce: number, extra: Record<string, unknown> = {}): ElementOp => ({
  kind: 'upsert',
  opId: `op-${id}-${version}-${nonce}`,
  id,
  type: 'rectangle',
  baseVersion: null,
  version,
  versionNonce: nonce,
  zindexKey: `a${nonce}`,
  data: { id, type: 'rectangle', x: nonce, ...extra },
});

const remove = (id: string, version: number, nonce: number): ElementOp => ({
  kind: 'delete',
  opId: `op-${id}-del-${version}`,
  id,
  type: 'rectangle',
  baseVersion: version - 1,
  version,
  versionNonce: nonce,
});

const inputOf = (op: ElementOp, seq: number): PersistOpInput => ({
  boardId: 'b1',
  clientId: 'c1',
  userId: 'u1',
  guestId: null,
  seq,
  op,
});

const row = (overrides: Record<string, unknown> = {}) => ({
  element_id: 'e1',
  type: 'rectangle',
  version: 1,
  version_nonce: 1,
  zindex_key: 'a1',
  is_deleted: false,
  data: { id: 'e1', type: 'rectangle', x: 0 },
  ...overrides,
});

describe('writeOpsInTransaction 批量落库', () => {
  it('SQL 条数与批量大小无关：1 条 / 100 条都是常数条', async () => {
    const one = fakeClient();
    await writeOpsInTransaction(one.client, [inputOf(upsert('e1', 1, 1), 1)]);

    const many = fakeClient();
    await writeOpsInTransaction(
      many.client,
      Array.from({ length: 100 }, (_, index) => inputOf(upsert(`e${index}`, 1, index + 1), index + 1)),
    );

    // select 锁元素 + elements 多值 upsert + board_ops 多值 insert + boards 水位
    expect(one.calls).toHaveLength(4);
    expect(many.calls).toHaveLength(4);
    expect(many.sqlOf('insert into elements')).toHaveLength(1);
    expect(many.sqlOf('insert into board_ops')).toHaveLength(1);
    // 一条 board_ops 语句覆盖全部 100 条 op
    expect(many.sqlOf('insert into board_ops')[0]?.params[3]).toHaveLength(100);
  });

  it('批内同元素 upsert→delete→upsert 只落最后一条生效结果', async () => {
    const { client, sqlOf } = fakeClient([row({ version: 1, version_nonce: 1 })]);
    await writeOpsInTransaction(client, [
      inputOf(upsert('e1', 2, 10), 1),
      inputOf(remove('e1', 3, 11), 2),
      inputOf(upsert('e1', 4, 12), 3),
    ]);

    const elements = sqlOf('insert into elements');
    expect(elements).toHaveLength(1);
    const params = elements[0]?.params as unknown[];
    expect(params[1]).toEqual(['e1']);
    expect(params[3]).toEqual([4]);
    expect(params[6]).toEqual([false]);

    // 三条 op 都写审计行，seq 与输入顺序一致
    const ops = sqlOf('insert into board_ops')[0]?.params as unknown[];
    expect(ops[2]).toEqual([1, 2, 3]);
    expect(ops[3]).toEqual(['op-e1-2-10', 'op-e1-del-3', 'op-e1-4-12']);
    // 批内生效过 delete → 评论锚点失效语句照常执行
    expect(sqlOf('update board_comments')).toHaveLength(1);
  });

  it('批内演进：后一条读到前一条的结果，旧版本判 stale 并回带胜者', async () => {
    const { client, sqlOf } = fakeClient();
    const results = await writeOpsInTransaction(client, [
      inputOf(upsert('e1', 2, 10), 1),
      inputOf(upsert('e1', 1, 5), 2),
    ]);

    expect(results.map((result) => result.applied)).toEqual([true, false]);
    expect(results[1]?.stale).toBe(true);
    expect(results[1]?.winner).toMatchObject({ version: 2, versionNonce: 10, isDeleted: false });
    // 只有最后生效的一条进入 elements
    expect((sqlOf('insert into elements')[0]?.params as unknown[])[3]).toEqual([2]);
  });

  it('LWW 落败不覆盖已有行，也不产生 elements 写入', async () => {
    const { client, calls, sqlOf } = fakeClient([row({ version: 5, version_nonce: 9 })]);
    const results = await writeOpsInTransaction(client, [inputOf(upsert('e1', 3, 20), 1)]);

    expect(results[0]).toMatchObject({ applied: false, stale: true });
    expect(results[0]?.winner).toMatchObject({ version: 5, versionNonce: 9 });
    expect(sqlOf('insert into elements')).toHaveLength(0);
    // select + board_ops + boards 水位
    expect(calls).toHaveLength(3);
  });

  it('有旧行时 delete 只翻墓碑，type/zindex/data 保留旧值', async () => {
    const { client, sqlOf } = fakeClient([
      row({ type: 'text', zindex_key: 'aZ', data: { id: 'e1', type: 'text', text: 'hi' }, version: 3 }),
    ]);
    await writeOpsInTransaction(client, [inputOf(remove('e1', 4, 30), 1)]);

    const params = sqlOf('insert into elements')[0]?.params as unknown[];
    expect(params[2]).toEqual(['text']);
    expect(params[5]).toEqual(['aZ']);
    expect(params[6]).toEqual([true]);
    expect(JSON.parse(String((params[7] as unknown[])[0]))).toEqual({ id: 'e1', type: 'text', text: 'hi' });
  });

  it('结果数组与输入一一对应（含被 LWW 落败的 op）', async () => {
    const { client } = fakeClient([row({ element_id: 'e2', version: 8, version_nonce: 1 })]);
    const results = await writeOpsInTransaction(client, [
      inputOf(upsert('e1', 1, 1), 1),
      inputOf(upsert('e2', 2, 1), 2),
      inputOf(upsert('e3', 1, 3), 3),
    ]);

    expect(results).toHaveLength(3);
    expect(results.map((result) => result.applied)).toEqual([true, false, true]);
    expect(results.map((result) => result.stale)).toEqual([false, true, false]);
  });
});
