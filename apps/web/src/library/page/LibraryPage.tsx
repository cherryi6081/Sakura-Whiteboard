/**
 * 素材库独立页面 `/library`（v4：个人主题册）。
 *
 * 只列「用户自己导入」的主题包：随应用内置的表情包 / 手账素材 / 工程模板
 * 仍在画板侧栏，不在这里重复出现；本页为空时给导入入口，不删任何本地数据。
 * 分类、搜索、排序只作用于导入包；没有包时整条筛选栏不渲染。
 *
 * 包详情保留包内素材浏览；主操作是「添加到素材库」，添加后进入画板侧栏。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
// 1470×1033 的原图首屏要 712KB；素材册里最大只显示到 170px，改用 512px WebP
import sakuraMark from "../../assets/sakura-mark-512.webp";
import { CAT_LABEL } from "../catalog";
import {
  FONT_CATEGORY_LABEL,
  FONTS,
  filterFonts,
  type FontItem,
} from "../fonts/catalog";
import {
  MAX_INSTALLED_FONTS,
  addInstalledFont,
  loadInstalledFonts,
  removeInstalledFont,
  useInstalledFonts,
} from "../fonts/installedFonts";
import { catalogThumbUrl, downloadEmojiAsset } from "../emoji/assets";
import { formatMB, listThemes, themeOfSlug } from "../emoji/themes";
import { loadCatalogThemes } from "../emoji/handbookCatalog";
import { CATALOG_INDEX } from "../emoji/handbookCatalog.index.generated";
import { registerCatalogSearch } from "../emoji/catalogSearchIndex";
import { subscribeExtraThemes } from "../emoji/registry";
import { useEmojiDetailThumb, useEmojiOriginal, useEmojiThumb } from "../emoji/useEmojiThumb";
import type { EmojiAsset, EmojiTheme } from "../emoji/types";
import { TEMPLATES } from "../templates";
import { COMPONENTS } from "../components";
import { templateSvgDataUrl } from "../templates/files";
import { deferAfterPaint } from "../../ui/deferAfterPaint";
import {
  buildIndexPacks,
  buildPacks,
  buildTemplatePacks,
  countPacks,
  filterPacks,
  isBoardReturnPath,
  isNewPack,
  templateItemId,
  templatePackExtras,
  withTemplatePackExtras,
  type LibraryPack,
  type PackItem,
  type PackScope,
  type PackSort,
  type TemplatePackExtras,
} from "./libraryPageModel";
import {
  addInstalledCatalogTheme,
  loadInstalledThemes,
  removeInstalledCatalogTheme,
  useInstalledCatalog,
} from "../installedCatalog";
import {
  loadMyPublishedPacks,
  loadPublishedPacks,
  myPublishedPackOfLocalSlug,
  publishLocalTheme,
  publishedThemeOfSlug,
  unpublishLibraryPack,
  usePublishedPacks,
} from "../publishedPacks";
import "./libraryPage.css";

// 索引随素材册 chunk 一起到；注册后完整目录里的包也能复用同一份搜索文本
registerCatalogSearch(CATALOG_INDEX);

type Props = { from: string | null; initialScope?: "font" };
type LoadState = "loading" | "ready" | "error";
type ViewMode = "catalog" | "favorites" | "mine";
/** 素材类型：主题包的三种分类 + 字体素材 */
type Scope = PackScope | "font";

/** 包内素材与「加载更多」的分页步长 */
const PAGE_SIZE = 45;
/** 首屏卡片数：45 × 4 张封面的一次性布局/解码是首屏第二梯队开销，先只出 24 张 */
const INITIAL_CARDS = 24;

const VIEWS: Array<{ id: ViewMode; label: string }> = [
  { id: "catalog", label: "素材册" },
  { id: "favorites", label: "我的收藏" },
  { id: "mine", label: "我的包" },
];

/**
 * 判断是否属于「我的包」：只看用户自己导入/下载的主题。
 *
 * 注意 `source === "download"` 不是充分条件——内置手账包（漫画眼特写、
 * 厨猫贴纸、复古女仆）也以 download 来源登记，但它们的原图随应用打包、
 * 包归属是 `bundle.<slug>`，必须排除；目录项（catalog）与 builtin 同样排除。
 */
function isLocalOwnedTheme(theme: EmojiTheme): boolean {
  if (theme.source !== "import" && theme.source !== "download") return false;
  if (theme.packId?.startsWith("bundle.")) return false;
  return true;
}

function userAddedThemes(themes: readonly EmojiTheme[]): EmojiTheme[] {
  return themes.filter(isLocalOwnedTheme);
}

const SCOPES: Array<{ id: Scope; label: string }> = [
  { id: "all", label: "全部类型" },
  { id: "emoji", label: "表情包" },
  { id: "sticker", label: "手账素材" },
  { id: "template", label: "工程模板" },
  { id: "font", label: "字体素材" },
];

/** 字体没有更新时间：目录顺序即默认顺序；另两种排序按样式数与体积 */
function sortFonts(fonts: readonly FontItem[], sort: PackSort): FontItem[] {
  const list = [...fonts];
  if (sort === "items") {
    return list.sort(
      (a, b) =>
        b.styles.length - a.styles.length ||
        a.bytes - b.bytes ||
        a.name.localeCompare(b.name, "zh-Hans-CN"),
    );
  }
  if (sort === "size") {
    return list.sort(
      (a, b) =>
        a.bytes - b.bytes ||
        b.styles.length - a.styles.length ||
        a.name.localeCompare(b.name, "zh-Hans-CN"),
    );
  }
  return list;
}

const SORT_LABEL: Record<PackSort, string> = {
  updated: "最近更新",
  items: "条目最多",
  size: "体积最小",
};

/** 缩略图底衬明暗：浅色 / 深色（只作用于单个包的预览格） */
type ThumbBacking = "light" | "dark";

const BACKING_KEY = "sakura:libpage-thumb-backing:v1";

function readBackingMap(): Record<string, ThumbBacking> {
  try {
    const raw = window.localStorage.getItem(BACKING_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, ThumbBacking>) : {};
  } catch {
    return {};
  }
}

function writeBackingMap(map: Record<string, ThumbBacking>) {
  try {
    window.localStorage.setItem(BACKING_KEY, JSON.stringify(map));
  } catch {
    /* 隐私模式等写入失败时只影响记忆，不影响当前会话 */
  }
}

/* ---------- 图标 ---------- */

function Icon({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const IconBack = () => <Icon><path d="M12 4 6 10l6 6" /></Icon>;
const IconSearch = () => <Icon><circle cx="9" cy="9" r="5.2" /><path d="m13 13 3.6 3.6" /></Icon>;
const IconChevron = () => <Icon><path d="m6 8 4 4 4-4" /></Icon>;
const IconClose = () => <Icon><path d="m5 5 10 10M15 5 5 15" /></Icon>;
const IconDownload = () => <Icon><path d="M10 3v9M6.5 8.5 10 12l3.5-3.5M4 15h12" /></Icon>;
const IconInsert = () => <Icon><path d="M10 12V3M6.5 6.5 10 3l3.5 3.5M4 15h12" /></Icon>;

/** 缩略图底衬：浅色（太阳）/ 深色（月亮） */
const IconSun = () => (
  <Icon size={14}>
    <circle cx="10" cy="10" r="3.4" />
    <path d="M10 2.4v1.8M10 15.8v1.8M2.4 10h1.8M15.8 10h1.8M4.6 4.6l1.3 1.3M14.1 14.1l1.3 1.3M15.4 4.6l-1.3 1.3M5.9 14.1l-1.3 1.3" />
  </Icon>
);
const IconMoon = () => (
  <Icon size={14}>
    <path d="M15.6 12.4A5.9 5.9 0 0 1 7.6 4.4a6 6 0 1 0 8 8Z" />
  </Icon>
);
const IconAlert = () => <Icon><path d="M10 3.2 17.4 16H2.6z" /><path d="M10 8v3.4M10 13.6v.4" /></Icon>;
const IconImage = () => <Icon><rect x="3" y="4" width="14" height="12" rx="2" /><path d="m4.5 14 4-4 3 3 2-2 2.5 2.5" /><circle cx="13" cy="7.6" r="1.1" /></Icon>;
const IconArrowRight = () => <Icon><path d="M4 10h11M11 6l4 4-4 4" /></Icon>;
const IconCheck = () => <Icon><path d="m4 10.5 4 4 8-9" /></Icon>;

/* ---------- 小件 ---------- */

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) return formatMB(bytes, 1);
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** 首屏绘制之后再开始封面归一化补全，避免和 FCP 抢主线程 */
function useAfterFirstPaint(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let observer: PerformanceObserver | null = null;
    let fallback: number | null = null;
    let started = false;
    const start = () => {
      if (started || cancelled) return;
      started = true;
      observer?.disconnect();
      observer = null;
      if (fallback !== null) {
        window.clearTimeout(fallback);
        fallback = null;
      }
      setReady(true);
    };
    try {
      if (performance.getEntriesByName("first-contentful-paint").length) {
        start();
      } else {
        observer = new PerformanceObserver((list) => {
          if (list.getEntries().some((entry) => entry.name === "first-contentful-paint")) start();
        });
        observer.observe({ type: "paint", buffered: true });
      }
    } catch {
      start();
    }
    if (!started) fallback = window.setTimeout(start, 2000);
    return () => {
      cancelled = true;
      observer?.disconnect();
      if (fallback !== null) window.clearTimeout(fallback);
    };
  }, []);
  return ready;
}

/** 导入 / 公开包没有构建期缩略图：沿用运行时生成（eager，因为封面在首屏） */
function RuntimeCoverAsset({ asset }: { asset: EmojiAsset }) {
  const { url, holderRef } = useEmojiThumb(asset, true);
  return (
    <span className="wb-libpage__cell">
      <span className="wb-libpage__cellinner" ref={holderRef}>
        {url ? <img src={url} alt="" draggable={false} /> : <span className="wb-libpage__ph" />}
      </span>
    </span>
  );
}

/** 目录包封面直接用构建期 128px WebP，懒加载；文件缺失时回退运行时缩略图。
 *  首屏之后、卡片可见时换成按内容包围盒归一化的缩略图（复用详情页的 fit: 缓存）。 */
function CatalogCoverAsset({ asset, src, normalize }: { asset: EmojiAsset; src: string; normalize: boolean }) {
  const [failed, setFailed] = useState(false);
  const detail = useEmojiDetailThumb(asset, normalize, true);
  if (failed) return <RuntimeCoverAsset asset={asset} />;
  const fitUrl = detail.thumb?.url;
  return (
    <span className="wb-libpage__cell">
      <span className="wb-libpage__cellinner" ref={detail.setHolder}>
        <img
          src={fitUrl ?? src}
          alt=""
          width={128}
          height={128}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={fitUrl ? undefined : () => setFailed(true)}
        />
      </span>
    </span>
  );
}

function CoverAsset({ asset, normalize }: { asset: EmojiAsset; normalize: boolean }) {
  const staticUrl = catalogThumbUrl(asset);
  if (staticUrl) return <CatalogCoverAsset asset={asset} src={staticUrl} normalize={normalize} />;
  return <RuntimeCoverAsset asset={asset} />;
}

function PackCover({ pack, normalizeCovers = false }: { pack: LibraryPack; normalizeCovers?: boolean }) {
  const assets = pack.coverAssets;
  // 模板封面是补全阶段生成的 data URL；还没补全时先占位，避免在 render 里现算 SVG。
  // 每个格子始终垫一层中性骨架：封面图由 key 绑定到「本格 + 本图」，换图时重建
  // <img> 而不是原地改 src——浏览器在原图解码完成前会一直显示旧图，
  // 这正是「先闪出别的包封面」的来源。
  const slots = pack.coverSlots;
  const ownItemIds = useMemo(() => new Set(pack.items.map(templateItemId)), [pack.items]);
  return (
    <>
      {Array.from({ length: 4 }, (_, index) => {
        if (pack.kind === "template") {
          // 只认「id 属于本包 items」的槽：不是本包的封面一律当作没有封面，
          // 不回退到 coverAssets/内置素材，也不按 index % length 复用同一张图。
          const slot = slots?.[index];
          const own = slot && ownItemIds.has(slot.id) ? slot : null;
          return (
            <span className="wb-libpage__cell" key={index}>
              <span className="wb-libpage__ph" />
              {own ? (
                <span className="wb-libpage__cellinner" key={own.id}>
                  <img
                    src={own.url}
                    alt=""
                    width={128}
                    height={128}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              ) : null}
            </span>
          );
        }
        if (!assets.length) {
          return <span className="wb-libpage__cell" key={index}><span className="wb-libpage__ph" /></span>;
        }
        const asset = assets[index % assets.length];
        return <CoverAsset key={`${index}-${asset.id}`} asset={asset} normalize={normalizeCovers} />;
      })}
    </>
  );
}

function PackCard({
  pack,
  onOpen,
  installed,
  onAdd,
  adding,
  onRemove,
  removing,
  onPublish,
  onUnpublish,
  publishing,
  compact = false,
  backing,
  onToggleBacking,
  normalizeCovers = false,
}: {
  pack: LibraryPack;
  onOpen: () => void;
  installed: boolean;
  onAdd?: () => void;
  adding?: boolean;
  onRemove?: () => void;
  removing?: boolean;
  onPublish?: () => void;
  onUnpublish?: () => void;
  publishing?: boolean;
  compact?: boolean;
  backing: ThumbBacking;
  onToggleBacking: () => void;
  normalizeCovers?: boolean;
}) {
  const published = pack.publishStatus === "published";
  return (
    <article className={`wb-libpage__pack${compact ? " is-compact" : ""}`} data-backing={backing}>
      <button
        type="button"
        className="wb-libpage__packopen"
        aria-label={`查看「${pack.name}」包详情`}
        onClick={onOpen}
      >
        <span className="wb-libpage__packcover">
          <span className="wb-libpage__packtags">
            {isNewPack(pack) ? <span className="wb-libpage__packnew">NEW</span> : null}
            <span className="wb-libpage__packbadge">{pack.kindLabel}</span>
            {pack.publishStatus ? (
              <span className={`wb-libpage__packstatus is-${pack.publishStatus}`}>
                {published ? "已公开" : pack.publishStatus === "unlisted" ? "已下线" : "待发布"}
              </span>
            ) : null}
          </span>
          {pack.animated ? <span className="wb-libpage__packgif">GIF</span> : null}
          <PackCover pack={pack} normalizeCovers={normalizeCovers} />
        </span>
        <span className="wb-libpage__packbody">
          <span className="wb-libpage__packname">{pack.name}</span>
          <span className="wb-libpage__packauthor">
            {pack.author}
            {pack.addCount != null ? ` · 被添加 ${pack.addCount} 次` : ""}
          </span>
          <span className="wb-libpage__packmeta">
            <span>{pack.count} 个条目</span>
            <span>{formatBytes(pack.bytes)}</span>
          </span>
        </span>
      </button>
      <button
        type="button"
        className="wb-libpage__packbacking"
        aria-pressed={backing === "dark"}
        aria-label="切换这个包的缩略图底衬明暗"
        title={
          backing === "dark"
            ? "缩略图底衬：深色（点击换浅色）"
            : "缩略图底衬：浅色（点击换深色）"
        }
        onClick={onToggleBacking}
      >
        {backing === "dark" ? <IconMoon /> : <IconSun />}
      </button>
      <div className="wb-libpage__packfoot">
        <span className="wb-libpage__packview">
          查看包 <IconArrowRight />
        </span>
        {onPublish || onUnpublish ? (
          published ? (
            <button
              type="button"
              className="wb-libpage__packremove"
              disabled={publishing}
              onClick={onUnpublish}
            >
              {publishing ? "处理中…" : "取消公开"}
            </button>
          ) : (
            <button
              type="button"
              className="wb-libpage__packadd"
              disabled={publishing}
              onClick={onPublish}
            >
              {publishing ? "公开中…" : "公开到素材册"}
            </button>
          )
        ) : onRemove ? (
          <button
            type="button"
            className="wb-libpage__packremove"
            disabled={removing}
            onClick={onRemove}
          >
            {removing ? "移出中…" : "移出收藏"}
          </button>
        ) : installed || pack.origin === "import" || pack.origin === "template" ? (
          <span className="wb-libpage__packstate">
            <IconCheck />
            已添加
          </span>
        ) : (
          <button type="button" className="wb-libpage__packadd" disabled={adding} onClick={onAdd}>
            {adding ? "添加中…" : "添加"}
          </button>
        )}
      </div>
    </article>
  );
}

function FontCard({
  font,
  installed,
  busy,
  atCap,
  onOpen,
  onAdd,
}: {
  font: FontItem;
  installed: boolean;
  busy: boolean;
  atCap: boolean;
  onOpen: () => void;
  onAdd: () => void;
}) {
  const blocked = !installed && atCap;
  return (
    <article className="wb-libpage__pack wb-libpage__pack--font">
      <button
        type="button"
        className="wb-libpage__packopen"
        aria-label={`查看「${font.name}」字体详情`}
        onClick={onOpen}
      >
        <span className="wb-libpage__packcover wb-libpage__fontcover">
          <span className="wb-libpage__packtags">
            <span className="wb-libpage__packbadge">字体</span>
          </span>
          {font.preview ? (
            // 只用构建期生成的预览图，避免 489 款字体全部下载字形文件
            <img
              className="wb-libpage__fontcoverimg"
              src={font.preview}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span
              className="wb-libpage__fontfallback"
              style={{ fontFamily: `"${font.family}", var(--font-display)` }}
            >
              {font.sample ?? "Aa 樱 0123"}
            </span>
          )}
        </span>
        <span className="wb-libpage__packbody">
          <span className="wb-libpage__packname">{font.name}</span>
          <span className="wb-libpage__packauthor">
            {FONT_CATEGORY_LABEL[font.category]}
            {font.styles.length ? ` · ${font.styles.join(" / ")}` : ""}
          </span>
          <span className="wb-libpage__packmeta">
            <span>{Math.max(1, font.styles.length)} 个样式</span>
            <span>{font.formats} · {formatBytes(font.bytes)}</span>
          </span>
        </span>
      </button>
      <div className="wb-libpage__packfoot">
        <span className="wb-libpage__packview">
          查看字体 <IconArrowRight />
        </span>
        {installed ? (
          <span className="wb-libpage__packstate">
            <IconCheck />
            已添加
          </span>
        ) : (
          <button
            type="button"
            className="wb-libpage__packadd"
            disabled={busy || blocked}
            title={blocked ? `最多同时添加 ${MAX_INSTALLED_FONTS} 款字体，请先移除一些` : undefined}
            onClick={onAdd}
          >
            {busy ? "添加中…" : blocked ? "已达上限" : "添加"}
          </button>
        )}
      </div>
    </article>
  );
}

function FontDrawer({
  font,
  installed,
  busy,
  atCap,
  onClose,
  onToggle,
}: {
  font: FontItem;
  installed: boolean;
  busy: boolean;
  atCap: boolean;
  onClose: () => void;
  onToggle: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const blocked = !installed && atCap;

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="wb-libpage__scrim" onClick={onClose}>
      <aside
        className="wb-libpage__drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${font.name} 字体详情`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="wb-libpage__handle" aria-hidden="true" />
        <div className="wb-libpage__drawerhead">
          <b>字体素材</b>
          <span className="crumb">{font.name}</span>
          <button ref={closeRef} type="button" className="x" aria-label="关闭字体详情" onClick={onClose}>
            <IconClose />
          </button>
        </div>

        <div className="wb-libpage__stage wb-libpage__stage--font">
          {font.preview ? (
            <img src={font.preview} alt={`${font.name} 字样预览`} />
          ) : (
            <span
              className="wb-libpage__fontfallback"
              style={{ fontFamily: `"${font.family}", var(--font-display)` }}
            >
              {font.sample ?? "Aa 樱 0123"}
            </span>
          )}
          <span className="wb-libpage__badge">{FONT_CATEGORY_LABEL[font.category]}</span>
        </div>

        <div className="wb-libpage__drawerbody">
          <h3>{font.name}</h3>
          <div className="wb-libpage__meta">
            {font.family} · {font.formats} · {formatBytes(font.bytes)}
          </div>
          <div className="wb-libpage__tags">
            <span>{FONT_CATEGORY_LABEL[font.category]}</span>
            {font.styles.map((style) => (
              <span key={style}>{style}</span>
            ))}
          </div>
          <div className="wb-libpage__rows">
            <div className="wb-libpage__row">
              <span>分类</span>
              <b>{FONT_CATEGORY_LABEL[font.category]}</b>
            </div>
            <div className="wb-libpage__row">
              <span>样式</span>
              <b>{font.styles.length ? font.styles.join(" / ") : "Regular"}</b>
            </div>
            <div className="wb-libpage__row">
              <span>格式 / 体积</span>
              <b>{font.formats} · {formatBytes(font.bytes)}</b>
            </div>
          </div>
        </div>

        <div className="wb-libpage__acts">
          {installed ? (
            <button
              type="button"
              className="wb-libpage__ghost"
              disabled={busy}
              onClick={onToggle}
            >
              {busy ? "移除中…" : "从账号移除"}
            </button>
          ) : (
            <button
              type="button"
              className="wb-libpage__primary"
              disabled={busy || blocked}
              title={blocked ? `最多同时添加 ${MAX_INSTALLED_FONTS} 款字体，请先移除一些` : undefined}
              onClick={onToggle}
            >
              {busy ? "添加中…" : blocked ? "已达上限" : "添加到账号"}
            </button>
          )}
        </div>
        <p className="wb-libpage__hint">
          添加后可在画板文本里直接选用；账号最多同时添加 <b>{MAX_INSTALLED_FONTS}</b> 款字体。
        </p>
      </aside>
    </div>
  );
}

function TemplateTile({ item }: { item: PackItem }) {
  return (
    <article className="wb-libpage__template" title={item.name}>
      <span className="wb-libpage__templatecover">
        <img src={templateSvgDataUrl(item)} alt={item.name} loading="lazy" />
      </span>
      <span className="wb-libpage__templatename">{item.name}</span>
      <span className="wb-libpage__templatemeta">
        {item.kind === "template" ? "整图" : "元件"} · {CAT_LABEL[item.cat]} · SVG
      </span>
    </article>
  );
}

function AssetTile({
  asset,
  active,
  onOpen,
  onDownload,
}: {
  asset: EmojiAsset;
  active: boolean;
  onOpen: () => void;
  onDownload: () => void;
}) {
  const { url, liveUrl, holderRef } = useEmojiThumb(asset);
  const detail = useEmojiDetailThumb(asset);
  // 缩略图与内容取景共用同一个可见性观察点
  const setThumbRef = useCallback(
    (node: HTMLSpanElement | null) => {
      holderRef.current = node;
      detail.setHolder(node);
    },
    [holderRef, detail.setHolder],
  );
  // 动图播放原图时沿用同一套取景；静态图直接用归一化后的缩略图。
  const live = asset.animated ? liveUrl : null;
  const src = live ?? detail.thumb?.url ?? url;
  const frame = live && detail.thumb?.frame ? detail.thumb.frame : null;
  return (
    <div className={`wb-libpage__tile${active ? " is-on" : ""}`}>
      <button
        type="button"
        className="wb-libpage__tilemain"
        title={`${asset.name} · ${asset.width}×${asset.height} · ${asset.format.toUpperCase()}`}
        aria-label={`预览 ${asset.name}`}
        onClick={onOpen}
      >
        <span className="wb-libpage__thumb" ref={setThumbRef}>
          {src ? (
            <img
              src={src}
              alt=""
              draggable={false}
              className={frame ? "wb-libpage__thumbnorm" : undefined}
              style={
                frame
                  ? {
                      left: `${frame.left}%`,
                      top: `${frame.top}%`,
                      width: `${frame.width}%`,
                      height: `${frame.height}%`,
                    }
                  : undefined
              }
            />
          ) : (
            <span className="wb-libpage__tilesk" />
          )}
        </span>
        {asset.animated ? <span className="wb-libpage__gif">GIF</span> : null}
        <span className="wb-libpage__tilelabel">{asset.shortName}</span>
      </button>
      <button
        type="button"
        className="wb-libpage__tiledl"
        aria-label={`下载 ${asset.name}`}
        title={`下载 ${asset.name}`}
        onClick={(event) => {
          event.stopPropagation();
          onDownload();
        }}
      >
        <IconDownload />
      </button>
    </div>
  );
}

function RelatedThumb({
  asset,
  onSelect,
}: {
  asset: EmojiAsset;
  onSelect: () => void;
}) {
  const { url, holderRef } = useEmojiThumb(asset, true);
  return (
    <button
      type="button"
      className="wb-libpage__relcell"
      title={asset.name}
      aria-label={asset.name}
      onClick={onSelect}
    >
      <span ref={holderRef}>{url ? <img src={url} alt="" draggable={false} /> : null}</span>
    </button>
  );
}

function PreviewDrawer({
  asset,
  pack,
  canInsert,
  onClose,
  onSelect,
  onDownload,
  onInsert,
}: {
  asset: EmojiAsset;
  pack: LibraryPack;
  canInsert: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onDownload: () => void;
  onInsert: () => void;
}) {
  const url = useEmojiOriginal(asset);
  const related = pack.assets.filter((item) => item.id !== asset.id).slice(0, 4);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div className="wb-libpage__scrim" onClick={onClose}>
      <aside
        className="wb-libpage__drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${asset.name} 预览`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="wb-libpage__handle" aria-hidden="true" />
        <div className="wb-libpage__drawerhead">
          <b>包内素材</b>
          <span className="crumb">
            {pack.name} / {String(asset.seq).padStart(3, "0")}
          </span>
          <button ref={closeRef} type="button" className="x" aria-label="关闭预览" onClick={onClose}>
            <IconClose />
          </button>
        </div>

        <div className="wb-libpage__stage">
          {url ? <img src={url} alt={asset.name} /> : <span className="wb-libpage__stagesk" aria-hidden="true" />}
          {asset.animated ? (
            <span className="wb-libpage__badge">
              GIF{asset.frames > 1 ? ` · ${asset.frames} 帧` : ""}
            </span>
          ) : null}
        </div>

        <div className="wb-libpage__drawerbody">
          <h3>{asset.name}</h3>
          <div className="wb-libpage__meta">
            {pack.name} · {asset.width}×{asset.height} · {asset.format.toUpperCase()}
            {asset.animated && asset.durationMs ? ` · ${(asset.durationMs / 1000).toFixed(2)}s` : ""} ·{" "}
            {(asset.bytes / 1024).toFixed(1)} KB
          </div>
          <div className="wb-libpage__tags">
            {pack.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="wb-libpage__rows">
            <div className="wb-libpage__row">
              <span>所属包</span>
              <b>{pack.name}</b>
            </div>
            <div className="wb-libpage__row">
              <span>序号</span>
              <b>
                {asset.seq} / {pack.count}
              </b>
            </div>
          </div>
          {related.length ? (
            <div className="wb-libpage__rel">
              <h4>包内其他素材</h4>
              <div className="wb-libpage__relgrid">
                {related.map((item) => (
                  <RelatedThumb key={item.id} asset={item} onSelect={() => onSelect(item.id)} />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="wb-libpage__acts">
          <button type="button" className="wb-libpage__primary" onClick={onDownload}>
            <IconDownload />
            下载原图
          </button>
          <button
            type="button"
            className="wb-libpage__ghost"
            disabled={!canInsert}
            title={canInsert ? "插入到画板并返回" : "请从画板的素材侧栏进入素材库"}
            onClick={onInsert}
          >
            <IconInsert />
            {canInsert ? "插入单张" : "请从画板进入"}
          </button>
        </div>
        <p className="wb-libpage__hint">
          <b>整包添加</b>在包详情首屏；这里是单张原图。插入会回到画板并放在视口中心。
        </p>
      </aside>
    </div>
  );
}

function PackSkeleton() {
  return (
    <div className="wb-libpage__packs" aria-busy="true" aria-label="正在加载主题包">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="wb-libpage__skpack" key={index}>
          <span className="wb-libpage__sk wb-libpage__skcover" />
          <span className="wb-libpage__sk wb-libpage__skline" />
          <span className="wb-libpage__sk wb-libpage__skline w70" />
          <span className="wb-libpage__sk wb-libpage__skline w40" />
        </div>
      ))}
    </div>
  );
}

function StateBlock({
  icon,
  title,
  children,
  tone = "plain",
  actions,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  tone?: "plain" | "danger";
  actions?: ReactNode;
}) {
  return (
    <div className="wb-libpage__empty">
      <span className={`wb-libpage__emptyicon${tone === "danger" ? " is-danger" : ""}`}>{icon}</span>
      <strong>{title}</strong>
      <p>{children}</p>
      {actions ? <div className="wb-libpage__emptyacts">{actions}</div> : null}
    </div>
  );
}

/* ---------- 页面 ---------- */

export function LibraryPage({ from, initialScope }: Props) {
  const [status, setStatus] = useState<LoadState>("loading");
  /** 首屏只用轻量索引；完整素材清单在打开包详情时再加载 */
  const catalogIndex = CATALOG_INDEX;
  const [catalogFull, setCatalogFull] = useState<EmojiTheme[] | null>(null);
  const [importedThemes, setImportedThemes] = useState<EmojiTheme[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loadError, setLoadError] = useState("未知错误");
  const [reloadKey, setReloadKey] = useState(0);
  /** 封面归一化补全开关：首屏绘制完后才打开，静态封面继续负责 FCP */
  const coverFillReady = useAfterFirstPaint();

  const [view, setView] = useState<ViewMode>("catalog");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>(initialScope ?? "all");
  const [sort, setSort] = useState<PackSort>("updated");
  const [sortOpen, setSortOpen] = useState(false);
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [activeFontId, setActiveFontId] = useState<string | null>(null);
  const [visibleAssets, setVisibleAssets] = useState(PAGE_SIZE);
  const [visibleCards, setVisibleCards] = useState(INITIAL_CARDS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [removeBusy, setRemoveBusy] = useState<string | null>(null);
  const [publishBusy, setPublishBusy] = useState<string | null>(null);
  const [fontBusy, setFontBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** 每个包的缩略图底衬偏好（light 浅色棋盘 / dark 深色棋盘），localStorage 记住；
      首帧先按浅色渲染，空闲时再读回用户偏好，避免冷启动阻塞绘制 */
  const [backingMap, setBackingMap] = useState<Record<string, ThumbBacking>>({});
  const backingOf = (id: string): ThumbBacking => backingMap[id] ?? "light";
  const toggleBacking = useCallback((id: string) => {
    setBackingMap((prev) => {
      const next = { ...prev };
      if (next[id] === "dark") delete next[id];
      else next[id] = "dark";
      writeBackingMap(next);
      return next;
    });
  }, []);
  const installed = useInstalledCatalog();
  const installedSlugs = useMemo(() => new Set(installed.slugs), [installed.slugs]);
  const publishedState = usePublishedPacks();
  const installedFonts = useInstalledFonts();
  const installedFontSlugs = useMemo(
    () => new Set(installedFonts.slugs),
    [installedFonts.slugs],
  );
  const fontAtCap = installedFonts.slugs.length >= MAX_INSTALLED_FONTS;

  const sortRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const canInsert = isBoardReturnPath(from);

  // 素材册可能开在独立窗口：窗口标题要和画板区分开，切回画板窗口时标题保持原样
  useEffect(() => {
    const prev = document.title;
    document.title = "樱色素材册 · Sakura";
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    const cancel = deferAfterPaint(() => {
      try {
        // 索引直接随页面 chunk 加载；这里只把用户自己导入/下载的包拆出来。
        // 已添加的目录项也会出现在 listThemes() 里，按真实来源拆开后再建包。
        const imported = userAddedThemes(listThemes());
        if (!alive) return;
        setImportedThemes(imported);
        setStatus("ready");
      } catch (err) {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : "未知错误");
        setStatus("error");
      }
    });
    return () => {
      alive = false;
      cancel();
    };
  }, [reloadKey]);

  // 底衬偏好是纯装饰：首帧先按浅色，空闲时再读回本机记忆
  useEffect(() => deferAfterPaint(() => setBackingMap(readBackingMap())), []);

  useEffect(() => subscribeExtraThemes(() => setReloadKey((value) => value + 1)), []);
  // 账号/游客已添加的目录项、公开包与字体：进页拉一次，登录态切换后刷新页面即可对齐
  useEffect(() => {
    void loadInstalledThemes();
    void loadMyPublishedPacks();
    void loadInstalledFonts();
  }, []);

  const catalogPacks = useMemo(() => {
    if (catalogFull) return buildPacks(catalogFull, []);
    if (catalogIndex) return buildIndexPacks(catalogIndex, []);
    return [];
  }, [catalogFull, catalogIndex]);

  /** 模板包摘要先建好（不含 SVG / 字节），封面与体积在首帧后分批补全 */
  const templatePacks = useMemo(() => buildTemplatePacks(TEMPLATES, COMPONENTS), []);
  const [templateExtras, setTemplateExtras] = useState<Record<string, TemplatePackExtras>>({});

  const templatePackViews = useMemo(
    () =>
      templatePacks.map((pack) => {
        const extras = templateExtras[pack.id];
        return extras ? withTemplatePackExtras(pack, extras) : pack;
      }),
    [templatePacks, templateExtras],
  );

  // 26 个模板包、146 条模板的 SVG 预览与体积是首屏最贵的一次性开销；
  // 等 FCP 记录后，每次空闲只补一个包，补全本身不会形成长任务，也不会在点击时现算。
  useEffect(() => {
    if (!templatePacks.length) return;
    let cancelled = false;
    const pending = [...templatePacks];
    let idleId: number | null = null;
    let timer: number | null = null;
    let observer: PerformanceObserver | null = null;
    let started = false;
    let fallback: number | null = null;

    const schedule = (task: () => void) => {
      if (cancelled) return;
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(task, { timeout: 1500 });
        return;
      }
      timer = window.setTimeout(task, 16);
    };

    const pump = () => {
      if (cancelled) return;
      // 单包渲染只有几毫秒（本机噪声下也不超过几十毫秒），不会形成新的长任务。
      // 补完一个包就并入它自己的 id：每个卡片只会在自己的封面就绪后替换骨架，
      // 不会把二十多个包的封面攒成一次大提交、更不会串到别的包。
      const pack = pending.shift();
      if (pack) {
        const extras = templatePackExtras(pack);
        setTemplateExtras((prev) => (prev[pack.id] ? prev : { ...prev, [pack.id]: extras }));
      }
      if (pending.length) schedule(pump);
    };

    // 不能只等「任意一次绘制」：首帧前的空闲窗口也可能回调，会把补全带回首屏关键路径
    const start = () => {
      if (started || cancelled) return;
      started = true;
      observer?.disconnect();
      observer = null;
      if (fallback !== null) {
        window.clearTimeout(fallback);
        fallback = null;
      }
      schedule(pump);
    };

    try {
      if (performance.getEntriesByName("first-contentful-paint").length) {
        start();
      } else {
        observer = new PerformanceObserver((list) => {
          if (list.getEntries().some((entry) => entry.name === "first-contentful-paint")) start();
        });
        observer.observe({ type: "paint", buffered: true });
      }
    } catch {
      start();
    }
    if (!started) fallback = window.setTimeout(start, 2000);

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (fallback !== null) window.clearTimeout(fallback);
      if (idleId !== null) window.cancelIdleCallback(idleId);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [templatePacks]);

  const allCatalogPacks = useMemo(
    () => [...catalogPacks, ...templatePackViews],
    [catalogPacks, templatePackViews],
  );
  const importedPacks = useMemo(() => buildPacks(importedThemes, []), [importedThemes]);

  /** 服务端公开包 → 页面包；图片地址与作者、添加次数都以服务端返回为准 */
  const publishedPacks = useMemo<LibraryPack[]>(() => {
    const list: LibraryPack[] = [];
    for (const pack of publishedState.packs) {
      const theme = publishedThemeOfSlug(pack.slug);
      if (!theme) continue;
      const built = buildPacks([theme], [])[0];
      if (!built) continue;
      list.push({
        ...built,
        origin: "published",
        remoteId: pack.id,
        localSlug: pack.localSlug,
        addCount: pack.addCount,
        publishStatus: pack.status,
        author: pack.author,
        name: pack.title,
      });
    }
    return list;
  }, [publishedState.packs]);

  /** 素材册只列仍在架的公开包；已下线但被添加过的包只留在「我的收藏」 */
  const publicPublishedPacks = useMemo(
    () => publishedPacks.filter((pack) => pack.publishStatus === "published"),
    [publishedPacks],
  );

  const myPublishedBySlug = useMemo(
    () => new Map(publishedState.mine.map((pack) => [pack.localSlug, pack])),
    [publishedState.mine],
  );

  /** 我的包：本地导入/下载的主题，并挂上服务端公开状态 */
  const myPacks = useMemo<LibraryPack[]>(
    () =>
      importedPacks.map((pack) => {
        const mine = pack.slug ? myPublishedBySlug.get(pack.slug) : undefined;
        if (!mine) return { ...pack, publishStatus: "draft" as const };
        return {
          ...pack,
          remoteId: mine.id,
          publishStatus: mine.status,
          addCount: mine.addCount,
        };
      }),
    [importedPacks, myPublishedBySlug],
  );

  const favoritePacks = useMemo(
    () =>
      [...allCatalogPacks, ...publishedPacks].filter(
        (pack) => pack.slug && installedSlugs.has(pack.slug),
      ),
    [allCatalogPacks, publishedPacks, installedSlugs],
  );

  const allPacks = useMemo(
    () => [...allCatalogPacks, ...publishedPacks, ...myPacks],
    [allCatalogPacks, publishedPacks, myPacks],
  );

  const viewPacks = useMemo(() => {
    if (view === "favorites") return favoritePacks;
    if (view === "mine") return myPacks;
    return [...allCatalogPacks, ...publicPublishedPacks];
  }, [view, allCatalogPacks, publicPublishedPacks, favoritePacks, myPacks]);

  const activePack = useMemo(
    () => allPacks.find((pack) => pack.id === activePackId) ?? null,
    [allPacks, activePackId],
  );
  const activeInstalled = activePack?.slug ? installedSlugs.has(activePack.slug) : Boolean(activePack);
  const activeBusy = Boolean(activePack?.slug && busySlug === activePack.slug);
  const activePublishing = Boolean(activePack?.remoteId && publishBusy === activePack.remoteId) ||
    Boolean(activePack?.slug && publishBusy === activePack.slug);

  const visiblePacks = useMemo(() => {
    if (scope === "font") return [];
    const list = filterPacks(viewPacks, scope, query, sort);
    if (view !== "catalog") return list;
    // 新上架的包固定置顶，让用户在素材册首页先看到；同一组内保留当前排序
    return [...list].sort((a, b) => Number(isNewPack(b)) - Number(isNewPack(a)));
  }, [viewPacks, scope, query, sort, view]);

  /** 只有素材册的「全部类型 / 字体素材」展示字体；收藏与我包仍是主题包 */
  const visibleFonts = useMemo(() => {
    if (view !== "catalog" || (scope !== "all" && scope !== "font")) return [];
    return sortFonts(filterFonts(FONTS, "all", query), sort);
  }, [view, scope, query, sort]);

  const cards = useMemo<
    Array<{ kind: "pack"; pack: LibraryPack } | { kind: "font"; font: FontItem }>
  >(
    () => [
      ...visiblePacks.map((pack) => ({ kind: "pack" as const, pack })),
      ...visibleFonts.map((font) => ({ kind: "font" as const, font })),
    ],
    [visiblePacks, visibleFonts],
  );
  const shownCards = useMemo(() => cards.slice(0, visibleCards), [cards, visibleCards]);

  const activeFont = useMemo(
    () => (activeFontId ? FONTS.find((font) => font.id === activeFontId) ?? null : null),
    [activeFontId],
  );

  const selected = useMemo(() => {
    if (!selectedId || !activePack) return null;
    return activePack.assets.find((asset) => asset.id === selectedId) ?? null;
  }, [selectedId, activePack]);

  const related = useMemo(() => {
    if (!activePack) return [];
    return allPacks
      .filter((pack) => pack.kind === activePack.kind && pack.id !== activePack.id)
      .slice(0, 4);
  }, [allPacks, activePack]);

  const totalEntries = useMemo(
    () => viewPacks.reduce((sum, pack) => sum + pack.count, 0),
    [viewPacks],
  );
  const totalBytes = useMemo(
    () => viewPacks.reduce((sum, pack) => sum + pack.bytes, 0),
    [viewPacks],
  );
  /** 页头统计只到一位小数；空册时显示 0，不保留旧的内置包数字 */
  const totalSizeMB = useMemo(() => (totalBytes / 1024 / 1024).toFixed(1), [totalBytes]);

  const viewCounts: Record<ViewMode, number> = {
    catalog: allCatalogPacks.length + publicPublishedPacks.length,
    favorites: favoritePacks.length,
    mine: myPacks.length,
  };

  /** 分类条计数：素材册的「全部类型」把字体也算进去 */
  const scopeCount = (id: Scope): number => {
    if (id === "font") return view === "catalog" ? FONTS.length : 0;
    const packs = countPacks(viewPacks, id);
    return id === "all" && view === "catalog" ? packs + FONTS.length : packs;
  };

  useEffect(() => {
    setVisibleAssets(PAGE_SIZE);
    setVisibleCards(INITIAL_CARDS);
  }, [activePackId, query, scope, sort, view]);

  useEffect(() => {
    if (activePackId && status === "ready" && !activePack) setActivePackId(null);
  }, [activePackId, status, activePack]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // 「/」聚焦搜索
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // 排序菜单：点外面 / Esc 关闭
  useEffect(() => {
    if (!sortOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sortOpen]);

  const enterBoard = useCallback(() => {
    // 从画板以独立窗口打开时，原画板仍在：返回直接把焦点还给原窗口并关掉本窗口，
    // 不再在素材册窗口里重新加载一块板（避免开出重复画板）。
    // 只认 opener 确实是画板的情况，避免误关用户自己打开的其他标签页。
    try {
      const opener = window.opener as Window | null;
      if (opener && !opener.closed && /^\/board\//.test(opener.location.pathname)) {
        opener.focus();
        window.close();
        return;
      }
    } catch {
      // 跨源 opener / 浏览器不允许关闭：退回普通跳转
    }
    window.location.assign(from || "/boards");
  }, [from]);

  /** 打开包详情时才把完整素材清单拉下来；首屏只靠索引渲染卡片 */
  const loadCatalogDetail = useCallback(async () => {
    if (catalogFull) return;
    setDetailLoading(true);
    try {
      setCatalogFull(await loadCatalogThemes());
    } catch (err) {
      console.warn("[library] 目录加载失败", err);
      setNotice("包内素材加载失败，请重试");
    } finally {
      setDetailLoading(false);
    }
  }, [catalogFull]);

  const openPack = useCallback(
    (pack: LibraryPack) => {
      setActivePackId(pack.id);
      setActiveFontId(null);
      setSelectedId(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (pack.origin === "catalog" && !pack.assets.length) void loadCatalogDetail();
      // 空闲补全还没轮到这个包时，打开详情只补这一个包（约几毫秒），
      // 详情里的封面与体积不必在 render / 插入路径上现算
      if (pack.kind === "template" && !pack.coverSlots) {
        setTemplateExtras((prev) =>
          prev[pack.id] ? prev : { ...prev, [pack.id]: templatePackExtras(pack) },
        );
      }
    },
    [loadCatalogDetail],
  );

  const closePack = useCallback(() => {
    setActivePackId(null);
    setSelectedId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const addPack = useCallback(
    async (pack: LibraryPack) => {
      const slug = pack.slug;
      if (!slug || (pack.origin !== "catalog" && pack.origin !== "published") || installedSlugs.has(slug)) {
        return;
      }
      setBusySlug(slug);
      try {
        await addInstalledCatalogTheme(slug);
        await loadPublishedPacks(true);
        setNotice(`已添加「${pack.name}」到${pack.kindLabel}，可在画板侧栏取用`);
      } catch (err) {
        console.warn("[library] 添加失败", err);
        setNotice(err instanceof Error ? `添加失败：${err.message}` : "添加失败，请重试");
      } finally {
        setBusySlug(null);
      }
    },
    [installedSlugs],
  );

  const removePack = useCallback(async (pack: LibraryPack) => {
    const slug = pack.slug;
    if (!slug) return;
    setRemoveBusy(slug);
    try {
      await removeInstalledCatalogTheme(slug);
      await loadPublishedPacks(true);
      setNotice(`已把「${pack.name}」移出收藏`);
    } catch (err) {
      console.warn("[library] 移出收藏失败", err);
      setNotice(err instanceof Error ? `移出失败：${err.message}` : "移出失败，请重试");
    } finally {
      setRemoveBusy(null);
    }
  }, []);

  const toggleFont = useCallback(
    async (font: FontItem) => {
      if (fontBusy) return;
      setFontBusy(font.id);
      try {
        if (installedFontSlugs.has(font.id)) {
          await removeInstalledFont(font.id);
          setNotice(`已从账号移除「${font.name}」`);
        } else {
          await addInstalledFont(font.id);
          setNotice(`已添加「${font.name}」到账号，画板文本里可直接选用`);
        }
      } catch (err) {
        console.warn("[library] 字体收藏操作失败", err);
        setNotice(err instanceof Error ? err.message : "操作失败，请稍后再试");
      } finally {
        setFontBusy(null);
      }
    },
    [fontBusy, installedFontSlugs],
  );

  const publishPack = useCallback(async (pack: LibraryPack) => {
    const slug = pack.slug;
    if (!slug) return;
    const theme = themeOfSlug(slug);
    if (!theme) {
      setNotice("找不到这个本地包，请重新导入后再公开");
      return;
    }
    setPublishBusy(pack.remoteId ?? slug);
    try {
      await publishLocalTheme(theme);
      await Promise.allSettled([loadPublishedPacks(true), loadMyPublishedPacks(true)]);
      setNotice(`已公开「${pack.name}」，其他用户可在素材册添加`);
    } catch (err) {
      console.warn("[library] 公开素材包失败", err);
      setNotice(err instanceof Error ? `公开失败：${err.message}` : "公开失败，请重试");
    } finally {
      setPublishBusy(null);
    }
  }, []);

  const unpublishPack = useCallback(async (pack: LibraryPack) => {
    if (!pack.remoteId) return;
    setPublishBusy(pack.remoteId);
    try {
      await unpublishLibraryPack(pack.remoteId);
      await Promise.allSettled([loadPublishedPacks(true), loadMyPublishedPacks(true)]);
      setNotice(`已取消公开「${pack.name}」`);
    } catch (err) {
      console.warn("[library] 取消公开失败", err);
      setNotice(err instanceof Error ? `取消公开失败：${err.message}` : "取消公开失败，请重试");
    } finally {
      setPublishBusy(null);
    }
  }, []);

  const downloadAsset = useCallback(async (asset: EmojiAsset) => {
    try {
      await downloadEmojiAsset(asset);
      setNotice(`已下载「${asset.name}」原图`);
    } catch (err) {
      console.warn("[library] 单张下载失败", err);
      setNotice("下载失败，请重试");
    }
  }, []);

  const insertAsset = useCallback(
    (asset: EmojiAsset) => {
      if (!canInsert || !from) {
        setNotice("请从画板的素材侧栏进入素材库，才能把素材插入画板");
        return;
      }
      try {
        sessionStorage.setItem("sakura:library.insert", asset.id);
      } catch {
        setNotice("浏览器禁用了会话存储，无法带回插入指令");
        return;
      }
      window.location.assign(from);
    },
    [canInsert, from],
  );

  const insertPack = useCallback(
    (pack: LibraryPack) => {
      if (!canInsert || !from) {
        setNotice("请从画板的素材侧栏进入素材库，才能把整包插入画板");
        return;
      }
      try {
        sessionStorage.setItem("sakura:library.insert.pack", pack.id);
      } catch {
        setNotice("浏览器禁用了会话存储，无法带回插入指令");
        return;
      }
      window.location.assign(from);
    },
    [canInsert, from],
  );

  // 抽屉键盘：Esc 关闭、←/→ 换包内素材、Enter 下载原图
  useEffect(() => {
    if (!selected || !activePack) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedId(null);
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        void downloadAsset(selected);
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const list = activePack.assets;
      if (!list.length) return;
      event.preventDefault();
      const index = list.findIndex((item) => item.id === selected.id);
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = list[(index + step + list.length) % list.length];
      if (next) setSelectedId(next.id);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selected, activePack, downloadAsset]);

  // 包详情里 Esc 返回包列表（抽屉打开时由抽屉先处理）
  useEffect(() => {
    if (!activePack || selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePack();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activePack, selected, closePack]);

  const clearSearch = () => {
    setQuery("");
    searchRef.current?.focus();
  };

  const pageHead = (
    <div className="wb-libpage__head">
      {/* 装饰：右上角樱花水印，纯背景层，pointer-events 关闭（窄屏隐藏） */}
      <img className="wb-libpage__blossom" src={sakuraMark} alt="" aria-hidden="true" draggable={false} />
      <div>
        <h1>樱色素材册</h1>
        <p>把喜欢的主题与字体收进这一册：本地导入的包可以公开，字体添加到账号后可在画板文本里选用。</p>
      </div>
      <div className="wb-libpage__headstats">
        <span><b>{viewPacks.length}</b>主题包</span>
        <span><b>{totalEntries}</b>素材条目</span>
        <span><b>{FONTS.length}</b>款字体</span>
        <span><b>{totalBytes ? totalSizeMB : "0"}</b>MB</span>
      </div>
    </div>
  );

  const viewBar = (
    <div className="wb-libpage__views" role="tablist" aria-label="素材册视图">
      {VIEWS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={view === item.id}
          className={`wb-libpage__view${view === item.id ? " is-on" : ""}`}
          onClick={() => {
            setView(item.id);
            // 「我的收藏 / 我的包」不展示字体，离开素材册时把字体分类收回全部
            if (item.id !== "catalog" && scope === "font") setScope("all");
            setActivePackId(null);
            setActiveFontId(null);
            setSelectedId(null);
          }}
        >
          {item.label}
          <span className="n">{viewCounts[item.id]}</span>
        </button>
      ))}
    </div>
  );

  const filterBar = (
    <div className="wb-libpage__filterbar">
      <div className="wb-libpage__cats" role="tablist" aria-label="素材类型">
        {SCOPES.filter((item) => item.id !== "font" || view === "catalog").map((item) => {
          const n = scopeCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={scope === item.id}
              className={`wb-libpage__cat${scope === item.id ? " is-on" : ""}`}
              disabled={item.id !== "all" && n === 0}
              onClick={() => setScope(item.id)}
            >
              {item.label}
              <span className="n">{n}</span>
            </button>
          );
        })}
      </div>

      <label className="wb-libpage__search">
        <IconSearch />
        <input
          ref={searchRef}
          type="search"
          value={query}
          placeholder={
            scope === "font" ? "搜索字体名称、字重或分类…" : "搜索包名、字体、来源或标签…"
          }
          aria-label="搜索主题包、字体、来源或标签"
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button
            type="button"
            className="wb-libpage__clear"
            aria-label="清除搜索"
            onClick={clearSearch}
          >
            ×
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </label>

      <div className="wb-libpage__sortwrap" ref={sortRef}>
        <button
          type="button"
          className={`wb-libpage__sort${sortOpen ? " is-open" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={sortOpen}
          onClick={() => setSortOpen((open) => !open)}
        >
          {SORT_LABEL[sort]}
          <IconChevron />
        </button>
        {sortOpen ? (
          <div className="wb-libpage__sortmenu" role="listbox" aria-label="包排序">
            {(Object.keys(SORT_LABEL) as PackSort[]).map((key) => (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={sort === key}
                className={sort === key ? "is-on" : undefined}
                onClick={() => {
                  setSort(key);
                  setSortOpen(false);
                }}
              >
                {SORT_LABEL[key]}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <span className="wb-libpage__result" aria-live="polite">
        {scope === "font"
          ? `${visibleFonts.length} 款字体`
          : scope === "all" && view === "catalog"
            ? `${visiblePacks.length} 个主题包 · ${visibleFonts.length} 款字体`
            : `${visiblePacks.length} 个主题包`}
      </span>
    </div>
  );

  return (
    <div className="wb-libpage">
      {/* 通栏装饰：纯背景层，覆盖整页宽度（含两侧），不参与点击 */}
      <div className="wb-libpage__deco" aria-hidden="true">
        <span className="wb-libpage__deco-gutter" />
        <span className="wb-libpage__deco-trim wb-libpage__deco-trim--l" />
        <span className="wb-libpage__deco-trim wb-libpage__deco-trim--r" />
      </div>

      <header className="wb-libpage__top">
        <a className="wb-libpage__brand" href="/">
          <img src={sakuraMark} alt="" />
          Sakura
        </a>
        <span className="wb-libpage__sep" aria-hidden="true" />
        <button type="button" className="wb-libpage__back" onClick={activePack ? closePack : enterBoard}>
          <IconBack />
          {activePack ? "全部包" : "返回画板"}
        </button>
        <span className="wb-libpage__crumb">
          {activePack ? `/ 素材库 / ${activePack.name}` : "/ 素材库"}
        </span>
        <span className="wb-libpage__spacer" />
        <span className="wb-libpage__stat">
          {viewPacks.length} 包 · {totalEntries} 项
        </span>
      </header>

      <main className="wb-libpage__main">
        {activePack ? (
          <div className="wb-libpage__detail">
            <div className="wb-libpage__hero">
              <img
                className="wb-libpage__blossom wb-libpage__blossom--hero"
                src={sakuraMark}
                alt=""
                aria-hidden="true"
                draggable={false}
              />
              <div className="wb-libpage__herocover" data-backing={backingOf(activePack.id)}>
                <span className="wb-libpage__packbadge">{activePack.kindLabel}</span>
                {activePack.animated ? <span className="wb-libpage__packgif">GIF</span> : null}
                <PackCover pack={activePack} />
              </div>
              <div className="wb-libpage__heroinfo">
                <span className="wb-libpage__kindpill">{activePack.kindLabel}</span>
                <h1>{activePack.name}</h1>
                <div className="wb-libpage__heroauthor">
                  {activePack.author}
                  {activePack.addCount != null ? ` · 被添加 ${activePack.addCount} 次` : ""} · 整包 · 原文件保留
                </div>
                <div className="wb-libpage__herochips">
                  <span>{activePack.count} 个条目</span>
                  <span>{formatBytes(activePack.bytes)}</span>
                  <span>{activePack.formats}</span>
                  <span>{activePack.kindLabel}</span>
                </div>
                <p>{activePack.description}</p>
                <div className="wb-libpage__tags">
                  {activePack.tags.map((tag, index) => (
                    <span key={tag} className={index === 0 ? "is-acc" : undefined}>
                      {tag}
                    </span>
                  ))}
                </div>
                <dl className="wb-libpage__legal">
                  <div>
                    <dt>许可</dt>
                    <dd>{activePack.license}</dd>
                  </div>
                  <div>
                    <dt>来源</dt>
                    <dd>{activePack.source}</dd>
                  </div>
                  <div>
                    <dt>归属</dt>
                    <dd>{activePack.attribution}</dd>
                  </div>
                </dl>
                <div className="wb-libpage__heroacts">
                  {activePack.origin === "import" ? (
                    activePack.publishStatus === "published" ? (
                      <>
                        <span className="wb-libpage__addedpill">
                          <IconCheck />
                          已公开
                        </span>
                        <button
                          type="button"
                          className="wb-libpage__ghost wb-libpage__ghost--lg"
                          disabled={activePublishing}
                          onClick={() => void unpublishPack(activePack)}
                        >
                          {activePublishing ? "处理中…" : "取消公开"}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="wb-libpage__primary wb-libpage__primary--lg"
                          disabled={activePublishing}
                          onClick={() => void publishPack(activePack)}
                        >
                          <IconInsert />
                          {activePublishing ? "公开中…" : "公开到素材册"}
                          <span className="sub">{activePack.count} 个条目</span>
                        </button>
                        <button
                          type="button"
                          className="wb-libpage__ghost wb-libpage__ghost--lg"
                          disabled={!canInsert}
                          title={canInsert ? "把整包放进画板并返回" : "请从画板的素材侧栏进入素材库"}
                          onClick={() => insertPack(activePack)}
                        >
                          <IconInsert />
                          插入画板
                        </button>
                      </>
                    )
                  ) : (activePack.origin === "catalog" || activePack.origin === "published") &&
                    !activeInstalled ? (
                    <button
                      type="button"
                      className="wb-libpage__primary wb-libpage__primary--lg"
                      disabled={activeBusy}
                      onClick={() => void addPack(activePack)}
                    >
                      <IconInsert />
                      {activeBusy ? "添加中…" : "添加到素材库"}
                      <span className="sub">{activePack.count} 个条目</span>
                    </button>
                  ) : (
                    <>
                      <span className="wb-libpage__addedpill">
                        <IconCheck />
                        已添加
                      </span>
                      <button
                        type="button"
                        className="wb-libpage__ghost wb-libpage__ghost--lg"
                        disabled={!canInsert}
                        title={canInsert ? "把整包放进画板并返回" : "请从画板的素材侧栏进入素材库"}
                        onClick={() => insertPack(activePack)}
                      >
                        <IconInsert />
                        插入画板
                      </button>
                    </>
                  )}
                  <span className="wb-libpage__heronote">
                    {activePack.origin === "import"
                      ? activePack.publishStatus === "published"
                        ? "已公开到素材册，其他用户可添加；取消公开不会删除本机素材。"
                        : activePack.publishStatus === "unlisted"
                          ? "已取消公开，素材仍在本机；需要时重新公开即可。"
                          : "公开后其他用户可在素材册看到并添加，作者与添加次数都记录在服务端。"
                      : (activePack.origin === "catalog" || activePack.origin === "published") &&
                          !activeInstalled
                        ? `添加后进入画板侧栏的「${activePack.kindLabel}」，可整包插入。`
                        : activePack.origin === "published"
                          ? installed.scope === "user"
                            ? "已保存到你的账号，换设备登录仍在；如需移除，到画板侧栏的素材包里操作。"
                            : "游客添加为临时收录，30 天后随游客草稿板清理；如需移除，到画板侧栏的素材包里操作。"
                          : "已在本机素材库；从画板进入后可整包插入。"}
                  </span>
                </div>
              </div>
            </div>

            <section className="wb-libpage__sec" aria-labelledby="wb-libpage-pack-assets">
              <div className="wb-libpage__sechead">
                <h2 id="wb-libpage-pack-assets">包内素材</h2>
                <span>
                  {activePack.count} 个条目 · {activePack.formats}
                </span>
              </div>

              {activePack.kind === "template" ? (
                activePack.items.length ? (
                  <div className="wb-libpage__templates">
                    {activePack.items.map((item) => (
                      <TemplateTile key={`${item.cat}.${item.kind}.${item.slug}`} item={item} />
                    ))}
                  </div>
                ) : (
                  <StateBlock icon={<IconImage />} title="这个包还没有模板">
                    换个包继续浏览；包内暂无素材也可以先添加到素材库。
                  </StateBlock>
                )
              ) : activePack.assets.length ? (
                <>
                  <div className="wb-libpage__assets" data-backing={backingOf(activePack.id)}>
                    {activePack.assets.slice(0, visibleAssets).map((asset) => (
                      <AssetTile
                        key={asset.id}
                        asset={asset}
                        active={asset.id === selectedId}
                        onOpen={() => setSelectedId(asset.id)}
                        onDownload={() => void downloadAsset(asset)}
                      />
                    ))}
                  </div>
                  {activePack.assets.length > visibleAssets ? (
                    <button
                      type="button"
                      className="wb-libpage__load"
                      onClick={() => setVisibleAssets((count) => count + PAGE_SIZE)}
                    >
                      加载更多 · 还有 {activePack.assets.length - visibleAssets} 张
                    </button>
                  ) : null}
                </>
              ) : detailLoading ? (
                <StateBlock icon={<IconImage />} title="正在加载包内素材…">
                  完整素材清单按需加载，这里马上就好。
                </StateBlock>
              ) : activePack.origin === "catalog" ? (
                <StateBlock
                  icon={<IconImage />}
                  title="包内素材还没加载出来"
                  actions={
                    <button
                      type="button"
                      className="wb-libpage__primary"
                      onClick={() => void loadCatalogDetail()}
                    >
                      重新加载
                    </button>
                  }
                >
                  网络或本地缓存异常；重试会重新读取完整目录。
                </StateBlock>
              ) : (
                <StateBlock
                  icon={<IconImage />}
                  title="这个包还没有素材"
                  actions={
                    <button type="button" className="wb-libpage__primary" onClick={closePack}>
                      返回全部包
                    </button>
                  }
                >
                  换个包继续浏览；包内暂无素材也可以先添加到素材库。
                </StateBlock>
              )}
            </section>

            {related.length ? (
              <section className="wb-libpage__sec" aria-label="同类主题包">
                <div className="wb-libpage__sechead">
                  <h2>同类主题包</h2>
                  <span>{related.length} 个包</span>
                </div>
                <div className="wb-libpage__packs wb-libpage__packs--related">
                  {related.map((pack) => (
                    <PackCard
                      key={pack.id}
                      pack={pack}
                      compact
                      normalizeCovers={coverFillReady}
                      backing={backingOf(pack.id)}
                      onToggleBacking={() => toggleBacking(pack.id)}
                      installed={pack.slug ? installedSlugs.has(pack.slug) : true}
                      adding={Boolean(pack.slug && busySlug === pack.slug)}
                      onAdd={
                        pack.origin === "catalog" || pack.origin === "published"
                          ? () => void addPack(pack)
                          : undefined
                      }
                      onOpen={() => openPack(pack)}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        ) : (
          <>
            {pageHead}
            {viewBar}
            {/* 空册不渲染筛选条：搜索 / 分类 / 排序在没有素材时都是死控件 */}
            {viewPacks.length > 0 || (view === "catalog" && FONTS.length > 0) ? filterBar : null}

            {status === "loading" ? <PackSkeleton /> : null}

            {status === "error" ? (
              <div className="wb-libpage__statewrap">
                <StateBlock
                  tone="danger"
                  icon={<IconAlert />}
                  title="包没加载出来"
                  actions={
                    <>
                      <button
                        type="button"
                        className="wb-libpage__primary"
                        onClick={() => setReloadKey((value) => value + 1)}
                      >
                        重试
                      </button>
                      <button type="button" className="wb-libpage__ghost" onClick={enterBoard}>
                        返回画板
                      </button>
                    </>
                  }
                >
                  读取本机导入的主题包失败：{loadError}。重试不会影响画板侧栏里的内置素材。
                </StateBlock>
              </div>
            ) : null}

            {status === "ready" &&
            viewPacks.length === 0 &&
            (view !== "catalog" || FONTS.length === 0) ? (
              <div className="wb-libpage__statewrap">
                <StateBlock
                  icon={<IconImage />}
                  title={
                    view === "mine"
                      ? "还没有本地导入的包"
                      : view === "favorites"
                        ? "还没有收藏"
                        : "这一册还空着"
                  }
                  actions={
                    <button type="button" className="wb-libpage__ghost" onClick={enterBoard}>
                      返回画板
                    </button>
                  }
                >
                  {view === "mine"
                    ? "从画板侧栏导入本地文件夹后，包会出现在这里，再一键公开到素材册。"
                    : view === "favorites"
                      ? "在「素材册」里点「添加」，包就会收进这里；取消后回到素材册重新添加即可。"
                      : "应用自带的表情包、手账素材、工程模板与字体都收在这一册，选个分类继续浏览。"}
                </StateBlock>
              </div>
            ) : null}

            {status === "ready" &&
            cards.length === 0 &&
            (viewPacks.length > 0 || (view === "catalog" && FONTS.length > 0)) ? (
              <div className="wb-libpage__statewrap">
                <StateBlock
                  icon={<IconSearch />}
                  title={
                    query.trim()
                      ? `没有找到「${query.trim()}」`
                      : scope === "font"
                        ? "当前分类没有匹配的字体"
                        : "当前分类没有匹配的包"
                  }
                  actions={
                    <>
                      {query.trim() ? (
                        <button type="button" className="wb-libpage__primary" onClick={clearSearch}>
                          清除搜索
                        </button>
                      ) : null}
                      {scope !== "all" ? (
                        <button
                          type="button"
                          className="wb-libpage__ghost"
                          onClick={() => setScope("all")}
                        >
                          查看全部类型
                        </button>
                      ) : null}
                    </>
                  }
                >
                  搜索与分类只筛素材；换个包名、字体名、作者或标签，或回到全部类型继续浏览。
                </StateBlock>
              </div>
            ) : null}

            {status === "ready" && cards.length > 0 ? (
              <section className="wb-libpage__sec" aria-labelledby="wb-libpage-packs">
                <div className="wb-libpage__sechead">
                  <h2 id="wb-libpage-packs">
                    {view === "mine"
                      ? "我的包"
                      : view === "favorites"
                        ? "我的收藏"
                        : scope === "font"
                          ? "字体素材"
                          : scope === "all"
                            ? "主题包与字体"
                            : SCOPES.find((item) => item.id === scope)?.label}
                  </h2>
                  <span>
                    {scope === "font"
                      ? `${visibleFonts.length} 款字体 · 按${SORT_LABEL[sort]}排序`
                      : scope === "all" && view === "catalog"
                        ? `${visiblePacks.length} 个主题包 · ${visibleFonts.length} 款字体 · 按${SORT_LABEL[sort]}排序`
                        : `${visiblePacks.length} 个包 · 按${SORT_LABEL[sort]}排序`}
                  </span>
                </div>
                <div className="wb-libpage__packs">
                  {shownCards.map((card) =>
                    card.kind === "pack" ? (
                      <PackCard
                        key={card.pack.id}
                        pack={card.pack}
                        normalizeCovers={coverFillReady}
                        backing={backingOf(card.pack.id)}
                        onToggleBacking={() => toggleBacking(card.pack.id)}
                        installed={card.pack.slug ? installedSlugs.has(card.pack.slug) : true}
                        adding={Boolean(card.pack.slug && busySlug === card.pack.slug)}
                        onAdd={
                          card.pack.origin === "catalog" || card.pack.origin === "published"
                            ? () => void addPack(card.pack)
                            : undefined
                        }
                        onRemove={view === "favorites" ? () => void removePack(card.pack) : undefined}
                        removing={Boolean(card.pack.slug && removeBusy === card.pack.slug)}
                        onPublish={view === "mine" ? () => void publishPack(card.pack) : undefined}
                        onUnpublish={view === "mine" ? () => void unpublishPack(card.pack) : undefined}
                        publishing={
                          Boolean(card.pack.remoteId && publishBusy === card.pack.remoteId) ||
                          Boolean(card.pack.slug && publishBusy === card.pack.slug)
                        }
                        onOpen={() => openPack(card.pack)}
                      />
                    ) : (
                      <FontCard
                        key={`font:${card.font.id}`}
                        font={card.font}
                        installed={installedFontSlugs.has(card.font.id)}
                        busy={fontBusy === card.font.id}
                        atCap={fontAtCap}
                        onOpen={() => setActiveFontId(card.font.id)}
                        onAdd={() => void toggleFont(card.font)}
                      />
                    ),
                  )}
                </div>
                {cards.length > visibleCards ? (
                  <button
                    type="button"
                    className="wb-libpage__load"
                    onClick={() => setVisibleCards((count) => count + PAGE_SIZE)}
                  >
                    加载更多 · 还有 {cards.length - visibleCards} 项
                  </button>
                ) : null}
              </section>
            ) : null}
          </>
        )}
      </main>

      {selected && activePack ? (
        <PreviewDrawer
          asset={selected}
          pack={activePack}
          canInsert={canInsert}
          onClose={() => setSelectedId(null)}
          onSelect={(id) => setSelectedId(id)}
          onDownload={() => void downloadAsset(selected)}
          onInsert={() => insertAsset(selected)}
        />
      ) : null}

      {activeFont ? (
        <FontDrawer
          font={activeFont}
          installed={installedFontSlugs.has(activeFont.id)}
          busy={fontBusy === activeFont.id}
          atCap={fontAtCap}
          onClose={() => setActiveFontId(null)}
          onToggle={() => void toggleFont(activeFont)}
        />
      ) : null}

      {notice ? (
        <div className="wb-libpage__toast" role="status">
          {notice}
        </div>
      ) : null}
    </div>
  );
}
