/**
 * 服务端「用户公开素材包」的客户端缓存。
 *
 * 素材册列表、我的包状态、画板侧栏里的已添加公开包都从这一份状态派生；
 * 公开包素材用服务端 Raw 地址（`EmojiAsset.url`），不复制进 IndexedDB。
 */
import { useSyncExternalStore } from "react";
import { libraryPackIdOfSlug } from "@whiteboard/shared/light";
import { isHandbookCategorySlug } from "./emoji/categories";
import type { EmojiAsset, EmojiTheme } from "./emoji/types";
import {
  createLibraryPack,
  fetchLibraryPacks,
  fetchMyLibraryPacks,
  setLibraryPackStatus,
  uploadLibraryPackAsset,
  type PublishedLibraryPack,
} from "./libraryPacksApi";

export type PublishedPacksState = {
  /** 公开列表（含当前身份已添加、但已下线的包） */
  packs: PublishedLibraryPack[];
  /** 当前用户自己的包（含草稿/已下线），未登录为空 */
  mine: PublishedLibraryPack[];
  loaded: boolean;
};

const EMPTY: PublishedPacksState = { packs: [], mine: [], loaded: false };
let state: PublishedPacksState = EMPTY;
const listeners = new Set<() => void>();
let publicInflight: Promise<void> | null = null;
let mineInflight: Promise<void> | null = null;
let publicSeq = 0;
let mineSeq = 0;

function emit() {
  for (const listener of listeners) listener();
}

export function subscribePublishedPacks(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishedPacksSnapshot(): PublishedPacksState {
  return state;
}

/** 用首屏 bootstrap 的结果整体替换公开包与「我的包」。 */
export function applyPublishedPacks(packs: PublishedLibraryPack[], mine: PublishedLibraryPack[]): void {
  state = { packs, mine, loaded: true };
  emit();
}

export function usePublishedPacks(): PublishedPacksState {
  return useSyncExternalStore(subscribePublishedPacks, publishedPacksSnapshot, publishedPacksSnapshot);
}

export function loadPublishedPacks(force = false): Promise<void> {
  if (publicInflight && !force) return publicInflight;
  const seq = ++publicSeq;
  publicInflight = (async () => {
    const result = await fetchLibraryPacks();
    if (seq !== publicSeq) return;
    if (result.ok) state = { ...state, packs: result.data.packs ?? [], loaded: true };
    else state = { ...state, loaded: true };
    emit();
  })().finally(() => {
    if (seq === publicSeq) publicInflight = null;
  });
  return publicInflight;
}

export function loadMyPublishedPacks(force = false): Promise<void> {
  if (mineInflight && !force) return mineInflight;
  const seq = ++mineSeq;
  mineInflight = (async () => {
    const result = await fetchMyLibraryPacks();
    if (seq !== mineSeq) return;
    if (result.ok) state = { ...state, mine: result.data.packs ?? [] };
    else state = { ...state, mine: [] };
    emit();
  })().finally(() => {
    if (seq === mineSeq) mineInflight = null;
  });
  return mineInflight;
}

function allPacks(): PublishedLibraryPack[] {
  const map = new Map<string, PublishedLibraryPack>();
  for (const pack of [...state.mine, ...state.packs]) map.set(pack.id, pack);
  return [...map.values()];
}

export function publishedPackOfSlug(slug: string | null): PublishedLibraryPack | null {
  if (!slug) return null;
  const id = libraryPackIdOfSlug(slug);
  if (!id) return null;
  return allPacks().find((pack) => pack.id === id) ?? null;
}

export function myPublishedPackOfLocalSlug(localSlug: string): PublishedLibraryPack | null {
  return state.mine.find((pack) => pack.localSlug === localSlug) ?? null;
}

const pad = (seq: number) => String(seq).padStart(3, "0");

/** 公开包 → 侧栏可用的 EmojiTheme；图片走服务端 Raw 地址。 */
export function publishedThemeOfSlug(slug: string | null): EmojiTheme | null {
  const pack = publishedPackOfSlug(slug);
  if (!pack) return null;
  const addedAt = Date.parse(pack.publishedAt ?? pack.updatedAt);
  const assets = pack.assets.map<EmojiAsset>((asset) => ({
    id: `sakura.emoji.${pack.slug}.${pad(asset.seq)}`,
    topic: pack.slug,
    topicLabel: pack.title,
    topicShort: pack.title.slice(0, 2),
    topicGuide: pack.description,
    seq: asset.seq,
    name: asset.name,
    shortName: asset.shortName,
    sourceFile: asset.sourceFile,
    format: asset.format,
    width: asset.width,
    height: asset.height,
    bytes: asset.bytes,
    hash: asset.hash,
    frames: asset.frames,
    durationMs: asset.durationMs,
    animated: asset.animated,
    tags: pack.tags,
    source: "catalog",
    packId: `published.${pack.id}`,
    version: "1.0",
    addedAt: Number.isFinite(addedAt) ? addedAt : Date.now(),
    url: asset.url,
  }));
  return {
    slug: pack.slug,
    label: pack.title,
    short: pack.title.slice(0, 2),
    guide: pack.description,
    guideLong: pack.description,
    folder: pack.localSlug,
    cover: pack.assets[0]?.url,
    animated: pack.animated,
    tags: pack.tags,
    assets,
    count: pack.count,
    bytes: pack.bytes,
    formats: pack.formats,
    dims: "",
    source: "catalog",
    packId: `published.${pack.id}`,
    version: "1.0",
    addedAt: Number.isFinite(addedAt) ? addedAt : Date.now(),
  };
}

function replacePack(pack: PublishedLibraryPack) {
  state = {
    ...state,
    mine: state.mine.some((item) => item.id === pack.id)
      ? state.mine.map((item) => (item.id === pack.id ? pack : item))
      : [pack, ...state.mine],
    packs:
      pack.status === "published"
        ? state.packs.some((item) => item.id === pack.id)
          ? state.packs.map((item) => (item.id === pack.id ? pack : item))
          : [pack, ...state.packs]
        : state.packs.map((item) => (item.id === pack.id ? pack : item)),
  };
  emit();
}

/**
 * 把本地导入包公开到素材册：建记录 → 补齐未上传的素材 → 置为 published。
 * 返回服务端最终状态；失败向上抛，由页面提示。
 */
export async function publishLocalTheme(theme: EmojiTheme): Promise<PublishedLibraryPack> {
  const created = await createLibraryPack({
    localSlug: theme.slug,
    title: theme.label,
    description: theme.guideLong || theme.guide,
    tags: theme.tags,
    kind: isHandbookCategorySlug(theme.slug) ? "sticker" : "emoji",
    formats: theme.formats,
    animated: theme.animated,
    assetCount: theme.assets.length,
  });
  if (!created.ok) throw new Error(created.message || created.code || "建立公开记录失败");

  const pack = created.data.pack;
  replacePack(pack);

  const uploaded = new Set(pack.assets.filter((asset) => asset.uploaded).map((asset) => asset.seq));
  // 动态导入：assets → themes → installedCatalog 会反向引用本模块，静态导入形成环
  const { originalBlobOf } = await import("./emoji/assets");
  for (const asset of theme.assets) {
    if (uploaded.has(asset.seq)) continue;
    const blob = await originalBlobOf(asset);
    await uploadLibraryPackAsset(pack.id, asset.seq, blob, {
      name: asset.name,
      shortName: asset.shortName,
      sourceFile: asset.sourceFile,
      hash: asset.hash,
      frames: asset.frames,
      durationMs: asset.durationMs,
    });
  }

  const published = await setLibraryPackStatus(pack.id, "published");
  if (!published.ok) throw new Error(published.message || published.code || "公开失败");
  replacePack(published.data.pack);
  return published.data.pack;
}

/** 取消公开：保留素材与已添加记录，公开列表不再出现。 */
export async function unpublishLibraryPack(id: string): Promise<PublishedLibraryPack> {
  const result = await setLibraryPackStatus(id, "unlisted");
  if (!result.ok) throw new Error(result.message || result.code || "取消公开失败");
  replacePack(result.data.pack);
  return result.data.pack;
}
