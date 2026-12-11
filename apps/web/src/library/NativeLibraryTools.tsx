/**
 * 原生 Library 上方的「类别条 + 搜索 + 两级工程模板」注入层。
 *
 * 为什么注入而不是自建侧栏：原生 `.library-unit` 的缩略图、点击插入、拖拽、
 * 多选、删除、底部「加入素材库」都是库内部实现；自建一套会把同一批元素再
 * 展示一遍，也容易和原生行为漂移。这里只接管「展示哪些条目」：
 *
 * - 类别条不设「全部」（和各类别重复展示同一批元素），默认落在工程模板；
 * - 工程模板是两级：一级只列 13 张整图模板，点一张进二级，只显示
 *   `map.ts` 里该模板用到的 1–7 个元件；
 * - 搜索跨全部类别与层级，结果渲染成列表（模板「打开」进二级、元件「插入」
 *   并标注所属模板），此时原生网格整体隐藏；
 * - 我的素材保持一级平铺。
 *
 * DOM 与条目的对应关系：个人素材网格（unpublished，可能带「加入素材库」磁贴）
 * 在前，种子网格（published）在后；两个网格里的 `.library-unit` 顺序与库条目
 * 一致，所以按索引就能把过滤结果贴回原生卡片。条目数据来自 persist 最近一次
 * load/save（`getKnownLibraryItems`），用户新增/删除后由订阅与轮询刷新。
 *
 * 插入后侧栏保持打开：Excalidraw 的 `addElementsFromPasteOrLibrary` 会主动把
 * `openSidebar` 置空，只有侧栏「docked 且 canFitSidebar」才保留（见 App.ts 的注释）。
 * docked 由公开的 appState 字段 `defaultSidebarDockedPreference` 控制，这里钉成
 * true；`canFitSidebar` 由 BoardCanvas 的 `UIOptions.dockedSidebarBreakpoint` 决定，
 * 那里把它钉成 1（属性面板停靠会让 `.excalidraw` 收窄 272px，任何按宽度算的断点
 * 都会在窄窗口下把插入判定成「放不下」，插入即关库）。
 * 这样插入时面板根本不会被卸载，类别、层级、滚动位置都不会丢，也不会出现
 * 「关一下再重开」。按产品口径，素材库除用户主动关闭（顶栏按钮、关闭键、Esc）
 * 外一直存在：点画布元素 / 空白 / 框选 / 拖拽 / 双击编辑都不关，docked 侧栏本来
 * 就跳过「点外面关闭」，这里只需在下方补回 Esc。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { RefObject } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  CAT_LABEL,
  CATALOG,
  categoryOfItem,
  catalogEntryOfItem,
  DEFAULT_CATEGORY,
  LIBRARY_CATEGORIES,
  type CatalogEntry,
} from "./catalog";
import { PALETTE } from "./spec";
import { componentSlugsOfTemplate, templateNamesOfComponent } from "./map";
import { seedItemId, type LibraryItem } from "./libraryItems";
import { getKnownLibraryItems, subscribeLibrary } from "./persist";
import { restoreDefaultTemplates } from "./useSeedLibrary";
import { EmojiBrowser } from "./emoji/EmojiBrowser";
import { EmojiImportWizard } from "./emoji/EmojiImportWizard";
import { insertEmojiAsset, prepareEmojiUpload, type EmojiUploader } from "./emoji/assets";
import { searchEmoji } from "./emoji/search";
import { subscribeExtraThemes } from "./emoji/registry";
import { loadInstalledThemes, subscribeInstalledThemes } from "./installedCatalog";
import { assetOfId, formatMB, isHandbookCategorySlug, isHandbookCategoryTheme, listThemes } from "./emoji/themes";
import { useEmojiThumb } from "./emoji/useEmojiThumb";
import type { EmojiAsset, EmojiTheme } from "./emoji/types";
import { parseBoardRoute } from "../board/route";
import { saveBoardUiSnapshot } from "../board/uiSnapshot";
import { tryOpenLibraryWindow } from "./openLibraryWindow";
import "./library.css";

/** 数据未就绪时的兜底列表：只用于名称搜索与计数，不参与 DOM 映射 */
let fallbackItems: LibraryItem[] | null = null;

function currentItems(): readonly LibraryItem[] {
  const known = getKnownLibraryItems() as readonly LibraryItem[];
  if (known.length) return known;
  if (!fallbackItems) {
    fallbackItems = CATALOG.map((entry) => ({
      id: seedItemId(entry, "light"),
      status: "published" as const,
      created: 0,
      elements: [],
    })) as LibraryItem[];
  }
  return fallbackItems;
}

function textOf(item: LibraryItem): string {
  const parts: string[] = [];
  for (const element of item.elements) {
    const el = element as { type?: string; text?: string };
    if (el.type === "text" && el.text) parts.push(el.text);
  }
  return parts.join("\n");
}

/** 拼接后去掉所有空白：Excalidraw 自动换行会把一个词拆成多段，拼回去才能对上目录里的原文 */
const squashText = (value: string) => value.replace(/[\s\u3000]+/g, "").toLowerCase();

const entryTextCache = new Map<string, string>();
let templateByTextCache: Map<string, CatalogEntry> | null = null;

function textSigOfEntry(entry: CatalogEntry): string {
  const hit = entryTextCache.get(entry.id);
  if (hit !== undefined) return hit;
  let raw = "";
  for (const el of entry.build(PALETTE.light) as Array<{
    type?: string;
    text?: string;
    label?: { text?: string };
  }>) {
    if (el.type === "text" && el.text) raw += el.text;
    if (el.label?.text) raw += el.label.text;
  }
  const sig = squashText(raw);
  entryTextCache.set(entry.id, sig);
  return sig;
}

/** 原生卡片里已经画出来的文字（与导出 SVG 同源），用来核对这张卡到底装的是哪张模板 */
function textSigOfUnit(unit: HTMLElement): string {
  const svg = unit.querySelector(".library-unit__dragger > svg") ?? unit.querySelector("svg");
  if (!svg) return "";
  return squashText(
    Array.from(svg.querySelectorAll("text"))
      .map((node) => node.textContent ?? "")
      .join(""),
  );
}

/**
 * 「整张模板的全部文字」→ 模板条目。
 *
 * 索引一一对应只在一份数组时成立；一旦外来素材库混进 published，模板卡就会
 * 按位置显示成别的条目。文字指纹是整张模板独有的（78 张两两不同），可用来
 * 把卡片重新认回自己的模板，也让没有文字的图片素材不会冒充模板。
 */
function templateEntryByText(): Map<string, CatalogEntry> {
  if (templateByTextCache) return templateByTextCache;
  const map = new Map<string, CatalogEntry>();
  const ambiguous = new Set<string>();
  for (const entry of CATALOG) {
    if (entry.kind !== "template") continue;
    const sig = textSigOfEntry(entry);
    if (!sig) continue;
    if (map.has(sig)) ambiguous.add(sig);
    else map.set(sig, entry);
  }
  for (const sig of ambiguous) map.delete(sig);
  templateByTextCache = map;
  return map;
}

/** 搜索口径：种子条目按目录中文名 / 类别 / 所属模板 / 文本，用户条目按「自建素材」+ 文本 */
function haystackOf(item: LibraryItem): string {
  const entry = catalogEntryOfItem(item.id);
  const owners =
    entry?.kind === "component" ? templateNamesOfComponent(entry.slug).join(" ") : "";
  return [
    item.id,
    entry ? entry.name : "自建素材",
    entry ? CAT_LABEL[entry.cat] : "",
    entry ? (entry.kind === "template" ? "整图模板" : "元件") : "",
    owners,
    textOf(item),
  ]
    .join("\n")
    .toLowerCase();
}

type FilterState = {
  category: string;
  /** 模板的二级：模板 slug；null = 一级 */
  templateSlug: string | null;
  query: string;
};

/**
 * 把类别 / 层级 / 搜索条件贴回原生 DOM。
 * 只切 class、隐藏网格，不动条目数据、不动卡片自身结构。
 * 同时把「条目 id → 原生卡片」记进 map，供搜索列表和「插入此模板」触发原生插入。
 */
/**
 * 过滤状态写到 `data-*` 而不是 class：原生卡片 hover 时 React 会重写 className
 * （`library-unit--hover`），把我们加的 class 一并抹掉，宽卡会瞬间缩回 55px、
 * 隐藏卡会闪回，等下一个 rAF 才补回来——表现就是悬停闪烁。dataset 不经 React，
 * 不会被覆盖。
 */
function setFlag(unit: HTMLElement, key: "wbOff" | "wbWide", on: boolean) {
  const next = on ? "1" : undefined;
  if (unit.dataset[key] !== next) {
    if (next) unit.dataset[key] = next;
    else delete unit.dataset[key];
  }
}

/**
 * 一级的行业分组标题。
 *
 * 原生网格是 React 渲染的 `.library-unit` 列表；这里把标题节点插到「该组第一张
 * 可见卡片」之前，用 `grid-column: 1/-1` 占满整行。只在位置不对时插入、只在
 * 文案变化时写 textContent，保证 MutationObserver 触发的下一轮是空操作（不会抖动）。
 * 标题隐藏用 `display:none` 而不是移除：搜索 / 二级时直接让位，
 * 回到一级分组时再按需插回。
 */
function syncGroupHeaders(
  grid: HTMLElement,
  groups: Map<string, { first: HTMLElement | null; visible: number; total: number }>,
  show: boolean,
) {
  const existing = new Map<string, HTMLElement>();
  for (const node of Array.from(
    grid.querySelectorAll<HTMLElement>(":scope > [data-wb-group]"),
  )) {
    existing.set(node.dataset.wbGroup ?? "", node);
  }

  for (const [cat, info] of groups) {
    let header = existing.get(cat);
    if (!header) {
      header = document.createElement("div");
      header.className = "wb-lib-group";
      header.dataset.wbGroup = cat;
      const name = document.createElement("span");
      name.className = "wb-lib-group__name";
      const count = document.createElement("span");
      count.className = "wb-lib-group__n";
      header.append(name, count);
    }
    const name = header.querySelector<HTMLElement>(".wb-lib-group__name");
    const count = header.querySelector<HTMLElement>(".wb-lib-group__n");
    const label = CAT_LABEL[cat as keyof typeof CAT_LABEL] ?? cat;
    if (name && name.textContent !== label) name.textContent = label;
    const total = String(info.total);
    if (count && count.textContent !== total) count.textContent = total;

    const hidden = !show || info.visible === 0 || !info.first;
    const display = hidden ? "none" : "";
    if (header.style.display !== display) header.style.display = display;
    if (!hidden && info.first && header.nextElementSibling !== info.first) {
      grid.insertBefore(header, info.first);
    }
  }

  for (const [cat, header] of existing) {
    if (!groups.has(cat)) header.remove();
  }
}

function applyPanel(host: HTMLElement, state: FilterState, unitMap: Map<string, HTMLElement>) {
  const panel = host.parentElement;
  if (!panel) return;
  panel.classList.add("wb-libbar-on");
  // 搜索态让注入条吃满面板高度（CSS 里原生网格容器同时让位）
  panel.classList.toggle("wb-libbar-search", Boolean(state.query.trim()));

  // 侧栏根节点由库渲染，React 会重写 className；夜间配色作用域改用 dataset 标记，
  // 只翻这一块岛（画布/外壳不继承）。
  const sidebar = panel.closest<HTMLElement>(".excalidraw .sidebar");
  if (sidebar && sidebar.dataset.wbIsland !== "1") sidebar.dataset.wbIsland = "1";

  const wrap = panel.querySelector<HTMLElement>(".library-menu-items-container__items");
  if (!wrap) return;

  const grids = Array.from(
    wrap.querySelectorAll<HTMLElement>(":scope > .library-menu-items-container__grid"),
  );
  const publishedGrid =
    grids.find((grid) =>
      grid.previousElementSibling?.classList.contains(
        "library-menu-items-container__header--excal",
      ),
    ) ?? null;

  const items = currentItems();
  const published = items.filter((item) => item.status === "published");
  const personal = items.filter((item) => item.status !== "published");
  /** 条目 id → 它在 published 里的那一项：按文字认回模板后，点击/插入仍走正确的条目 */
  const itemByEntryId = new Map<string, LibraryItem>();
  for (const item of published) {
    const entry = catalogEntryOfItem(item.id);
    if (entry) itemByEntryId.set(entry.id, item);
  }

  const q = state.query.trim().toLowerCase();
  const searching = q.length > 0;
  const matches = (item: LibraryItem) => haystackOf(item).includes(q);
  const templateComponents = state.templateSlug
    ? new Set(componentSlugsOfTemplate(state.templateSlug))
    : null;

  unitMap.clear();
  const emojiLike = state.category === "emoji" || state.category === "handbook";
  wrap.classList.toggle("wb-lib-units--hidden", searching || emojiLike);
  panel.classList.toggle("wb-libbar-emoji", emojiLike && !searching);

  /** 一级分组：cat → 首个可见卡片 + 可见数 / 总数 */
  const groups = new Map<string, { first: HTMLElement | null; visible: number; total: number }>();

  // 种子网格：索引一一对应 published 数组
  let publishedIndex = 0;
  if (publishedGrid) {
    for (const unit of Array.from(
      publishedGrid.querySelectorAll<HTMLElement>(":scope > .library-unit"),
    )) {
      const item = published[publishedIndex];
      publishedIndex += 1;
      const baseEntry = item ? catalogEntryOfItem(item.id) : null;
      const hasSvg = Boolean(unit.querySelector("svg"));
      const unitText = hasSvg ? textSigOfUnit(unit) : "";
      const textEntry = hasSvg && unitText ? templateEntryByText().get(unitText) : undefined;
      // 优先按「整张模板的文字」认回自己的条目；认不出时退回位置映射。
      let entry = textEntry && itemByEntryId.has(textEntry.id) ? textEntry : baseEntry;
      // 模板卡必须真的装着这张模板：图片/元件冒充时文字对不上，直接按非模板处理。
      if (hasSvg && entry?.kind === "template" && unitText !== textSigOfEntry(entry)) {
        entry = null;
      }
      const mappedItem = entry ? itemByEntryId.get(entry.id) : undefined;
      const target = mappedItem ?? item;
      if (target) unitMap.set(target.id, unit);

      let visible: boolean;
      if (!item) {
        visible = false;
      } else if (searching) {
        visible = matches(item);
      } else if (state.category !== "eng" || !entry) {
        visible = false;
      } else if (!state.templateSlug) {
        visible = entry.kind === "template";
      } else {
        visible = entry.kind === "component" && Boolean(templateComponents?.has(entry.slug));
      }

      if (
        entry?.kind === "template" &&
        !searching &&
        state.category === "eng" &&
        !state.templateSlug
      ) {
        const group = groups.get(entry.cat) ?? { first: null, visible: 0, total: 0 };
        group.total += 1;
        if (visible) {
          group.visible += 1;
          if (!group.first) group.first = unit;
        }
        groups.set(entry.cat, group);
      }

      setFlag(unit, "wbOff", !visible);
      setFlag(
        unit,
        "wbWide",
        visible && !searching && state.category === "eng" && !state.templateSlug && entry?.kind === "template",
      );
      // 一级点模板卡 = 进二级，不是插入；把归属写到 dataset 供点击拦截读取
      unit.dataset.wbKind = entry?.kind ?? "personal";
      unit.dataset.wbSlug = entry?.slug ?? "";
      // 整图模板卡悬停显示名字（library.css 的 ::after 读这个属性）。
      // 只给模板挂：二级元件已有面包屑，个人素材没有目录名，避免多出噪声。
      // 走 dataset 而不是插入子节点，React 重渲染不会把它抹掉。
      if (entry?.kind === "template" && entry.name) unit.dataset.wbName = entry.name;
      else delete unit.dataset.wbName;
    }
  }

  if (publishedGrid) {
    syncGroupHeaders(
      publishedGrid,
      groups,
      state.category === "eng" &&
        !searching &&
        !state.templateSlug,
    );
  }

  // 个人素材网格：可能只有「待定磁贴」、也可能拆成多个网格；逐个按 DOM 顺序对齐，
  // 「加入素材库」磁贴不对应库条目，直接跳过。
  let personalIndex = 0;
  for (const grid of grids) {
    if (grid === publishedGrid) continue;
    for (const unit of Array.from(
      grid.querySelectorAll<HTMLElement>(":scope > .library-unit"),
    )) {
      setFlag(unit, "wbWide", false);
      // 「加入素材库」待定磁贴在这个版本里是 `.library-unit__pulse`，不对应库条目
      if (unit.querySelector(".library-unit__pulse, .library-unit__adder")) {
        setFlag(unit, "wbOff", searching || state.category !== "mine");
        continue;
      }
      const item = personal[personalIndex];
      personalIndex += 1;
      if (item) unitMap.set(item.id, unit);
      const visible = Boolean(item) && !searching && state.category === "mine";
      setFlag(unit, "wbOff", !visible);
    }
  }
}

/**
 * 搜索列表 / 二级预览的缩略图：直接复用原生卡片里已经渲染好的 SVG，
 * 避免再跑一遍 exportToSvg（同一批数据、同一套渲染结果）。
 * 记录「这张 slot 当前装的是哪个条目的图」，切换模板/搜索词导致 slot 复用时不残留旧图。
 */
function harvestThumbs(host: HTMLElement, unitMap: Map<string, HTMLElement>) {
  host.querySelectorAll<HTMLElement>("[data-wb-thumb-for]").forEach((slot) => {
    const id = slot.dataset.wbThumbFor ?? "";
    if (slot.dataset.wbThumbDone === id && slot.firstElementChild) return;
    const unit = unitMap.get(id);
    const svg = unit?.querySelector("svg");
    if (svg) {
      slot.innerHTML = svg.outerHTML;
      slot.dataset.wbThumbDone = id;
    }
  });
}

/** 搜索结果里的表情包缩略图（懒加载，命中时通常已在缓存） */
function EmojiHitThumb({ asset }: { asset: EmojiAsset }) {
  const { url, holderRef } = useEmojiThumb(asset, true);
  return (
    <span className="wb-lib-hit__thumb wb-lib-hit__thumb--img" ref={holderRef}>
      {url ? <img src={url} alt="" draggable={false} /> : null}
    </span>
  );
}

function EmojiThemeThumb({ theme }: { theme: EmojiTheme }) {
  return (
    <span className="wb-lib-hit__thumb wb-lib-hit__thumb--img">
      {theme.cover ? (
        <img src={`${import.meta.env.BASE_URL || "/"}${theme.cover}`} alt="" draggable={false} />
      ) : null}
    </span>
  );
}

/**
 * 把素材库侧栏钉成常驻 docked。
 *
 * `App.addElementsFromPasteOrLibrary` 只在「侧栏 docked 且放得下」时保留
 * `openSidebar`，否则置空（见库里的注释；拖拽落点这条路还是 async 的，关得更晚）。
 * docked 没有独立开关，但 `DefaultSidebar` 直接读这个公开的 appState 字段；写成
 * true 后插入时侧栏根本不会卸载，类别 / 层级 / 滚动位置自然保留。
 *
 * 不能在 api 刚就绪时只写一次：库随后初始化场景会用 `restore()` 的整份 appState
 * 覆盖掉它。所以放在面板观察循环里，侧栏每次打开都核对一次（值已经对了就不写）。
 */
function ensureSidebarDocked(api: ExcalidrawImperativeAPI | null) {
  if (!api) return;
  if (api.getAppState().defaultSidebarDockedPreference === true) return;
  api.updateScene({ appState: { defaultSidebarDockedPreference: true } });
}

type Props = {
  api: ExcalidrawImperativeAPI | null;
  rootRef: RefObject<HTMLDivElement | null>;
  canPersistEmoji?: boolean;
  onUploadEmojiImage?: EmojiUploader;
  /** 属性面板是否收起：离板去素材册前要连同侧栏开合一起记下来 */
  inspectorCollapsed?: boolean;
};

/**
 * 离板去素材册 / 下载页前，把当前侧栏开合记到这块白板名下。
 * 素材册优先新窗口打开，画板不卸载；这里的快照只用于弹窗被拦截、
 * 回退成整页跳转的情况，回来时由 BoardPage 按快照还原。
 */
function rememberBoardUiBeforeLeaving(
  api: ExcalidrawImperativeAPI | null,
  inspectorCollapsed: boolean,
): void {
  const route = parseBoardRoute(window.location.pathname, window.location.search);
  if (route.kind !== "board") return;
  const open = api?.getAppState().openSidebar;
  saveBoardUiSnapshot(route.boardId, {
    libraryOpen: Boolean(open && open.name === "default" && open.tab === "library"),
    inspectorCollapsed,
  });
}

/** 从下载页/导入向导带回来的主题选择：读一次即清，避免下次打开还停在该主题 */
function takePendingEmojiTopic(): string | null {
  try {
    const slug = sessionStorage.getItem("sakura:emoji.topic");
    if (slug) sessionStorage.removeItem("sakura:emoji.topic");
    return slug;
  } catch {
    return null;
  }
}

/** 只要求落在「表情包」类别（没有具体主题） */
function takePendingEmojiCategory(): boolean {
  try {
    const on = sessionStorage.getItem("sakura:emoji.category") === "1";
    if (on) sessionStorage.removeItem("sakura:emoji.category");
    return on;
  } catch {
    return false;
  }
}

export function NativeLibraryTools({ api, rootRef, canPersistEmoji, onUploadEmojiImage, inspectorCollapsed = false }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  if (!hostRef.current && typeof document !== "undefined") {
    const host = document.createElement("div");
    host.setAttribute("data-wb-libbar", "1");
    hostRef.current = host;
  }
  const host = hostRef.current;

  const [pendingTopic] = useState(takePendingEmojiTopic);
  const [pendingEmojiCategory] = useState(takePendingEmojiCategory);
  const [category, setCategory] = useState(
    pendingTopic
      ? isHandbookCategorySlug(pendingTopic)
        ? "handbook"
        : "emoji"
      : pendingEmojiCategory
        ? "emoji"
        : DEFAULT_CATEGORY,
  );
  const [templateSlug, setTemplateSlug] = useState<string | null>(null);
  const [emojiTopic, setEmojiTopic] = useState<string | null>(pendingTopic);
  const [emojiAssetId, setEmojiAssetId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importToast, setImportToast] = useState<{ slug: string; label: string; count: number } | null>(null);
  const [revision, setRevision] = useState(0);
  const wasOpenRef = useRef(false);
  const lastItemsRef = useRef<readonly LibraryItem[] | null>(null);
  const unitMapRef = useRef(new Map<string, HTMLElement>());
  /** 供 DOM 观察器调用最新的过滤参数，避免每次输入都重建 observer */
  const applyRef = useRef<() => void>(() => {});
  applyRef.current = () => {
    if (!host?.parentElement) return;
    applyPanel(host, { category, templateSlug, query }, unitMapRef.current);
    harvestThumbs(host, unitMapRef.current);
  };
  const stateRef = useRef<FilterState>({ category, templateSlug, query });
  stateRef.current = { category, templateSlug, query };

  /**
   * 一级的模板卡默认是「点击插入」；这里把「点击卡片」改成进二级，
   * 插入整张模板的入口挪到二级顶部（和设计稿一致）。拖拽仍然走原生插入。
   * 只在「模板一级、未搜索」时拦截，且只拦卡片主体（删除/复选框不动）。
   */
  useEffect(() => {
    const intercept = (event: MouseEvent) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-testid="library"]')) return;
      const unit = target.closest<HTMLElement>(".library-unit");
      if (!unit || unit.dataset.wbKind !== "template") return;
      if (!target.closest(".library-unit__dragger")) return;
      const state = stateRef.current;
      if (state.query.trim() || state.category !== "eng" || state.templateSlug) return;
      event.preventDefault();
      event.stopPropagation();
      setCategory("eng");
      setQuery("");
      setTemplateSlug(unit.dataset.wbSlug ?? null);
    };
    document.addEventListener("click", intercept, true);
    return () => document.removeEventListener("click", intercept, true);
  }, []);

  /**
   * 侧栏底部「浏览素材库」是库自渲染的外链按钮，样式与位置保持原样。
   * 这里只接管点击，指向站内素材册；优先开独立窗口，让原窗口的画板保持不动。
   */
  useEffect(() => {
    const intercept = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>(".library-menu-browse-button");
      if (!link) return;
      event.preventDefault();
      event.stopPropagation();
      const from = `${window.location.pathname}${window.location.search}`;
      const href = `/library?from=${encodeURIComponent(from)}`;
      if (tryOpenLibraryWindow(href)) return;
      // 弹窗被拦截：回退到整页跳转，先记下侧栏开合，返回时还原
      rememberBoardUiBeforeLeaving(api, inspectorCollapsed);
      window.location.assign(href);
    };
    document.addEventListener("click", intercept, true);
    return () => document.removeEventListener("click", intercept, true);
  }, [api, inspectorCollapsed]);

  /**
   * 素材册可能开在另一个窗口：切回画板时重新拉取「已添加的目录项 / 公开包」，
   * 让添加/移除立即可见，不用刷新画板（画布状态与撤销栈都不丢）。
   */
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      void loadInstalledThemes(true);
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  // 用户新增/删除/恢复默认后重算（save 会广播）
  useEffect(() => subscribeLibrary(() => setRevision((value) => value + 1)), []);
  // 本地导入/下载登记新主题后，重算类别计数、搜索与主题列表
  useEffect(() => subscribeExtraThemes(() => setRevision((value) => value + 1)), []);
  // 账号/游客已添加的目录项：拉取一次，后续添加/移除由 store 通知重算
  useEffect(() => {
    void loadInstalledThemes();
    return subscribeInstalledThemes(() => setRevision((value) => value + 1));
  }, []);

  useEffect(() => {
    if (!importToast) return;
    const timer = window.setTimeout(() => setImportToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [importToast]);

  /**
   * 注入块里的键盘事件不要把「工具快捷键」带到画布。
   * 搜索框是原生 input，但库的 keydown 会监听更外层容器：E/F/空格会被当成
   * 橡皮/框架/平移并 preventDefault，表现为输入丢字。这里在 host 的 capture
   * 阶段截断传播（不 preventDefault，输入/Tab 仍正常）。
   */
  useEffect(() => {
    if (!host) return;
    const stop = (event: Event) => event.stopPropagation();
    host.addEventListener("keydown", stop, true);
    host.addEventListener("keyup", stop, true);
    host.addEventListener("keypress", stop, true);
    return () => {
      host.removeEventListener("keydown", stop, true);
      host.removeEventListener("keyup", stop, true);
      host.removeEventListener("keypress", stop, true);
    };
  }, [host]);

  /**
   * 补回 docked 侧栏丢掉的 Esc 入口。
   *
   * `SidebarInner` 对 docked 侧栏会主动跳过 `useOutsideClick` 与 Esc，开合由顶栏
   * 「素材库」、侧栏关闭键和这里负责。按产品口径，素材库除用户主动关闭外一直存在：
   * 点画布（元素、空白、框选、拖拽、双击编辑）都不再关闭，所以这里只留 Esc。
   *
   * Esc 的守卫：
   * - 有弹窗 / 右键菜单 / 下拉菜单时留给它们先处理；
   * - 正在输入/文本编辑时先退出编辑（Excalidraw 的文本编辑器是 textarea），
   *   不能把"取消编辑"变成"关掉素材库"。
   *
   * 监听必须挂在 **capture** 阶段：焦点在画布容器里时，库自己的 keydown 会
   * `stopPropagation`，冒泡到 document 的监听收不到事件（实测点画布后按 Esc
   * 一条 keydown 都到不了 document）。capture 在库的处理器之前触发，才能稳定接管。
   */
  useEffect(() => {
    if (!api) return;
    const blockingOverlay = () =>
      document.querySelector(
        ".Dialog, .excalidraw-modal-container, .context-menu, [role='dialog'], [role='menu']",
      );
    const closeLibrary = () => {
      if (blockingOverlay()) return;
      const open = api.getAppState().openSidebar;
      if (open?.name !== "default" || open.tab !== "library") return;
      api.updateScene({ appState: { openSidebar: null } });
    };
    // 文本编辑时 Esc 要先退出编辑，不能顺手关库。光看 activeElement 不够：
    // 库自身的 keydown 可能已经把 textarea 卸掉，此时 activeElement 已经落回 body，
    // 但事件 target 仍是那个 textarea。两边都查。
    const isEditing = (node: EventTarget | Element | null) => {
      const el = node as HTMLElement | null;
      if (!el || !el.tagName) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isEditing(event.target as Element | null)) return;
      if (isEditing(document.activeElement)) return;
      closeLibrary();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [api]);

  /**
   * 表情包拖拽插入：HTML5 拖拽只带自定义类型，避免被 Excalidraw 当成文本/图片文件。
   * 在 capture 阶段接管 drop，先于库自身的放置逻辑，落点按画布坐标插入单张。
   */
  useEffect(() => {
    const isEmojiDrag = (event: DragEvent) =>
      event.dataTransfer?.types.includes("application/x-sakura-emoji") ?? false;
    const onDragOver = (event: DragEvent) => {
      if (!isEmojiDrag(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    };
    const onDrop = (event: DragEvent) => {
      if (!isEmojiDrag(event)) return;
      const root = rootRef.current;
      if (!root || !(event.target instanceof Node) || !root.contains(event.target)) return;
      const id = event.dataTransfer?.getData("application/x-sakura-emoji") ?? "";
      const asset = assetOfId(id);
      if (!asset) return;
      event.preventDefault();
      event.stopPropagation();
      void insertEmojiAsset(api, rootRef, asset, { clientX: event.clientX, clientY: event.clientY });
    };
    document.addEventListener("dragover", onDragOver, true);
    document.addEventListener("drop", onDrop, true);
    return () => {
      document.removeEventListener("dragover", onDragOver, true);
      document.removeEventListener("drop", onDrop, true);
    };
  }, [api, rootRef]);

  // 只负责挂载与观察：把类别条插到 library 面板顶部，并在原生重渲染后重贴过滤
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !host) return;
    let panel: HTMLElement | null = null;
    let observer: MutationObserver | null = null;
    let frame = 0;

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        applyRef.current();
      });
    };

    const ensure = () => {
      const next = root.querySelector<HTMLElement>(
        '.sidebar.default-sidebar [data-testid="library"]',
      );
      /*
       * 侧栏可能先以浮动形态出现（初始 appState 未生效、或场景 restore 覆盖了偏好）。
       * 浮动面板不接管（注入条按 docked 宽度排版），但要立刻把它改成 docked，
       * 让接管在下一帧就发生；接管前的这层空窗由 library.css 的中性骨架兜住。
       */
      if (!next) {
        const floating = root.querySelector<HTMLElement>('.sidebar [data-testid="library"]');
        if (floating) ensureSidebarDocked(api);
      }
      if (next !== panel) {
        observer?.disconnect();
        observer = null;
        panel = next;
        if (panel) {
          observer = new MutationObserver(schedule);
          observer.observe(panel, { childList: true, subtree: true });
        }
        const open = Boolean(panel);
        if (open !== wasOpenRef.current) {
          wasOpenRef.current = open;
          // 收起后下次打开回到默认类别（插入不再触发关闭，见 ensureSidebarDocked）
          if (!open) {
            setCategory(DEFAULT_CATEGORY);
            setTemplateSlug(null);
            setEmojiTopic(null);
            setEmojiAssetId(null);
            setQuery("");
          }
        }
      }
      if (!panel) return;
      ensureSidebarDocked(api);
      if (!panel.contains(host)) {
        panel.insertBefore(host, panel.firstChild);
        /*
         * 插完立刻同步接管一次（不等下一次 rAF）：否则会留出一段「注入条已出现、
         * 但面板还没打上 .wb-libbar-on」的窗口，这段里原生分区标题与网格布局
         * 会和接管后完全不同，视觉上就是一次换版式。
         */
        applyRef.current();
      }

      // load() 在挂载后才完成时，这里把条目数据补进来（数组身份变化即刷新）
      const items = currentItems();
      if (items !== lastItemsRef.current) {
        lastItemsRef.current = items;
        setRevision((value) => value + 1);
      }
      schedule();
    };

    ensure();
    const timer = window.setInterval(ensure, 180);
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      host.remove();
      panel?.classList.remove("wb-libbar-on");
    };
  }, [rootRef, host, api]);

  // 类别 / 层级 / 搜索 / 条目数据变化时立即重贴，等不到下一个轮询
  useEffect(() => {
    if (!host?.parentElement) return;
    applyPanel(host, { category, templateSlug, query }, unitMapRef.current);
    harvestThumbs(host, unitMapRef.current);
  }, [host, category, templateSlug, query, revision]);

  const catalog = useMemo(() => {
    const items = currentItems();
    const published = items.filter((item) => item.status === "published");
    const personal = items.filter((item) => item.status !== "published");
    const templates = published.filter(
      (item) => catalogEntryOfItem(item.id)?.kind === "template",
    );
    const components = published.filter(
      (item) => catalogEntryOfItem(item.id)?.kind === "component",
    );
    const q = query.trim().toLowerCase();
    const hits = q
      ? [...published, ...personal]
          .filter((item) => haystackOf(item).includes(q))
          .map((item) => {
            const entry = catalogEntryOfItem(item.id);
            return {
              item,
              entry,
              kind: entry?.kind ?? ("personal" as const),
              name: entry?.name ?? "自建素材",
              owners: entry?.kind === "component" ? templateNamesOfComponent(entry.slug) : [],
            };
          })
      : [];
    // 行业分组：只保留当前实际有模板的类别（设计稿里尚未落地的类别不进分组）
    return { items, published, personal, templates, components, hits };
  }, [revision, query]);

  const emojiHits = useMemo(() => searchEmoji(query), [query, revision]);

  const activeTemplate = templateSlug
    ? catalog.templates.find((item) => catalogEntryOfItem(item.id)?.slug === templateSlug)
    : null;
  const activeEntry = activeTemplate ? catalogEntryOfItem(activeTemplate.id) : null;
  const activeName = activeEntry?.name ?? "";
  const activeCatLabel = activeEntry ? CAT_LABEL[activeEntry.cat] : "";
  const activeComponents = templateSlug
    ? catalog.components.filter((item) =>
        componentSlugsOfTemplate(templateSlug).includes(catalogEntryOfItem(item.id)?.slug ?? ""),
      )
    : [];

  if (!host) return null;

  const searching = query.trim().length > 0;
  const emojiHitCount = emojiHits.themes.length + emojiHits.totalAssets;
  const searchCount = catalog.hits.length + emojiHitCount;
  const allThemes = listThemes();
  const emojiCount = allThemes
    .filter((theme) => !isHandbookCategoryTheme(theme))
    .reduce((sum, theme) => sum + theme.count, 0);
  const handbookCount = allThemes
    .filter(isHandbookCategoryTheme)
    .reduce((sum, theme) => sum + theme.count, 0);
  const empty = searching
    ? searchCount === 0
    : category === "eng"
      ? Boolean(templateSlug) && activeComponents.length === 0
      : category === "emoji" || category === "handbook"
        ? false
        : catalog.personal.length === 0;

  const openEmojiTheme = (slug: string) => {
    setQuery("");
    setCategory(isHandbookCategorySlug(slug) ? "handbook" : "emoji");
    setEmojiTopic(slug);
    setEmojiAssetId(null);
  };

  const openEmojiAsset = (id: string) => {
    setEmojiAssetId(id);
  };

  const openEmojiDownloads = () => {
    rememberBoardUiBeforeLeaving(api, inspectorCollapsed);
    const from = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/library/downloads?from=${encodeURIComponent(from)}`);
  };


  const openLocalImport = () => {
    setImportOpen(true);
  };

  const insertItem = (itemId: string) => {
    const unit = unitMapRef.current.get(itemId);
    const trigger = unit?.querySelector<HTMLElement>(".library-unit__dragger") ?? unit;
    trigger?.click();
  };

  const openTemplate = (slug: string) => {
    setQuery("");
    setCategory("eng");
    setTemplateSlug(slug);
  };

  const backToLevelOne = () => {
    setQuery("");
    setCategory("eng");
    setTemplateSlug(null);
  };

  const bar = (
    <div className={`wb-libbar${(category === "emoji" || category === "handbook") && !searching ? " wb-libbar--emoji" : ""}`}>
      <div className="wb-libbar__cats" role="group" aria-label="素材类别">
        {searching ? (
          <span className="wb-libbar__cat is-on is-search">
            搜索「{query.trim()}」
            <span className="n">{searchCount}</span>
          </span>
        ) : null}
        {LIBRARY_CATEGORIES.map((item) => {
          const count =
            item.id === "eng"
              ? catalog.templates.length
              : item.id === "emoji"
                ? emojiCount
                : item.id === "handbook"
                  ? handbookCount
                  : catalog.personal.length;
          const on = !searching && category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`wb-libbar__cat${on ? " is-on" : ""}`}
              aria-pressed={on}
              onClick={() => {
                setQuery("");
                setCategory(item.id);
                setTemplateSlug(null);
                setEmojiTopic(null);
                setEmojiAssetId(null);
              }}
            >
              {item.label}
              <span className="n">{count}</span>
            </button>
          );
        })}
      </div>

      <label
        className="wb-libbar__search"
        // Chrome 对文本输入框的 :focus-visible 恒为真，鼠标点入也会命中键盘焦点样式。
        // 这里记一次"最近一次是用指针聚焦"，鼠标态不画焦点环，键盘 Tab 进来才画。
        onPointerDown={(event) => {
          event.currentTarget.dataset.pointerFocus = "1";
        }}
        onKeyDown={(event) => {
          if (event.key === "Tab") delete event.currentTarget.dataset.pointerFocus;
        }}
        onBlur={(event) => {
          delete event.currentTarget.dataset.pointerFocus;
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
        </svg>
        <input
          type="search"
          value={query}
          placeholder="搜索素材…"
          aria-label="搜索素材"
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button
            type="button"
            className="wb-libbar__clear"
            aria-label="清空搜索"
            title="清空搜索"
            onClick={() => setQuery("")}
          >
            ×
          </button>
        ) : null}
      </label>

      {searching && searchCount > 0 ? (
        <div className="wb-libbar__hits" role="list" aria-label="搜索结果">
          <div className="wb-libbar__hits-head">
            「{query.trim()}」· {searchCount} 条 · 全部类别
          </div>
          {emojiHits.themes.map((hit) => (
            <div className="wb-lib-hit" role="listitem" key={`emoji-theme-${hit.slug}`}>
              <EmojiThemeThumb theme={hit} />
              <span className="wb-lib-hit__body">
                <span className="wb-lib-hit__name">
                  {hit.label}
                  {hit.animated ? "（动图）" : ""}
                </span>
                <span className="wb-lib-hit__meta">
                  {isHandbookCategorySlug(hit.slug) ? "手账素材" : "表情包"} · 主题 · {hit.count} 张 ·{" "}
                  {formatMB(hit.bytes)}
                </span>
              </span>
              <button type="button" className="wb-lib-hit__act" onClick={() => openEmojiTheme(hit.slug)}>
                打开
              </button>
            </div>
          ))}
          {emojiHits.assets.slice(0, 40).map((hit) => (
            <div className="wb-lib-hit" role="listitem" key={hit.id}>
              <EmojiHitThumb asset={hit} />
              <span className="wb-lib-hit__body">
                <span className="wb-lib-hit__name">{hit.name}</span>
                <span className="wb-lib-hit__meta">
                  {isHandbookCategorySlug(hit.topic) ? "手账素材" : "表情包"} · {hit.topicLabel} · #
                  {hit.tags[0] ?? "表情"} · {hit.width}×{hit.height} · {hit.format.toUpperCase()}
                </span>
                {hit.source !== "builtin" && hit.sourcePath ? (
                  <span className="wb-lib-hit__path">{hit.sourcePath}</span>
                ) : null}
              </span>
              <button
                type="button"
                className="wb-lib-hit__act"
                onClick={() => {
                  if (onUploadEmojiImage && canPersistEmoji) {
                    void prepareEmojiUpload(hit, onUploadEmojiImage).then((ok) => {
                      if (!ok) void insertEmojiAsset(api, rootRef, hit);
                    });
                  } else {
                    void insertEmojiAsset(api, rootRef, hit);
                  }
                }}
              >
                插入
              </button>
            </div>
          ))}
          {emojiHits.totalAssets > 40 ? (
            <div className="wb-lib-hit__more">还有 {emojiHits.totalAssets - 40} 张，输入更具体的关键词缩小范围</div>
          ) : null}
          {catalog.hits.map((hit) => {
            const catLabel = hit.entry ? CAT_LABEL[hit.entry.cat] : "";
            const meta =
              hit.kind === "template"
                ? `整图模板 · ${catLabel} · 点开查看元件`
                : hit.kind === "component"
                  ? `元件 · ${catLabel} · 属于 ${hit.owners.join("、")}`
                  : "自建素材 · 点击插入";
            return (
              <div className="wb-lib-hit" role="listitem" key={hit.item.id}>
                <span className="wb-lib-hit__thumb" data-wb-thumb-for={hit.item.id} aria-hidden />
                <span className="wb-lib-hit__body">
                  <span className="wb-lib-hit__name">{hit.name}</span>
                  <span className="wb-lib-hit__meta">{meta}</span>
                </span>
                <button
                  type="button"
                  className="wb-lib-hit__act"
                  onClick={() => {
                    if (hit.kind === "template" && hit.entry) {
                      openTemplate(hit.entry.slug);
                    } else {
                      insertItem(hit.item.id);
                    }
                  }}
                >
                  {hit.kind === "template" ? "打开" : "插入"}
                </button>
              </div>
            );
          })}
        </div>
      ) : category === "emoji" || category === "handbook" ? (
        <EmojiBrowser
          api={api}
          rootRef={rootRef}
          canPersist={Boolean(canPersistEmoji && onUploadEmojiImage)}
          uploadEmoji={onUploadEmojiImage}
          category={category as "emoji" | "handbook"}
          topicSlug={emojiTopic}
          assetId={emojiAssetId}
          onOpenTheme={openEmojiTheme}
          onOpenAsset={openEmojiAsset}
          onBackToThemes={() => {
            setEmojiTopic(null);
            setEmojiAssetId(null);
          }}
          onBackToGrid={() => setEmojiAssetId(null)}
          onImport={openLocalImport}
          onDownloads={openEmojiDownloads}
        />
      ) : category === "eng" ? (
        templateSlug && activeTemplate ? (
          <>
            <div className="wb-libbar__crumb">
              <button
                type="button"
                className="wb-libbar__back"
                aria-label="返回模板列表"
                title="返回模板列表"
                onClick={backToLevelOne}
              >
                ‹
              </button>
              <button type="button" className="wb-libbar__crumb-path" onClick={backToLevelOne}>
                模板<span className="sep">/</span>
                {activeCatLabel}
                <span className="sep">/</span>
                <b>{activeName}</b>
              </button>
            </div>
            {/* 放大预览：直接复用一级模板卡里已渲染的 SVG（harvestThumbs 填进来），
                容器固定高度 + preserveAspectRatio 默认 meet，等比缩放、不拉伸、四周留白。 */}
            <div
              className="wb-libbar__preview"
              data-wb-thumb-for={activeTemplate.id}
              role="img"
              aria-label={`${activeName} 模板预览`}
            />
            <button
              type="button"
              className="wb-libbar__insert wb-libbar__insert--block"
              onClick={() => {
                if (activeTemplate) insertItem(activeTemplate.id);
              }}
            >
              插入此模板
            </button>
            <div className="wb-libbar__meta">
              <span>{activeComponents.length} 个元件 · 点击元件插入</span>
            </div>
          </>
        ) : (
          <div className="wb-libbar__meta">
            <span>共 {catalog.templates.length} 张模板 · 点一张查看元件</span>
            <button
              type="button"
              className="wb-libbar__restore"
              onClick={() => {
                if (api) restoreDefaultTemplates(api);
              }}
            >
              恢复默认模板
            </button>
          </div>
        )
      ) : (
        <div className="wb-libbar__meta">
          <span>{catalog.personal.length} 条自建素材</span>
          <button
            type="button"
            className="wb-libbar__restore"
            onClick={() => {
              if (api) restoreDefaultTemplates(api);
            }}
          >
            恢复默认工程模板
          </button>
        </div>
      )}

      {empty ? (
        <div className="wb-libbar__empty">
          {searching ? (
            <>
              <strong>没有找到「{query.trim()}」</strong>
              <p>换个关键词，或清空搜索回到刚才的类别。</p>
              <button type="button" className="wb-libbar__restore" onClick={() => setQuery("")}>
                清除搜索
              </button>
            </>
          ) : category === "eng" ? (
            <>
              <strong>这个模板还没有拆出元件</strong>
              <p>可以先插入整张模板，或返回一级换一张。</p>
              <div className="wb-libbar__empty-actions">
                <button
                  type="button"
                  className="wb-libbar__insert"
                  onClick={() => {
                    if (activeTemplate) insertItem(activeTemplate.id);
                  }}
                >
                  插入此模板
                </button>
                <button type="button" className="wb-libbar__restore" onClick={backToLevelOne}>
                  返回模板列表
                </button>
              </div>
            </>
          ) : (
            <>
              <strong>还没有自建素材</strong>
              <p>在画布上选中元素，点上方出现的「加入素材库」格子保存到这里。</p>
            </>
          )}
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      {createPortal(bar, host)}
      {importOpen ? (
        <EmojiImportWizard
          onClose={() => setImportOpen(false)}
          onDone={(themes) => {
            setImportOpen(false);
            if (!themes.length) return;
            setCategory("emoji");
            setEmojiTopic(null);
            setEmojiAssetId(null);
            setQuery("");
            setImportToast({
              slug: themes[0].slug,
              label: themes[0].label,
              count: themes.reduce((sum, theme) => sum + theme.count, 0),
            });
          }}
        />
      ) : null}
      {importToast ? (
        <div className="wb-lib-import-toast" role="status">
          <span>
            已导入「{importToast.label}」· {importToast.count} 张
          </span>
          <button
            type="button"
            onClick={() => {
              openEmojiTheme(importToast.slug);
              setImportToast(null);
            }}
          >
            查看主题
          </button>
        </div>
      ) : null}
    </>
  );
}
