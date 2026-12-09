import { describe, expect, it } from 'vitest';
import {
  reconstructElements,
  sameElementContent,
  snapshotElementsFromState,
  visibleElements,
  type HistoryOpRow,
} from './boardHistory.js';
import {
  archiveSummaryText,
  isSeqRollbackable,
  planArchiveBoundary,
  type ArchiveAuthorSummary,
} from './boardHistoryArchivePolicy.js';

function upsert(row: {
  seq: number;
  id: string;
  version: number;
  versionNonce: number;
  data: Record<string, unknown>;
}): HistoryOpRow {
  return {
    seq: row.seq,
    kind: 'upsert',
    elementId: row.id,
    payload: {
      kind: 'upsert',
      opId: `op-${row.seq}`,
      id: row.id,
      type: 'rectangle',
      baseVersion: row.version - 1,
      version: row.version,
      versionNonce: row.versionNonce,
      zindexKey: `z-${row.id}`,
      // 真实 payload 的 data 会带上元素自身字段，快照导出后形状一致
      data: {
        ...row.data,
        id: row.id,
        type: 'rectangle',
        version: row.version,
        versionNonce: row.versionNonce,
      },
    },
  };
}

function deleteOp(row: { seq: number; id: string; version: number; versionNonce: number }): HistoryOpRow {
  return {
    seq: row.seq,
    kind: 'delete',
    elementId: row.id,
    payload: { type: 'rectangle', version: row.version, versionNonce: row.versionNonce },
  };
}

describe('planArchiveBoundary', () => {
  it('超过条数阈值时按条数边界归档', () => {
    expect(
      planArchiveBoundary({
        totalOps: 120,
        countCutoffSeq: 20,
        timeCutoffSeq: null,
        archivedThroughSeq: 0,
      }),
    ).toEqual({ throughSeq: 20 });
  });

  it('时间窗口与条数同时命中时取更靠后的边界', () => {
    expect(
      planArchiveBoundary({
        totalOps: 120,
        countCutoffSeq: 20,
        timeCutoffSeq: 35,
        archivedThroughSeq: 0,
      }),
    ).toEqual({ throughSeq: 35 });
  });

  it('没有超过任何阈值时不归档', () => {
    expect(
      planArchiveBoundary({
        totalOps: 10,
        countCutoffSeq: null,
        timeCutoffSeq: null,
        archivedThroughSeq: 0,
      }),
    ).toBeNull();
  });

  it('重复执行时边界不大于已归档水位则跳过（幂等）', () => {
    const first = planArchiveBoundary({
      totalOps: 120,
      countCutoffSeq: 20,
      timeCutoffSeq: null,
      archivedThroughSeq: 0,
    });
    expect(first).toEqual({ throughSeq: 20 });

    // 第二次执行：同一批 op 已经移档，算出的边界不会超过 archivedThroughSeq
    expect(
      planArchiveBoundary({
        totalOps: 100,
        countCutoffSeq: 20,
        timeCutoffSeq: null,
        archivedThroughSeq: 20,
      }),
    ).toBeNull();
  });
});

describe('isSeqRollbackable', () => {
  it('归档点之前不可回滚，归档点及之后可回滚', () => {
    expect(isSeqRollbackable(99, 100)).toBe(false);
    expect(isSeqRollbackable(100, 100)).toBe(true);
    expect(isSeqRollbackable(101, 100)).toBe(true);
  });

  it('从未归档时任意合法 seq 都可回滚', () => {
    expect(isSeqRollbackable(1, 0)).toBe(true);
  });
});

describe('压缩后状态一致', () => {
  it('边界快照 + 剩余 op 与全量重放得到同一版画布', () => {
    const allOps: HistoryOpRow[] = [
      upsert({ seq: 1, id: 'a', version: 1, versionNonce: 1, data: { x: 1 } }),
      upsert({ seq: 2, id: 'b', version: 1, versionNonce: 1, data: { x: 2 } }),
      upsert({ seq: 3, id: 'a', version: 2, versionNonce: 2, data: { x: 3 } }),
      deleteOp({ seq: 4, id: 'b', version: 2, versionNonce: 2 }),
      upsert({ seq: 5, id: 'c', version: 1, versionNonce: 1, data: { x: 5 } }),
      upsert({ seq: 6, id: 'a', version: 3, versionNonce: 3, data: { x: 6 } }),
    ];

    // 全量：从空板重放到最后
    const full = visibleElements(reconstructElements([], allOps));

    // 压缩：边界 seq=4 的状态固化成快照，剩余 5、6 继续重放
    const boundary = visibleElements(reconstructElements([], allOps.filter((op) => op.seq <= 4)));
    const compactedSnapshot = snapshotElementsFromState(boundary);
    const after = visibleElements(
      reconstructElements(compactedSnapshot, allOps.filter((op) => op.seq > 4)),
    );

    expect([...after.keys()].sort()).toEqual([...full.keys()].sort());
    for (const [id, element] of full) {
      const next = after.get(id);
      expect(next).toBeDefined();
      expect(next?.version).toBe(element.version);
      expect(next?.versionNonce).toBe(element.versionNonce);
      expect(next?.zindexKey).toBe(element.zindexKey);
      expect(sameElementContent(next?.data ?? {}, element.data)).toBe(true);
    }
  });
});

describe('archiveSummaryText', () => {
  it('摘要保留范围、条数与作者分布', () => {
    const authors: ArchiveAuthorSummary[] = [
      { name: '小明', count: 8 },
      { name: '游客 3f2a', count: 2 },
    ];
    expect(
      archiveSummaryText({
        fromSeq: 1,
        toSeq: 80,
        opCount: 10,
        authorCount: 2,
        authors,
      }),
    ).toBe('已将 #1–#80 的 10 条改动压缩归档（2 位作者：小明、游客 3f2a）');
  });
});
