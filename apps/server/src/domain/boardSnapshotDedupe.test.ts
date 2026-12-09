import { describe, expect, it } from 'vitest';
import { snapshotsContentEqual } from './boardHistory.js';

const element = {
  id: 'el-a',
  type: 'rectangle',
  version: 3,
  versionNonce: 10,
  updated: 1,
  zindexKey: 'a1',
  x: 10,
  y: 20,
  width: 100,
  height: 50,
};

describe('snapshotsContentEqual', () => {
  it('内容相同（仅 version / versionNonce / updated 不同）视为一致', () => {
    expect(
      snapshotsContentEqual(
        [element],
        [{ ...element, version: 9, versionNonce: 99, updated: 123456 }],
      ),
    ).toBe(true);
  });

  it('业务字段或元素集合变化视为不一致', () => {
    expect(snapshotsContentEqual([element], [{ ...element, x: 11 }])).toBe(false);
    expect(snapshotsContentEqual([element], [element, { ...element, id: 'el-b' }])).toBe(false);
    expect(snapshotsContentEqual([element], [{ ...element, zindexKey: 'a2' }])).toBe(false);
  });

  it('连续多次无变化只保留一个保存点', () => {
    const saved: Record<string, unknown>[][] = [[element]];
    const attempts = [
      [{ ...element, version: 4, versionNonce: 11, updated: 2 }],
      [{ ...element, version: 5, versionNonce: 12, updated: 3 }],
      [{ ...element, version: 6, versionNonce: 13, updated: 4 }],
    ];

    for (const next of attempts) {
      const previous = saved[saved.length - 1]!;
      if (!snapshotsContentEqual(previous, next)) saved.push(next);
    }
    expect(saved).toHaveLength(1);

    const changed = [{ ...element, x: 99 }];
    if (!snapshotsContentEqual(saved[saved.length - 1]!, changed)) saved.push(changed);
    expect(saved).toHaveLength(2);
  });
});
