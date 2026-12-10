/**
 * 表情包素材的 IndexedDB 分层：
 * - originals：导入/下载主题的原图 Blob；
 * - thumbs：所有主题的 128px WebP 缩略图（内置主题也在这里缓存）。
 *
 * localStorage 只保存主题元数据（批次 2/3），不保存图片字节。
 */

import type { EmojiAsset } from "./types";

const DB_NAME = "sakura.emoji.v1";
const DB_VERSION = 1;
const ORIGINALS = "originals";
const THUMBS = "thumbs";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("当前环境不支持 IndexedDB"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ORIGINALS)) db.createObjectStore(ORIGINALS);
      if (!db.objectStoreNames.contains(THUMBS)) db.createObjectStore(THUMBS);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("打开 IndexedDB 失败"));
  });
  return dbPromise;
}

function requestOf<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB 操作失败"));
  });
}

async function read<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openDb();
    const tx = db.transaction(storeName, "readonly");
    const result = await requestOf(tx.objectStore(storeName).get(key));
    return (result as T | undefined) ?? null;
  } catch (err) {
    console.warn("[emoji] 读取 IndexedDB 失败", storeName, key, err);
    return null;
  }
}

async function write(storeName: string, key: string, value: Blob): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(storeName, "readwrite");
  await requestOf(tx.objectStore(storeName).put(value, key));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB 写入失败"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB 写入被中止"));
  });
}

export function getOriginal(id: string): Promise<Blob | null> {
  return read<Blob>(ORIGINALS, id);
}

export function putOriginal(id: string, blob: Blob): Promise<void> {
  return write(ORIGINALS, id, blob);
}

/**
 * 缩略图缓存键：带上内容哈希。
 *
 * 目录项重新生成后（例如删掉预览图、后续文件编号依次前移），素材 id 不变但
 * 指向的文件变了；只用 id 做键会命中旧缩略图，出现「张数已是 26，第一张还是
 * 旧预览图」的错位。哈希变化即换键，旧缓存自然失效。
 */
export function thumbCacheKey(asset: EmojiAsset): string {
  return asset.hash ? `${asset.id}#${asset.hash}` : asset.id;
}

export function getThumb(id: string): Promise<Blob | null> {
  return read<Blob>(THUMBS, id);
}

export function putThumb(id: string, blob: Blob): Promise<void> {
  return write(THUMBS, id, blob);
}

/** 删除整个主题的缓存（批次 3 删除导入主题时用） */
export async function deleteAssets(ids: string[]): Promise<void> {
  if (!ids.length) return;
  try {
    const db = await openDb();
    const tx = db.transaction([ORIGINALS, THUMBS], "readwrite");
    for (const storeName of [ORIGINALS, THUMBS]) {
      const store = tx.objectStore(storeName);
      for (const id of ids) {
        store.delete(id);
        // 包详情的内容归一化缩略图挂在 thumbs 里，随素材一起清掉
        if (storeName === THUMBS) store.delete(`fit:${id}`);
      }
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB 删除失败"));
    });
  } catch (err) {
    console.warn("[emoji] 删除 IndexedDB 缓存失败", err);
  }
}
