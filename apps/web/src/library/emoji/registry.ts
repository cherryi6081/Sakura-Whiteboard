/**
 * 导入/下载主题的元数据仓库：localStorage 只存主题与条目元数据，
 * 原图 Blob 在 IndexedDB（见 store.ts）。
 */
import type { EmojiTheme } from "./types";

const STORAGE_KEY = "sakura.emoji.themes.v1";

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: EmojiTheme[] | null = null;

function read(): EmojiTheme[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is EmojiTheme =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as EmojiTheme).slug === "string" &&
        Array.isArray((item as EmojiTheme).assets),
    );
  } catch (err) {
    console.warn("[emoji] 读取主题元数据失败，按空列表处理", err);
    return [];
  }
}

function persist(themes: EmojiTheme[]) {
  cache = themes;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(themes));
  } catch (err) {
    console.warn("[emoji] 写入主题元数据失败", err);
  }
  listeners.forEach((listener) => listener());
}

export function getExtraThemes(): EmojiTheme[] {
  if (cache === null) cache = read();
  return cache;
}

/** 整批替换（下载页 / 导入完成时用） */
export function setExtraThemes(themes: EmojiTheme[]) {
  persist(themes);
}

export function addExtraTheme(theme: EmojiTheme) {
  persist([...getExtraThemes().filter((item) => item.slug !== theme.slug), theme]);
}

export function removeExtraTheme(slug: string) {
  persist(getExtraThemes().filter((item) => item.slug !== slug));
}

export function isThemeStored(slug: string): boolean {
  return getExtraThemes().some((theme) => theme.slug === slug);
}

export function subscribeExtraThemes(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 素材册可能开在另一个窗口：导入/下载写入 localStorage 后，让画板窗口
// 丢掉缓存并重算主题列表，切回时立即可见，不需要刷新。
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listeners.forEach((listener) => listener());
  });
}
