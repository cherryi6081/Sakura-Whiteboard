import type { ElementOp, ElementType } from '@whiteboard/shared';
import { decideLww } from './lww.js';

/**
 * 版本历史的纯计算部分（不碰 PG / Redis，便于单测）。
 *
 * 数据来源：
 * - `board_snapshots.state.elements`：某个 seq 的可见元素（不含墓碑）；
 * - `board_ops`：seq 严格递增的逐条改动，payload 就是当时的 `ElementOp`。
 *
 * 回滚目标状态的还原 = 最近一份 `seq <= targetSeq` 的快照 + 重放到目标 seq 的 op。
 * 重放必须按原顺序做 LWW 裁决，否则历史上「被 LWW 判负的 stale op」会在回滚时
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

/** 回滚时忽略的易变字段：这些值每次保存都会变，不代表用户可见内容变化 */
const VOLATILE_ELEMENT_KEYS = new Set(['version', 'versionNonce', 'updated']);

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

/** 把一条历史 op 按 LWW 应用到状态上；与线上写入时的裁决保持一致。 */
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

export function reconstructElements(
  snapshotElements: readonly Record<string, unknown>[],
  ops: readonly HistoryOpRow[],
): Map<string, ElementState> {
  const state = stateFromSnapshot(snapshotElements);
  for (const op of ops) applyHistoryOp(state, op);
  return state;
}

/** 只保留当前可见元素（墓碑不参与回滚目标）。 */
export function visibleElements(state: ReadonlyMap<string, ElementState>): Map<string, ElementState> {
  const visible = new Map<string, ElementState>();
  for (const [id, element] of state) {
    if (!element.isDeleted) visible.set(id, element);
  }
  return visible;
}

/**
 * 把重放后的状态导出成 `board_snapshots.state.elements` 的形状。
 * 归档时用它把「边界那一刻」固化成快照，之后的回滚从这份快照继续重放。
 */
export function snapshotElementsFromState(state: ReadonlyMap<string, ElementState>): Record<string, unknown>[] {
  return [...state.values()]
    .filter((element) => !element.isDeleted)
    .sort((a, b) =>
      a.zindexKey === b.zindexKey ? a.id.localeCompare(b.id) : a.zindexKey.localeCompare(b.zindexKey),
    )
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

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const source = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      if (VOLATILE_ELEMENT_KEYS.has(key)) continue;
      const next = source[key];
      if (next === undefined) continue;
      out[key] = canonical(next);
    }
    return out;
  }
  return value;
}

/** 内容是否一致：忽略 version / versionNonce / updated，避免把「只改了版本号」当成回滚改动。 */
export function sameElementContent(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
}

/**
 * 整板内容签名，用于判断「这份快照和上一份是不是同一个样子」。
 *
 * 之所以不用 `snapshotsContentEqual` 逐元素深比较：5k 元素时要把两份 2.6MB 的
 * JSON 各 canonical 一遍，实测 68ms，会卡住 event loop。签名只看写入时已经拿到的
 * 元数据（元素数、版本号/决胜随机数之和、最大 updated、z 序摘要），一次线性扫描
 * 不到 1ms，可以直接算完再和上一份快照的签名比较。
 *
 * 语义上比深比较宽松：版本号变了但业务内容没变时签名会不同，最多多写一份内容
 * 相同的保存点；反过来签名相同意味着这一批元素没被任何 op 改写过，可以安全跳过。
 */
export function snapshotContentSignature(elements: readonly Record<string, unknown>[]): string {
  let versionSum = 0;
  let nonceSum = 0;
  let maxUpdated = 0;
  let zHash = 0;
  for (const element of elements) {
    versionSum += asNumber(element.version);
    nonceSum += asNumber(element.versionNonce);
    maxUpdated = Math.max(maxUpdated, asNumber(element.updated));
    const zindexKey = typeof element.zindexKey === 'string' ? element.zindexKey : '';
    for (let i = 0; i < zindexKey.length; i += 1) {
      zHash = (zHash * 31 + zindexKey.charCodeAt(i)) | 0;
    }
  }
  return `${elements.length}:${versionSum}:${nonceSum}:${maxUpdated}:${zHash}`;
}

export type RollbackOptions = {
  makeOpId: (elementId: string) => string;
  nextNonce: () => number;
};

/**
 * 对比「当前库里的元素」与「目标时间点的可见元素」，生成让整板回到目标状态的 op。
 *
 * 版本号取 `当前版本 + 1`（不存在则 1），保证无论目标元素当时的版本多旧，
 * 这批 op 都能在 LWW 下稳定生效。内容完全相同的元素不产生 op。
 */
export function buildRollbackOps(
  current: ReadonlyMap<string, ElementState>,
  target: ReadonlyMap<string, ElementState>,
  options: RollbackOptions,
): ElementOp[] {
  const ops: ElementOp[] = [];

  for (const id of [...target.keys()].sort()) {
    const desired = target.get(id);
    if (!desired) continue;
    const existing = current.get(id) ?? null;
    // 老快照没有 zindexKey：用当前值兜底，避免整板 z 序被压成同一层
    const zindexKey = desired.zindexKey || existing?.zindexKey || 'a0';
    if (
      existing &&
      !existing.isDeleted &&
      existing.type === desired.type &&
      existing.zindexKey === zindexKey &&
      sameElementContent(existing.data, desired.data)
    ) {
      continue;
    }

    const version = (existing?.version ?? 0) + 1;
    const versionNonce = options.nextNonce();
    ops.push({
      kind: 'upsert',
      opId: options.makeOpId(id),
      id,
      type: desired.type,
      baseVersion: existing && existing.version > 0 ? existing.version : null,
      version,
      versionNonce,
      zindexKey,
      data: { ...desired.data, id, type: desired.type, version, versionNonce, isDeleted: false },
    });
  }

  for (const id of [...current.keys()].sort()) {
    const existing = current.get(id);
    if (!existing || existing.isDeleted) continue;
    if (target.has(id)) continue;
    ops.push({
      kind: 'delete',
      opId: options.makeOpId(id),
      id,
      type: existing.type,
      baseVersion: existing.version,
      version: existing.version + 1,
      versionNonce: options.nextNonce(),
    });
  }

  return ops;
}

const ELEMENT_TYPE_LABELS: Record<string, string> = {
  rectangle: '矩形',
  ellipse: '椭圆',
  diamond: '菱形',
  arrow: '箭头',
  text: '文本',
  freedraw: '手绘',
  note: '便签',
  image: '图片',
};

export function elementTypeLabel(type: string | null | undefined): string {
  return type ? (ELEMENT_TYPE_LABELS[type] ?? '元素') : '元素';
}

export type HistoryAction =
  | 'create'
  | 'update'
  | 'move'
  | 'delete'
  | 'rollback-change'
  | 'rollback'
  | 'snapshot'
  | 'archive';

/** 单条元素改动的中文摘要（历史列表与元素追溯共用同一口径）。 */
export function changeSummary(input: {
  kind: string;
  type: string | null | undefined;
  isCreate?: boolean;
  viaRollback?: boolean;
}): string {
  const label = elementTypeLabel(input.type);
  const prefix = input.viaRollback ? '回滚时' : '';
  if (input.kind === 'delete') return `${prefix}删除了${label}`;
  if (input.kind === 'upsert') return `${prefix}${input.isCreate ? '创建了' : '修改了'}${label}`;
  return `${prefix}调整了${label}`;
}
