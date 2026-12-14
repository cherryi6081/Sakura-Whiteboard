import type { ElementOp, ElementType } from './index.js';
import { decideLww } from './lww.js';

/**
 * 元素级重放的纯计算（前后端共用，不碰 PG / Redis / IndexedDB）。
 *
 * 数据来源两种，归一后是同一套形状：
 * - 快照 / 本地缓存里的可见元素（不含墓碑）；
 * - seq 严格递增的 op（服务端 `board_ops.payload` 或 REST 补拉拿到的 `ElementOp`）。
 *
 * 重放必须按原顺序做 LWW 裁决，否则历史上「被 LWW 判负的 stale op」会在补拉时
 * 反过来覆盖胜者，得到一个从未出现过的状态。
 */

export type ElementState = {
  id: string;
  type: ElementType;
  version: number;
  versionNonce: number;
  /** 快照和 op 都带；老快照没有该字段时为空串，由调用方用当前值兜底 */
  zindexKey: string;
  data: Record<string, unknown>;
  isDeleted: boolean;
};

export type HistoryOpRow = {
  seq: number;
  kind: string;
  elementId: string;
  payload: Record<string, unknown>;
};

function asNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function asElementType(value: unknown): ElementType {
  return typeof value === 'string' ? (value as ElementType) : 'rectangle';
}

/** 快照里的元素 → 可比较/可重放的状态。快照不含墓碑，因此一律 isDeleted=false。 */
export function elementStateFromSnapshot(row: Record<string, unknown>): ElementState | null {
  const id = typeof row.id === 'string' ? row.id : null;
  if (!id) return null;
  const { zindexKey, isDeleted: _isDeleted, ...data } = row;
  return {
    id,
    type: asElementType(row.type),
    version: Math.max(0, Math.trunc(asNumber(row.version))),
    versionNonce: Math.max(0, Math.trunc(asNumber(row.versionNonce))),
    zindexKey: typeof zindexKey === 'string' ? zindexKey : '',
    data,
    isDeleted: false,
  };
}

export function stateFromSnapshot(elements: readonly Record<string, unknown>[]): Map<string, ElementState> {
  const state = new Map<string, ElementState>();
  for (const row of elements) {
    const element = elementStateFromSnapshot(row);
    if (element) state.set(element.id, element);
  }
  return state;
}

/** 把一条 op 按 LWW 应用到状态上；与线上写入时的裁决保持一致。 */
export function applyHistoryOp(state: Map<string, ElementState>, row: HistoryOpRow): void {
  const payload = row.payload;
  const version = Math.trunc(asNumber(payload.version));
  if (version <= 0) return;
  const versionNonce = Math.max(0, Math.trunc(asNumber(payload.versionNonce)));
  const existing = state.get(row.elementId) ?? null;
  const verdict = decideLww(existing, { version, versionNonce });
  if (!verdict.apply) return;

  if (row.kind === 'delete') {
    state.set(row.elementId, {
      id: row.elementId,
      type: asElementType(payload.type ?? existing?.type),
      version,
      versionNonce,
      zindexKey: existing?.zindexKey ?? '',
      data: existing?.data ?? {},
      isDeleted: true,
    });
    return;
  }

  if (row.kind !== 'upsert') return;
  const data =
    payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
      ? (payload.data as Record<string, unknown>)
      : {};
  state.set(row.elementId, {
    id: row.elementId,
    type: asElementType(payload.type),
    version,
    versionNonce,
    zindexKey: typeof payload.zindexKey === 'string' ? payload.zindexKey : '',
    data,
    isDeleted: false,
  });
}

/** REST 补拉拿到的 `ElementOp` → 重放行（与 `board_ops` 表的形状对齐）。 */
export function historyOpRowFromOp(seq: number, op: ElementOp): HistoryOpRow {
  return { seq, kind: op.kind, elementId: op.id, payload: op as unknown as Record<string, unknown> };
}

export function reconstructElements(
  snapshotElements: readonly Record<string, unknown>[],
  ops: readonly HistoryOpRow[],
): Map<string, ElementState> {
  const state = stateFromSnapshot(snapshotElements);
  for (const op of ops) applyHistoryOp(state, op);
  return state;
}

/** 只保留当前可见元素（墓碑不参与回滚/首帧）。 */
export function visibleElements(state: ReadonlyMap<string, ElementState>): Map<string, ElementState> {
  const visible = new Map<string, ElementState>();
  for (const [id, element] of state) {
    if (!element.isDeleted) visible.set(id, element);
  }
  return visible;
}

/**
 * 排序用的 z 序键：快照里的 `zindexKey` 优先，缺失时回退到元素自身的
 * Excalidraw 分数索引 `index`（服务端 `elements.zindex_key` 就是它）。
 * 两者都没有才退回 id，避免把整板压成同一层后再按 id 重排。
 */
function zOrderKey(element: ElementState): string {
  if (element.zindexKey) return element.zindexKey;
  const index = element.data.index;
  return typeof index === 'string' ? index : '';
}

/**
 * 把重放后的状态导出成 `board_snapshots.state.elements` 的形状。
 * 归档时用它把「边界那一刻」固化成快照；客户端增量补拉也用它产出首帧。
 */
export function snapshotElementsFromState(state: ReadonlyMap<string, ElementState>): Record<string, unknown>[] {
  return [...state.values()]
    .filter((element) => !element.isDeleted)
    .sort((a, b) => {
      const za = zOrderKey(a);
      const zb = zOrderKey(b);
      return za === zb ? a.id.localeCompare(b.id) : za.localeCompare(zb);
    })
    .map((element) => ({
      ...element.data,
      id: element.id,
      type: element.type,
      version: element.version,
      versionNonce: element.versionNonce,
      zindexKey: element.zindexKey,
      isDeleted: false,
    }));
}
