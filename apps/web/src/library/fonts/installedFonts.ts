/**
 * 「添加到账号」的字体收藏状态。
 *
 * 服务端只存 slug（登录账号永久、游客 `wb_gid` 30 天），这里负责：
 * - 启动/进页时拉取一次，供字体素材页与画板注册使用；
 * - 添加/移除后立即更新并通知订阅者；
 * - 画板在 Excalidraw 首次渲染前用 `installedFontItems()` 取条目注册字体。
 */
import { useSyncExternalStore } from "react";
import { MAX_LIBRARY_FONTS } from "@whiteboard/shared";
import {
  addLibraryFont,
  addLibraryFontsBatch,
  fetchLibraryFonts,
  removeLibraryFont,
  type LibraryFontScope,
} from "./fontsApi";
import { FONTS, type FontItem } from "./catalog";

/** 账号最多同时添加的字体数：每款字体动辄几 MB，限制数量避免一次性拉满字形 */
export const MAX_INSTALLED_FONTS = MAX_LIBRARY_FONTS;

export type InstalledFontsState = {  scope: LibraryFontScope;
  slugs: string[];
  /** slug → 添加时间（毫秒），用于展示 */
  addedAt: Record<string, number>;
  expiresAt: string | null;
  loaded: boolean;
};

const EMPTY: InstalledFontsState = {
  scope: "none",
  slugs: [],
  addedAt: {},
  expiresAt: null,
  loaded: false,
};

let state: InstalledFontsState = EMPTY;
let inflight: Promise<void> | null = null;
let requestSeq = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeInstalledFonts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function installedFontsSnapshot(): InstalledFontsState {
  return state;
}

export function isFontInstalled(slug: string): boolean {
  return state.slugs.includes(slug);
}

/** 已添加的字体，按服务端返回顺序；画板注册直接使用这个结果 */
export function installedFontItems(): FontItem[] {
  const byId = new Map(FONTS.map((font) => [font.id, font]));
  return state.slugs
    .map((slug) => byId.get(slug))
    .filter((font): font is FontItem => Boolean(font));
}

/** 启动/进页时拉取；force 用于登录态切换后重新对齐 */
export function loadInstalledFonts(force = false): Promise<void> {
  if (inflight && !force) return inflight;
  const seq = ++requestSeq;
  inflight = (async () => {
    const result = await fetchLibraryFonts();
    if (seq !== requestSeq) return;
    if (result.ok) {
      const items = result.data.items ?? [];
      const addedAt: Record<string, number> = {};
      for (const item of items) {
        const at = Date.parse(item.addedAt);
        if (Number.isFinite(at)) addedAt[item.slug] = at;
      }
      state = {
        scope: result.data.scope,
        slugs: items.map((item) => item.slug),
        addedAt,
        expiresAt: result.data.expiresAt,
        loaded: true,
      };
    } else {
      // 网络/服务端异常时不清空已有状态，避免画板字体瞬间消失
      state = { ...state, loaded: true };
    }
    emit();
  })().finally(() => {
    if (seq === requestSeq) inflight = null;
  });
  return inflight;
}

export async function addInstalledFont(slug: string): Promise<void> {
  if (!state.slugs.includes(slug) && state.slugs.length >= MAX_INSTALLED_FONTS) {
    throw new Error(`最多同时添加 ${MAX_INSTALLED_FONTS} 款字体，请先移除一些`);
  }
  const result = await addLibraryFont(slug);
  if (!result.ok) {
    throw new Error(result.message || result.code || "添加失败");
  }
  const next = state.slugs.includes(slug) ? state.slugs : [...state.slugs, slug];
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

export type InstalledFontsBatchResult = {
  /** 本次真正新装上的 slug */
  installed: string[];
  /** 请求时就已经拥有的 slug */
  already: string[];
  /** 因账号上限未安装的 slug */
  blocked: string[];
  limit: number;
  /** 安装后账号当前占用的字体总数 */
  used: number;
  remaining: number;
};

/**
 * 「一键补齐」：一次批量安装，服务端按账号剩余名额决定装哪些、挡哪些。
 * 不在这里预裁数量，避免前端算出的占用与服务端不一致时给出错误反馈。
 */
export async function addInstalledFontsBatch(slugs: string[]): Promise<InstalledFontsBatchResult> {
  const unique = [...new Set(slugs)];
  if (unique.length === 0) {
    return {
      installed: [],
      already: [],
      blocked: [],
      limit: MAX_INSTALLED_FONTS,
      used: state.slugs.length,
      remaining: Math.max(0, MAX_INSTALLED_FONTS - state.slugs.length),
    };
  }

  const result = await addLibraryFontsBatch(unique);
  if (!result.ok) {
    throw new Error(result.message || result.code || "批量添加失败");
  }

  const next = [...state.slugs];
  const addedAt = { ...state.addedAt };
  for (const item of result.data.installed) {
    if (!next.includes(item.slug)) next.push(item.slug);
    const at = Date.parse(item.addedAt);
    addedAt[item.slug] = Number.isFinite(at) ? at : Date.now();
  }
  state = {
    scope: result.data.scope,
    slugs: next,
    addedAt,
    expiresAt: result.data.expiresAt ?? state.expiresAt,
    loaded: true,
  };
  emit();

  return {
    installed: result.data.installed.map((item) => item.slug),
    already: result.data.already,
    blocked: result.data.blocked,
    limit: result.data.limit,
    used: result.data.used,
    remaining: result.data.remaining,
  };
}

export async function removeInstalledFont(slug: string): Promise<void> {
  const result = await removeLibraryFont(slug);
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
}

export function useInstalledFonts(): InstalledFontsState {
  return useSyncExternalStore(subscribeInstalledFonts, installedFontsSnapshot, installedFontsSnapshot);
}
