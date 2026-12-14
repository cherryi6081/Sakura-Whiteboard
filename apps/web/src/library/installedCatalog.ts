/**
 * 「添加到内置」的客户端状态。
 *
 * 服务端只存 slug（登录账号永久、游客 `wb_gid` 30 天），这里负责：
 * - 启动时拉取一次，供画板侧栏把目录项并入 `listThemes()`；
 * - 添加/移除后立即更新并通知侧栏重算；
 * - 移除时顺手删掉本地缓存的缩略图/原图，避免残留。
 */
import { useSyncExternalStore } from "react";
import {
  addLibraryTheme,
  fetchLibraryThemes,
  removeLibraryTheme,
  type LibraryThemeScope,
  type LibraryThemesPayload,
} from "./libraryApi";
import { catalogThemeOfSlug, loadCatalogTheme, loadCatalogThemesFor } from "./emoji/handbookCatalog";
import { deleteAssets, thumbCacheKey } from "./emoji/store";
import { loadPublishedPacks, publishedThemeOfSlug } from "./publishedPacks";
import type { EmojiTheme } from "./emoji/types";

export type InstalledCatalogState = {
  scope: LibraryThemeScope;
  slugs: string[];
  /** slug → 添加时间（毫秒），用于 7 天内的 NEW 标识 */
  addedAt: Record<string, number>;
  expiresAt: string | null;
  loaded: boolean;
};

/** NEW 标识的有效期：添加后 7 天内 */
export const NEW_THEME_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const EMPTY: InstalledCatalogState = {
  scope: "none",
  slugs: [],
  addedAt: {},
  expiresAt: null,
  loaded: false,
};

let state: InstalledCatalogState = EMPTY;
let inflight: Promise<void> | null = null;
let requestSeq = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeInstalledThemes(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function installedThemesSnapshot(): InstalledCatalogState {
  return state;
}

export function isCatalogThemeInstalled(slug: string): boolean {
  return state.slugs.includes(slug);
}

export function isCatalogThemeNew(slug: string): boolean {
  const at = state.addedAt[slug];
  return Boolean(at && Date.now() - at < NEW_THEME_WINDOW_MS);
}

/**
 * 统一的 NEW 判断：
 * - 目录项看服务端的添加时间；
 * - 本地导入看导入时间；
 * - 随应用提供的 builtin / download（三个内置手账包）永远不算新。
 */
export function isThemeNew(theme: EmojiTheme): boolean {
  if (theme.source === "catalog") return isCatalogThemeNew(theme.slug);
  if (theme.source === "import") {
    return Boolean(theme.addedAt && Date.now() - theme.addedAt < NEW_THEME_WINDOW_MS);
  }
  return false;
}

/** 已添加的目录项，按服务端返回顺序；供 `listThemes()` 并入侧栏 */
export function installedCatalogThemes(): EmojiTheme[] {
  return state.slugs
    .map((slug) => catalogThemeOfSlug(slug) ?? publishedThemeOfSlug(slug))
    .filter((theme): theme is EmojiTheme => Boolean(theme));
}

/** 启动/侧栏挂载时拉取；force 用于登录态切换后重新对齐 */
export function loadInstalledThemes(force = false): Promise<void> {
  if (inflight && !force) return inflight;
  const seq = ++requestSeq;
  inflight = (async () => {
    const [result] = await Promise.all([fetchLibraryThemes(), loadPublishedPacks(force)]);
    if (seq !== requestSeq) return;
    if (result.ok) {
      await applyInstalledThemes(result.data, () => seq !== requestSeq);
    } else {
      // 网络/服务端异常时不清空已有状态，避免侧栏主题瞬间消失
      state = { ...state, loaded: true };
      emit();
    }
  })().finally(() => {
    if (seq === requestSeq) inflight = null;
  });
  return inflight;
}

/**
 * 用服务端响应替换「已添加的目录项」。单独接口与首屏 bootstrap 共用，
 * `isStale` 用于在目录包加载完之后丢弃过期响应。
 */
export async function applyInstalledThemes(
  payload: LibraryThemesPayload,
  isStale: () => boolean = () => false,
): Promise<void> {
  const items = payload.items ?? [];
  // 已添加的目录包需要完整素材清单才能进画板侧栏；目录按包拆成静态 JSON，
  // 这里只加载「自己添加过的那几个包」，公开包 slug 会被忽略（走 publishedThemeOfSlug）。
  if (items.length) {
    await loadCatalogThemesFor(items.map((item) => item.slug));
    if (isStale()) return;
  }
  const addedAt: Record<string, number> = {};
  for (const item of items) {
    const at = Date.parse(item.addedAt);
    if (Number.isFinite(at)) addedAt[item.slug] = at;
  }
  state = {
    scope: payload.scope,
    slugs: items.map((item) => item.slug),
    addedAt,
    expiresAt: payload.expiresAt,
    loaded: true,
  };
  emit();
}

export async function addInstalledCatalogTheme(slug: string): Promise<void> {
  const result = await addLibraryTheme(slug);
  if (!result.ok) {
    throw new Error(result.message || result.code || "添加失败");
  }
  const next = state.slugs.includes(slug) ? state.slugs : [...state.slugs, slug];
  // 添加后要立刻能在侧栏取用：先把这包的素材清单拉下来再提交状态
  // （公开包不在目录里，`loadCatalogTheme` 直接返回 null，不会发请求）
  try {
    await loadCatalogTheme(slug);
  } catch (err) {
    console.warn("[library] 目录包加载失败", slug, err);
  }
  const at = result.data.addedAt ? Date.parse(result.data.addedAt) : Date.now();
  state = {
    scope: result.data.scope,
    slugs: next,
    addedAt: { ...state.addedAt, [slug]: Number.isFinite(at) ? at : Date.now() },
    expiresAt: result.data.expiresAt ?? state.expiresAt,
    loaded: true,
  };
  emit();
}

export async function removeInstalledCatalogTheme(slug: string): Promise<void> {
  const result = await removeLibraryTheme(slug);
  if (!result.ok) {
    throw new Error(result.message || result.code || "移除失败");
  }
  const restAddedAt = { ...state.addedAt };
  delete restAddedAt[slug];
  state = {
    scope: result.data.scope,
    slugs: state.slugs.filter((item) => item !== slug),
    addedAt: restAddedAt,
    expiresAt: state.expiresAt,
    loaded: true,
  };
  emit();
  const theme = catalogThemeOfSlug(slug);
  if (theme) {
    // 原图是静态资源；这里主要清 IndexedDB 里的缩略图/缓存原图
    void deleteAssets(theme.assets.flatMap((asset) => [asset.id, thumbCacheKey(asset)]));
  }
}

export function useInstalledCatalog(): InstalledCatalogState {
  return useSyncExternalStore(subscribeInstalledThemes, installedThemesSnapshot, installedThemesSnapshot);
}
