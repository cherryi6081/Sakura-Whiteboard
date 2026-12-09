import { describe, expect, it } from 'vitest';
import type { ElementOp } from '@whiteboard/shared';
import {
  buildRollbackOps,
  changeSummary,
  reconstructElements,
  sameElementContent,
  stateFromSnapshot,
  visibleElements,
  type HistoryOpRow,
} from './boardHistory.js';

const snapshotElements = [
  {
    id: 'el-a',
    type: 'rectangle',
    version: 3,
    versionNonce: 10,
    zindexKey: 'a1',
    x: 10,
    y: 20,
    width: 100,
    height: 50,
  },
  {
    id: 'el-b',
    type: 'text',
    version: 2,
    versionNonce: 20,
    zindexKey: 'a2',
    text: 'hello',
  },
];

function upsert(row: {
  seq: number;
  id: string;
  version: number;
  versionNonce: number;
  data?: Record<string, unknown>;
  zindexKey?: string;
  type?: string;
}): HistoryOpRow {
  return {
    seq: row.seq,
    kind: 'upsert',
    elementId: row.id,
    payload: {
      kind: 'upsert',
      opId: `op-${row.seq}`,
      id: row.id,
      type: row.type ?? 'rectangle',
      baseVersion: row.version - 1,
      version: row.version,
      versionNonce: row.versionNonce,
      zindexKey: row.zindexKey ?? 'a1',
      data: row.data ?? { id: row.id, x: row.version },
    },
  };
}

describe('reconstructElements', () => {
  it('快照 + 后续 upsert 能还原目标状态', () => {
    const state = reconstructElements(snapshotElements, [
      upsert({ seq: 11, id: 'el-a', version: 4, versionNonce: 1, data: { id: 'el-a', x: 99 } }),
      upsert({ seq: 12, id: 'el-c', version: 1, versionNonce: 2, data: { id: 'el-c', x: 1 } }),
    ]);
    expect(state.get('el-a')?.data.x).toBe(99);
    expect(state.get('el-b')?.data.text).toBe('hello');
    expect(state.get('el-c')?.data.x).toBe(1);
  });

  it('LWW 落败的 stale op 不覆盖胜者（回滚重放与线上一致）', () => {
    const state = reconstructElements(snapshotElements, [
      // 版本更小：在线上写入时被判 stale，重放时也必须忽略
      upsert({ seq: 11, id: 'el-a', version: 2, versionNonce: 0, data: { id: 'el-a', x: -1 } }),
    ]);
    expect(state.get('el-a')?.version).toBe(3);
    expect(state.get('el-a')?.data.x).toBe(10);
  });

  it('同版本时 versionNonce 小者胜；delete 留下墓碑并从可见集合移除', () => {
    const state = reconstructElements(snapshotElements, [
      { seq: 11, kind: 'delete', elementId: 'el-b', payload: { type: 'text', version: 3, versionNonce: 5 } },
    ]);
    expect(state.get('el-b')?.isDeleted).toBe(true);
    const visible = visibleElements(state);
    expect(visible.has('el-b')).toBe(false);
    expect(visible.has('el-a')).toBe(true);
  });
});

describe('buildRollbackOps', () => {
  const makeId = () => 'op-test';
  const options = { makeOpId: makeId, nextNonce: () => 7 };

  it('内容一致时不产生 op（忽略 version / versionNonce / updated）', () => {
    const current = stateFromSnapshot([
      { ...snapshotElements[0], version: 9, versionNonce: 99, updated: 123 },
    ]);
    const target = stateFromSnapshot([snapshotElements[0]!]);
    expect(buildRollbackOps(current, target, options)).toEqual([]);
  });

  it('内容变化时版本号在当前版本上 +1，并保留目标数据', () => {
    const current = stateFromSnapshot([
      { ...snapshotElements[0], version: 9, versionNonce: 99, x: 0 },
    ]);
    const target = stateFromSnapshot([snapshotElements[0]!]);
    const ops = buildRollbackOps(current, target, options);
    expect(ops).toHaveLength(1);
    const op = ops[0] as Extract<ElementOp, { kind: 'upsert' }>;
    expect(op.kind).toBe('upsert');
    expect(op.version).toBe(10);
    expect(op.baseVersion).toBe(9);
    expect(op.data.x).toBe(10);
    expect(op.zindexKey).toBe('a1');
  });

  it('目标里没有的元素追加 delete，版本 +1', () => {
    const current = stateFromSnapshot([
      snapshotElements[0]!,
      { ...snapshotElements[1]!, version: 5 },
    ]);
    const target = stateFromSnapshot([snapshotElements[0]!]);
    const ops = buildRollbackOps(current, target, options);
    expect(ops).toHaveLength(1);
    const op = ops[0] as Extract<ElementOp, { kind: 'delete' }>;
    expect(op.kind).toBe('delete');
    expect(op.id).toBe('el-b');
    expect(op.version).toBe(6);
  });

  it('当前已删除、目标仍存在时按 upsert 恢复', () => {
    const current = new Map([
      [
        'el-a',
        {
          id: 'el-a',
          type: 'rectangle' as const,
          version: 4,
          versionNonce: 1,
          zindexKey: 'a1',
          data: { id: 'el-a' },
          isDeleted: true,
        },
      ],
    ]);
    const target = stateFromSnapshot([snapshotElements[0]!]);
    const ops = buildRollbackOps(current, target, options);
    expect(ops).toHaveLength(1);
    expect(ops[0]?.kind).toBe('upsert');
    expect(ops[0]?.version).toBe(5);
  });
});

describe('sameElementContent', () => {
  it('键顺序不同不影响比较', () => {
    expect(sameElementContent({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
  });

  it('嵌套对象同样忽略易变字段', () => {
    expect(
      sameElementContent(
        { customData: { version: 1, keep: true } },
        { customData: { version: 2, keep: true } },
      ),
    ).toBe(true);
  });
});

describe('changeSummary', () => {
  it('创建 / 修改 / 删除 / 回滚改动各有独立文案', () => {
    expect(changeSummary({ kind: 'upsert', type: 'rectangle', isCreate: true })).toBe('创建了矩形');
    expect(changeSummary({ kind: 'upsert', type: 'text' })).toBe('修改了文本');
    expect(changeSummary({ kind: 'delete', type: 'image' })).toBe('删除了图片');
    expect(changeSummary({ kind: 'upsert', type: 'note', viaRollback: true })).toBe('回滚时修改了便签');
  });
});
