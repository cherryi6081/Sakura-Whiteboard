import { describe, expect, it } from 'vitest';
import type { ElementOp } from '@whiteboard/shared';
import { mergeRemoteOps, type MergeElement } from './remoteMerge';

const el = (id: string, version: number, versionNonce = 10, extra: Record<string, unknown> = {}): MergeElement => ({
  id,
  version,
  versionNonce,
  ...extra,
});

const upsert = (id: string, version: number, versionNonce = 10, data: Record<string, unknown> = {}): ElementOp => ({
  kind: 'upsert',
  opId: `op_${id}_${version}`,
  id,
  type: 'rectangle',
  baseVersion: version - 1,
  version,
  versionNonce,
  zindexKey: 'a0',
  data: { id, type: 'rectangle', version, versionNonce, ...data },
});

const remove = (id: string, version: number, versionNonce = 10): ElementOp => ({
  kind: 'delete',
  opId: `del_${id}_${version}`,
  id,
  type: 'rectangle',
  baseVersion: version - 1,
  version,
  versionNonce,
});

describe('mergeRemoteOps（批量下行合并）', () => {
  it('空批次不产生场景更新', () => {
    const result = mergeRemoteOps([el('a', 1)], []);
    expect(result.elements).toBeNull();
    expect(result.applied).toHaveLength(0);
  });

  it('同元素一批内多次修改：合并成最终态，且只应用最后一次', () => {
    const current = [el('a', 1)];
    const result = mergeRemoteOps(current, [upsert('a', 2, 10, { x: 2 }), upsert('a', 3, 10, { x: 3 })]);

    expect(result.elements).toHaveLength(1);
    expect(result.elements?.[0]).toMatchObject({ id: 'a', version: 3, x: 3 });
    expect(result.applied).toHaveLength(2);
    expect(result.ignored).toBe(0);
  });

  it('LWW 落败的 op 不改场景，也不计入 applied', () => {
    const current = [el('a', 5)];
    const result = mergeRemoteOps(current, [upsert('a', 4, 1)]);

    expect(result.elements).toBeNull();
    expect(result.applied).toHaveLength(0);
    expect(result.ignored).toBe(1);
  });

  it('新元素按批内顺序追加，老元素位置不变', () => {
    const current = [el('a', 1), el('b', 1)];
    const result = mergeRemoteOps(current, [upsert('c', 1), upsert('a', 2), upsert('d', 1)]);

    expect(result.elements?.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('删除：本地存在则移除，本地不存在按忽略处理', () => {
    const current = [el('a', 1), el('b', 1)];
    const result = mergeRemoteOps(current, [remove('a', 2), remove('missing', 2)]);

    expect(result.elements?.map((item) => item.id)).toEqual(['b']);
    expect(result.applied).toHaveLength(1);
    expect(result.ignored).toBe(1);
  });

  it('同元素一批内 upsert 后 delete：最终是删除态', () => {
    const current = [el('a', 1)];
    const result = mergeRemoteOps(current, [upsert('a', 2), remove('a', 3)]);

    expect(result.elements?.map((item) => item.id)).toEqual([]);
    expect(result.applied).toHaveLength(2);
  });

  it('不修改传入的场景数组（合并走副本）', () => {
    const current = [el('a', 1)];
    mergeRemoteOps(current, [upsert('a', 2), remove('a', 3)]);
    expect(current).toHaveLength(1);
    expect(current[0]).toMatchObject({ version: 1 });
  });
});
