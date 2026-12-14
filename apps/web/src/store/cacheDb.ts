import type { ElementOp, SceneFontRef } from '@whiteboard/shared';
import {
  CACHE_DB_NAME,
  CACHE_DB_VERSION,
  CACHE_STORES,
  CACHE_TTL_MS,
  ELEMENT_KEY_PATH,
  isCacheExpired,
} from './cachePolicy';

/**
 * M2-C5：自建 IndexedDB 缓存（**不用 localStorage**）。
 *
 * - `elements`：主键 `[boardId, elementId]` 复合键，按 `boardId` 索引；保存 Excalidraw 元素原文，
 *   刷新后可直接作为 `initialData` 渲染，不必先等网络。
 * - `outbox`：待发 op 队列（持久化 outbox），主键自增 `queueId`，`byBoard` + `byOpId` 索引；
 *   重连后按 queueId 顺序补发，服务端再按 `opId` 幂等去重。
 * - `meta`：每块板的同步水位 `seq` 与 `lastAccessAt`，TTL 清理用。
 *
 * 已知边界：元素 store 的主键是 `[boardId, elementId]`，
 * - 编辑中的高频落盘走 `writeCachedElements`（只写本次变化的元素/删键，见 P0-1）；
 * - `writeCachedScene` 只在「开板落快照 / 补拉后重载 / 快照重载」这类整体替换时用。
 */

type StoredElement = {
  boardId: string;
  elementId: string;
  element: Record<string, unknown>;
  updatedAt: number;
};

type StoredQueueItem = {
  queueId?: number;
  boardId: string;
  opId: string;
  op: ElementOp;
  createdAt: number;
};

export type StoredMeta = {
  boardId: string;
  seq: number;
  updatedAt: number;
  lastAccessAt: number;
  /** 与元素同批落盘的字体 id→slug；老缓存没有该字段时由读取方按元素现算 */
  fonts?: SceneFontRef[];
};

export type CachedScene = {
  elements: Record<string, unknown>[];
  seq: number;
  lastAccessAt: number;
  /** 场景实际用到的字体映射；缺失时调用方现算 */
  fonts: SceneFontRef[];
};

export type QueuedOp = {
  queueId: number;
  opId: string;
  op: ElementOp;
  createdAt: number;
};

/**
 * 首帧缩略图（v3）。只存压缩后的 Blob 与内容指纹：
 * - `signature` 用来判断"内容有没有改过"，一致就不重拍；
 * - `bytes` 便于验收时核对体积，不参与渲染；
 * - `owner` 是身份标识（`guest` / `user:<id>`），和 `boardId` 一起做主键，退出登录后读不到上一个账号的图。
 */
export type StoredThumb = {
  owner: string;
  boardId: string;
  blob: Blob;
  signature: string;
  bytes: number;
  updatedAt: number;
};

let dbPromise: Promise<IDBDatabase> | null = null;

export function openCacheDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(CACHE_DB_NAME, CACHE_DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      const oldVersion = (event as IDBVersionChangeEvent).oldVersion;
      if (!db.objectStoreNames.contains(CACHE_STORES.elements)) {
        const store = db.createObjectStore(CACHE_STORES.elements, { keyPath: [...ELEMENT_KEY_PATH] });
        store.createIndex('byBoard', 'boardId');
      }
      if (!db.objectStoreNames.contains(CACHE_STORES.outbox)) {
        const store = db.createObjectStore(CACHE_STORES.outbox, { keyPath: 'queueId', autoIncrement: true });
        store.createIndex('byBoard', 'boardId');
        store.createIndex('byOpId', 'opId', { unique: true });
      }
      if (!db.objectStoreNames.contains(CACHE_STORES.meta)) {
        db.createObjectStore(CACHE_STORES.meta, { keyPath: 'boardId' });
      }
      if (!db.objectStoreNames.contains(CACHE_STORES.thumbs)) {
        db.createObjectStore(CACHE_STORES.thumbs, { keyPath: ['owner', 'boardId'] });
      } else if (oldVersion < 3) {
        // v2 的 thumbs 只有 boardId、不分身份；纯派生物，直接清空按新主键重建
        db.deleteObjectStore(CACHE_STORES.thumbs);
        db.createObjectStore(CACHE_STORES.thumbs, { keyPath: ['owner', 'boardId'] });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('open wb-cache failed'));
  });
  return dbPromise;
}

function requestOf<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('idb request failed'));
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('idb transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('idb transaction aborted'));
  });
}

const now = () => Date.now();

/** 读取缓存场景；没有缓存返回 null。 */
export async function readCachedScene(boardId: string): Promise<CachedScene | null> {
  const db = await openCacheDb();
  const tx = db.transaction([CACHE_STORES.elements, CACHE_STORES.meta], 'readonly');
  const metaReq = tx.objectStore(CACHE_STORES.meta).get(boardId) as IDBRequest<StoredMeta | undefined>;
  const elementsReq = tx
    .objectStore(CACHE_STORES.elements)
    .index('byBoard')
    .getAll(boardId) as IDBRequest<StoredElement[]>;
  const [meta, records] = await Promise.all([requestOf(metaReq), requestOf(elementsReq)]);
  await done(tx);

  if (!meta && records.length === 0) return null;
  return {
    elements: records.filter((r) => !(r.element as { isDeleted?: boolean }).isDeleted).map((r) => r.element),
    seq: meta?.seq ?? 0,
    lastAccessAt: meta?.lastAccessAt ?? 0,
    fonts: Array.isArray(meta?.fonts) ? meta.fonts : [],
  };
}

/** 整板覆盖写：先删该板既有元素，再写当前场景（含墓碑的元素会被跳过）。 */
export async function writeCachedScene(
  boardId: string,
  elements: readonly Record<string, unknown>[],
  seq: number,
  /** 缺省时保留上一次写入的字体映射（op 增量落盘不带清单，不能把它冲掉） */
  fonts?: readonly SceneFontRef[],
): Promise<void> {
  const db = await openCacheDb();
  const stamp = now();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([CACHE_STORES.elements, CACHE_STORES.meta], 'readwrite');
    const elementStore = tx.objectStore(CACHE_STORES.elements);
    const metaStore = tx.objectStore(CACHE_STORES.meta);

    const keysReq = elementStore.index('byBoard').getAllKeys(boardId);
    keysReq.onsuccess = () => {
      for (const key of keysReq.result) elementStore.delete(key);
      for (const element of elements) {
        const elementId = typeof element.id === 'string' ? element.id : '';
        if (!elementId || element.isDeleted === true) continue;
        elementStore.put({ boardId, elementId, element, updatedAt: stamp } satisfies StoredElement);
      }
      const metaReq = metaStore.get(boardId) as IDBRequest<StoredMeta | undefined>;
      metaReq.onsuccess = () => {
        const previous: StoredMeta | undefined = metaReq.result;
        metaStore.put({
          boardId,
          seq: Math.max(seq, previous?.seq ?? 0),
          updatedAt: stamp,
          lastAccessAt: stamp,
          fonts: fonts ? [...fonts] : previous?.fonts,
        } satisfies StoredMeta);
      };
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('write scene failed'));
    tx.onabort = () => reject(tx.error ?? new Error('write scene aborted'));
  });
}

/** 一次增量落盘的条目：`element` 为空表示该元素被删除（墓碑不留在缓存里）。 */
export type CachedElementChange = {
  elementId: string;
  element?: Record<string, unknown> | null;
};

/**
 * 增量落盘（P0-1）：只 put 本次变化的元素、delete 被删掉的键，meta 同事务更新。
 *
 * 与 `writeCachedScene` 共用 `[boardId, elementId]` 主键，读路径不用改；
 * 单元素拖动时写入从「整板 N 条」降到「1 条」，且不再整板结构化克隆。
 */
export async function writeCachedElements(
  boardId: string,
  changes: readonly CachedElementChange[],
  seq: number,
): Promise<void> {
  const db = await openCacheDb();
  const stamp = now();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([CACHE_STORES.elements, CACHE_STORES.meta], 'readwrite');
    const elementStore = tx.objectStore(CACHE_STORES.elements);
    const metaStore = tx.objectStore(CACHE_STORES.meta);

    for (const change of changes) {
      if (!change.elementId) continue;
      if (change.element && change.element.isDeleted !== true) {
        elementStore.put({
          boardId,
          elementId: change.elementId,
          element: change.element,
          updatedAt: stamp,
        } satisfies StoredElement);
      } else {
        elementStore.delete([boardId, change.elementId]);
      }
    }

    const metaReq = metaStore.get(boardId) as IDBRequest<StoredMeta | undefined>;
    metaReq.onsuccess = () => {
      const previous: StoredMeta | undefined = metaReq.result;
      metaStore.put({
        boardId,
        seq: Math.max(seq, previous?.seq ?? 0),
        updatedAt: stamp,
        lastAccessAt: stamp,
        // 增量写不带字体清单，保留上一次整板写落的映射
        fonts: previous?.fonts,
      } satisfies StoredMeta);
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('write elements failed'));
    tx.onabort = () => reject(tx.error ?? new Error('write elements aborted'));
  });
}

/** 读一块板的首帧缩略图；没有或库不可用时返回 null（页面回退线稿占位）。 */
export async function readBoardThumb(owner: string, boardId: string): Promise<StoredThumb | null> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.thumbs, 'readonly');
  const record = await requestOf(
    tx.objectStore(CACHE_STORES.thumbs).get([owner, boardId]) as IDBRequest<StoredThumb | undefined>,
  );
  await done(tx);
  return record ?? null;
}

/** 「我的白板」一次取回当前身份的全部缩略图（登录账号不限量，不按 12 块截断），读一次比逐块 get 更省事。 */
export async function readAllBoardThumbs(owner: string): Promise<Map<string, StoredThumb>> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.thumbs, 'readonly');
  const records = await requestOf(
    tx.objectStore(CACHE_STORES.thumbs).getAll() as IDBRequest<StoredThumb[]>,
  );
  await done(tx);
  return new Map(
    records.filter((record) => record.owner === owner).map((record) => [record.boardId, record]),
  );
}

export async function writeBoardThumb(input: {
  owner: string;
  boardId: string;
  blob: Blob;
  signature: string;
  updatedAt?: number;
}): Promise<void> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.thumbs, 'readwrite');
  tx.objectStore(CACHE_STORES.thumbs).put({
    owner: input.owner,
    boardId: input.boardId,
    blob: input.blob,
    signature: input.signature,
    bytes: input.blob.size,
    updatedAt: input.updatedAt ?? now(),
  } satisfies StoredThumb);
  await done(tx);
}

/** 删除一块板的本地缩略图（画面清空时用：卡片退回线稿占位，不再展示旧图）。 */
export async function deleteBoardThumb(owner: string, boardId: string): Promise<void> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.thumbs, 'readwrite');
  tx.objectStore(CACHE_STORES.thumbs).delete([owner, boardId]);
  await done(tx);
}

/**
 * 游客板转入账号后，把缩略图从 `owner` 键搬到新身份下。
 * 主键是 `[owner, boardId]`：同一事务内 put 新键 + delete 旧键，卡片不会突然退回线稿。
 */
export async function migrateBoardThumbs(
  fromOwner: string,
  toOwner: string,
  boardIds: readonly string[],
): Promise<number> {
  if (boardIds.length === 0 || fromOwner === toOwner) return 0;
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.thumbs, 'readwrite');
  const store = tx.objectStore(CACHE_STORES.thumbs);
  let moved = 0;
  for (const boardId of boardIds) {
    const req = store.get([fromOwner, boardId]) as IDBRequest<StoredThumb | undefined>;
    req.onsuccess = () => {
      const record = req.result;
      if (!record) return;
      store.put({ ...record, owner: toOwner } satisfies StoredThumb);
      store.delete([fromOwner, boardId]);
      moved += 1;
    };
  }
  await done(tx);
  return moved;
}

/** 只更新 `lastAccessAt`（刷新时让缓存不计入过期）。 */export async function touchCache(boardId: string): Promise<void> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.meta, 'readwrite');
  const store = tx.objectStore(CACHE_STORES.meta);
  const req = store.get(boardId) as IDBRequest<StoredMeta | undefined>;
  req.onsuccess = () => {
    const previous = req.result;
    store.put({
      boardId,
      seq: previous?.seq ?? 0,
      updatedAt: previous?.updatedAt ?? now(),
      lastAccessAt: now(),
      // 只更新访问时间，别把整板写时落的字体映射冲掉（否则每次开板都要现算一遍）
      fonts: previous?.fonts,
    } satisfies StoredMeta);
  };
  await done(tx);
}

export async function getCachedSeq(boardId: string): Promise<number | null> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.meta, 'readonly');
  const meta = await requestOf(tx.objectStore(CACHE_STORES.meta).get(boardId) as IDBRequest<StoredMeta | undefined>);
  await done(tx);
  return meta ? meta.seq : null;
}

/** 待发 op 入队；`opId` 已有记录时跳过（同一 op 不会因刷新重复排队）。 */
export async function enqueueOps(boardId: string, ops: readonly ElementOp[]): Promise<void> {
  if (ops.length === 0) return;
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.outbox, 'readwrite');
  const store = tx.objectStore(CACHE_STORES.outbox);
  const byOpId = store.index('byOpId');
  const stamp = now();

  for (const op of ops) {
    const existsReq = byOpId.getKey(op.opId);
    existsReq.onsuccess = () => {
      if (existsReq.result !== undefined) return;
      store.add({ boardId, opId: op.opId, op, createdAt: stamp } satisfies StoredQueueItem);
    };
  }
  await done(tx);
}

export async function listQueuedOps(boardId: string): Promise<QueuedOp[]> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.outbox, 'readonly');
  const rows = await requestOf(
    tx.objectStore(CACHE_STORES.outbox).index('byBoard').getAll(boardId) as IDBRequest<StoredQueueItem[]>,
  );
  await done(tx);
  return rows
    .map((row) => ({ queueId: Number(row.queueId ?? 0), opId: row.opId, op: row.op, createdAt: row.createdAt }))
    .sort((a, b) => a.queueId - b.queueId);
}

export async function removeQueuedOps(opIds: readonly string[]): Promise<void> {
  if (opIds.length === 0) return;
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.outbox, 'readwrite');
  const store = tx.objectStore(CACHE_STORES.outbox);
  const byOpId = store.index('byOpId');
  for (const opId of opIds) {
    const keyReq = byOpId.getKey(opId);
    keyReq.onsuccess = () => {
      if (keyReq.result !== undefined) store.delete(keyReq.result);
    };
  }
  await done(tx);
}

export async function clearQueuedOps(boardId: string): Promise<void> {
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.outbox, 'readwrite');
  const store = tx.objectStore(CACHE_STORES.outbox);
  const keysReq = store.index('byBoard').getAllKeys(boardId);
  keysReq.onsuccess = () => {
    for (const key of keysReq.result) store.delete(key);
  };
  await done(tx);
}

/** 板被删除（服务端 404）或缓存过期时调用：元素、队列、水位一起清。 */
export async function clearBoardCache(boardId: string): Promise<void> {
  const db = await openCacheDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      [CACHE_STORES.elements, CACHE_STORES.outbox, CACHE_STORES.meta, CACHE_STORES.thumbs],
      'readwrite',
    );
    const elementStore = tx.objectStore(CACHE_STORES.elements);
    const outbox = tx.objectStore(CACHE_STORES.outbox);

    const elementKeys = elementStore.index('byBoard').getAllKeys(boardId);
    elementKeys.onsuccess = () => {
      for (const key of elementKeys.result) elementStore.delete(key);
    };
    const outboxKeys = outbox.index('byBoard').getAllKeys(boardId);
    outboxKeys.onsuccess = () => {
      for (const key of outboxKeys.result) outbox.delete(key);
    };
    tx.objectStore(CACHE_STORES.meta).delete(boardId);
    // thumbs 主键是 [owner, boardId]：这个板在游客/各账号下都可能有一份，按 boardId 全删
    const thumbCursor = tx.objectStore(CACHE_STORES.thumbs).openCursor();
    thumbCursor.onsuccess = () => {
      const cursor = thumbCursor.result;
      if (!cursor) return;
      if ((cursor.value as StoredThumb).boardId === boardId) cursor.delete();
      cursor.continue();
    };

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('clear board cache failed'));
    tx.onabort = () => reject(tx.error ?? new Error('clear board cache aborted'));
  });
}

/**
 * 启动时清理：删除 7 天未访问的板（元素 + 队列 + meta）。
 * 返回被清理的 boardId，便于日志/验收。
 */
export async function purgeExpiredCache(
  options: { now?: number; ttlMs?: number } = {},
): Promise<string[]> {
  const stamp = options.now ?? now();
  const ttlMs = options.ttlMs ?? CACHE_TTL_MS;
  const db = await openCacheDb();
  const tx = db.transaction(CACHE_STORES.meta, 'readonly');
  const metas = await requestOf(tx.objectStore(CACHE_STORES.meta).getAll() as IDBRequest<StoredMeta[]>);
  await done(tx);

  const expired = metas
    .filter((meta) => isCacheExpired(meta.lastAccessAt, stamp, ttlMs))
    .map((meta) => meta.boardId);
  for (const boardId of expired) await clearBoardCache(boardId);
  return expired;
}

/** 验收/调试用：暴露库结构、复合键、队列与 localStorage 情况（不用于业务逻辑）。 */
export async function cacheDebugInfo(boardId: string) {
  const db = await openCacheDb();
  const stores = Array.from(db.objectStoreNames).map((name) => {
    const tx = db.transaction(name, "readonly");
    const store = tx.objectStore(name);
    return {
      name,
      keyPath: store.keyPath,
      autoIncrement: store.autoIncrement,
      indexes: Array.from(store.indexNames),
    };
  });

  const tx = db.transaction([CACHE_STORES.elements, CACHE_STORES.outbox, CACHE_STORES.meta], "readonly");
  const elementKeys = await requestOf(
    tx.objectStore(CACHE_STORES.elements).index("byBoard").getAllKeys(boardId) as IDBRequest<IDBValidKey[]>,
  );
  const meta = await requestOf(
    tx.objectStore(CACHE_STORES.meta).get(boardId) as IDBRequest<StoredMeta | undefined>,
  );
  const queued = await requestOf(
    tx.objectStore(CACHE_STORES.outbox).index("byBoard").getAll(boardId) as IDBRequest<StoredQueueItem[]>,
  );
  await done(tx);

  let localStorageKeys: string[] = [];
  try {
    localStorageKeys = Object.keys(localStorage);
  } catch {
    localStorageKeys = ["<unavailable>"];
  }

  return {
    dbName: CACHE_DB_NAME,
    dbVersion: CACHE_DB_VERSION,
    stores,
    elementKeys: elementKeys.map((key) => (Array.isArray(key) ? key : [key])),
    meta: meta ?? null,
    queuedOps: queued.length,
    localStorageKeys,
    indexedDbNames: typeof indexedDB.databases === "function" ? (await indexedDB.databases()).map((d) => d.name) : [],
  };
}
