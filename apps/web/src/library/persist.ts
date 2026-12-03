/**
 * 素材库持久化：localStorage 适配器。
 *
 * 0.18.1 的 `<Excalidraw>` 不会自己调用 useHandleLibrary，宿主必须接管加载/保存，
 * 否则素材库只是内存态（刷新即清空）。
 *
 * 播种语义：
 * - 首次 load 返回当前版本的整套浅色条目；Excalidraw 会把它当作「已保存」基线，用户删掉的条目不会被刷新回填；
 * - 只有检测到旧版本种子条目（模板升级）时才合并当前版本默认项；
 * - save 前清掉旧版本种子条目，避免升级后堆叠同名副本。
 */
import {
  makeLibraryItems,
  pruneStale,
  SEED_PREFIX,
  TEMPLATE_VERSION,
  withDefaults,
  type LibraryItems,
} from "./libraryItems";

const STORAGE_KEY = "sakura.library.v2";

type Persisted = { libraryItems: LibraryItems };

type Listener = (items: LibraryItems) => void;

const listeners = new Set<Listener>();

/** 最近一次 load/save 的完整列表：「恢复默认模板」需要据此保留用户自建条目 */
let lastKnown: LibraryItems = [];

export function getKnownLibraryItems(): LibraryItems {
  return lastKnown;
}

/**
 * 用 Excalidraw 的实时列表刷新「DOM ↔ 条目」映射基线。
 *
 * 侧栏是按 DOM 顺序、按 `lastKnown` 的顺序一一对应的；导入素材库、恢复默认、
 * 或在保存时清理旧版本条目，都可能让 Excalidraw 手里的数组与我们缓存的数组
 * 不再等长，顺序一错，模板卡就会显示成别的条目（例如导入的图片）。
 */
export function setKnownLibraryItems(items: LibraryItems): void {
  lastKnown = items;
}

/** 自建面板订阅素材库变化（用户新增/删除条目后刷新「我的素材」） */
export function subscribeLibrary(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readStored(): LibraryItems | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LibraryItems) : null;
  } catch (err) {
    console.warn("[library] 读取本地素材库失败，回退到默认模板", err);
    return null;
  }
}

export const libraryAdapter = {
  async load(): Promise<Persisted | null> {
    const stored = readStored();
    if (!stored) {
      const items = makeLibraryItems("light");
      lastKnown = items;
      return { libraryItems: items };
    }

    // 只有存在旧版本种子条目（模板升级）时才补当前版本，避免复活用户删掉的条目
    const hasStale = stored.some(
      (item) => item.id.startsWith("sakura.") && !item.id.includes(`@${TEMPLATE_VERSION}-`),
    );
    // 整份素材库一次性被外部导入替换（一条种子都不剩）时补回内置模板；
    // 否则模板分类会只剩导入的图片条目，看起来就是“模板缩略图是别的素材”。
    const replacedByImport =
      stored.length > 0 && !stored.some((item) => item.id.startsWith(SEED_PREFIX));
    const items = hasStale || replacedByImport ? withDefaults(stored, "light") : stored;
    lastKnown = items;
    return { libraryItems: items };
  },

  async save({ libraryItems }: Persisted): Promise<void> {
    const pruned = pruneStale(libraryItems);
    // 映射基线必须等于 Excalidraw 当前渲染的数组；落盘的是清理后的版本，
    // 但清理会改变索引，不能拿它当 DOM 对齐依据。
    lastKnown = libraryItems;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pruned));
    listeners.forEach((fn) => fn(pruned));
  },
};
