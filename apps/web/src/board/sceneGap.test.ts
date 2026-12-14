import { describe, expect, it } from 'vitest';
import {
  LIMITS,
  historyOpRowFromOp,
  reconstructElements,
  snapshotElementsFromState,
  type ElementOp,
} from '@whiteboard/shared';
import { decideResync } from '../store/cachePolicy';

/**
 * 开板增量补拉的纯计算（P0-2）。
 *
 * `loadScene` 落后时的判定与合并用的就是 `decideResync` + 下面这三个 shared 纯函数，
 * 这里覆盖阈值边界、清空、回滚（stale op 判负）与 z 序保持。
 */

type Row = Record<string, unknown>;

function element(id: string, version: number, index: string, extra: Row = {}): Row {
  return {
    id,
    type: 'rectangle',
    version,
    versionNonce: 1,
    index,
    isDeleted: false,
    x: 0,
    y: 0,
    width: 10,
    height: 10,
    ...extra,
  };
}

function upsertOp(seq: number, el: Row): ElementOp {
  return {
    opId: `op-${seq}`,
    kind: 'upsert',
    id: String(el.id),
    type: 'rectangle',
    baseVersion: null,
    version: Number(el.version),
    versionNonce: Number(el.versionNonce ?? 1),
    data: el,
    zindexKey: String(el.index),
  };
}

function deleteOp(seq: number, el: Row, version = Number(el.version) + 1): ElementOp {
  return {
    opId: `op-${seq}`,
    kind: 'delete',
    id: String(el.id),
    type: 'rectangle',
    baseVersion: Number(el.version),
    version,
    versionNonce: 2,
  };
}

/** 与 `loadScene.pullGapIntoScene` 同一套重建逻辑 */
function merge(cached: readonly Row[], pulled: readonly { seq: number; op: ElementOp }[]): Row[] {
  return snapshotElementsFromState(
    reconstructElements(cached, pulled.map((item) => historyOpRowFromOp(item.seq, item.op))),
  );
}

describe('开板落后的处理策略', () => {
  it('差额 1 条走增量补拉，不会为了 1 条 op 重传整板', () => {
    expect(decideResync(1000, 1001)).toBe(false);
  });

  it('差额 499/500 仍在增量区间（与 opsPageMax 对齐）', () => {
    expect(decideResync(0, 499)).toBe(false);
    expect(decideResync(0, LIMITS.resyncThreshold)).toBe(false);
  });

  it('差额 501 超过阈值，回退整板快照', () => {
    expect(decideResync(0, 501)).toBe(true);
  });
});

describe('缓存 + 增量 op 的重放', () => {
  it('补一条 upsert 只多出新元素', () => {
    const cached = [element('a', 1, 'a1')];
    const created = element('b', 1, 'a2');
    const merged = merge(cached, [{ seq: 2, op: upsertOp(2, created) }]);
    expect(merged.map((row) => row.id)).toEqual(['a', 'b']);
    expect(merged[1]).toMatchObject({ id: 'b', version: 1, isDeleted: false });
  });

  it('delete op 把元素从场景里抹掉（墓碑不导出）', () => {
    const cached = [element('a', 1, 'a1'), element('b', 1, 'a2')];
    const merged = merge(cached, [{ seq: 2, op: deleteOp(2, cached[1]!) }]);
    expect(merged.map((row) => row.id)).toEqual(['a']);
  });

  it('另一个标签清空整板：补拉全部 delete 后场景为空', () => {
    const cached = [element('a', 5, 'a1'), element('b', 3, 'a2'), element('c', 2, 'a3')];
    const merged = merge(
      cached,
      cached.map((el, i) => ({ seq: 10 + i, op: deleteOp(10 + i, el) })),
    );
    expect(merged).toEqual([]);
  });

  it('回滚：补到的是「版本更旧」的 op 时按 LWW 判负，保持当前内容', () => {
    const cached = [element('a', 5, 'a1', { x: 100 })];
    // 回滚前那条历史 op 的版本比本地更低（LWW 判负），不能被它覆盖回去
    const stale: ElementOp = {
      opId: 'op-stale',
      kind: 'upsert',
      id: 'a',
      type: 'rectangle',
      baseVersion: 3,
      version: 3,
      versionNonce: 1,
      data: element('a', 3, 'a1', { x: 0 }),
      zindexKey: 'a1',
    };
    const merged = merge(cached, [{ seq: 11, op: stale }]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ id: 'a', version: 5, x: 100 });
  });

  it('回滚：版本更高时按 op 覆盖，内容与 z 序都跟随新状态', () => {
    const cached = [element('a', 5, 'a1', { x: 100 }), element('b', 2, 'a2')];
    const rollback: ElementOp = {
      opId: 'op-rollback',
      kind: 'upsert',
      id: 'a',
      type: 'rectangle',
      baseVersion: 5,
      version: 6,
      versionNonce: 9,
      data: element('a', 6, 'a3', { x: 0 }),
      zindexKey: 'a3',
    };
    const merged = merge(cached, [{ seq: 12, op: rollback }]);
    // 回滚把 a 挪到 b 之后：导出顺序按 z 序，而不是缓存里的数组顺序
    expect(merged.map((row) => row.id)).toEqual(['b', 'a']);
    expect(merged[1]).toMatchObject({ id: 'a', version: 6, x: 0 });
  });
});
