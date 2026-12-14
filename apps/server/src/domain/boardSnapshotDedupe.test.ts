import { describe, expect, it } from 'vitest';
import { snapshotContentSignature } from './boardHistory.js';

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

describe('snapshotContentSignature', () => {
  it('同一批元素签名稳定', () => {
    expect(snapshotContentSignature([element])).toBe(snapshotContentSignature([{ ...element }]));
  });

  it('元素集合或 z 序变化会改变签名', () => {
    const base = snapshotContentSignature([element]);
    expect(snapshotContentSignature([element, { ...element, id: 'el-b', zindexKey: 'a2' }])).not.toBe(base);
    expect(snapshotContentSignature([{ ...element, zindexKey: 'a2' }])).not.toBe(base);
    expect(snapshotContentSignature([])).not.toBe(base);
  });

  it('版本号变化即视为新状态，避免漏写保存点', () => {
    // 去重口径从「逐元素深比较」换成签名后，版本变化但内容相同的改动会多写一份
    // 保存点；这是刻意取舍：签名相同只能说明元素没被改写过，跳过是安全的，
    // 反过来宁可多留一个点，也不能漏掉真实改动。
    expect(snapshotContentSignature([{ ...element, version: 4 }])).not.toBe(
      snapshotContentSignature([element]),
    );
  });

  it('连续多次未改动只保留一个保存点', () => {
    const saved: string[] = [snapshotContentSignature([element])];
    for (const _attempt of [1, 2, 3]) {
      const signature = snapshotContentSignature([element]);
      if (saved[saved.length - 1] !== signature) saved.push(signature);
    }
    expect(saved).toHaveLength(1);

    const changed = snapshotContentSignature([{ ...element, version: 4, versionNonce: 11 }]);
    if (saved[saved.length - 1] !== changed) saved.push(changed);
    expect(saved).toHaveLength(2);
  });
});
