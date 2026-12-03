/**
 * 「表情包」类别的一级 / 二级 / 单张详情。
 *
 * 一级一卡一主题（封面 + 短引导语 + 张数/格式/体积），末尾是本地导入与
 * 「获取更多表情包」两个入口；二级是整包预览 + 4 列网格；单张详情复用
 * 同一句引导语并展开，支持插入与下载原图。
 */
import { useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  insertEmojiAsset,
  insertEmojiPack,
  PACK_INSERT_LIMIT,
  prepareEmojiUpload,
  type EmojiUploader,
} from "./assets";
import { formatMB, isHandbookCategoryTheme, listThemes, themeOfSlug } from "./themes";
import { isHandbookTheme, warmHandbookTheme } from "./handbook";
import { isThemeNew, removeInstalledCatalogTheme } from "../installedCatalog";
import { removeExtraTheme } from "./registry";
import { deleteAssets, thumbCacheKey } from "./store";
import { useEmojiOriginal, useEmojiThumb } from "./useEmojiThumb";
import type { EmojiAsset, EmojiTheme } from "./types";

type Props = {
  api: ExcalidrawImperativeAPI | null;
  rootRef: RefObject<HTMLDivElement | null>;
  /** 登录且可编辑：插入走上传链路，刷新/协作后仍可见 */
  canPersist: boolean;
  uploadEmoji?: EmojiUploader;
  /** 当前类别：表情包 / 手账素材，决定一级列表里显示哪些主题 */
  category?: "emoji" | "handbook";
  topicSlug: string | null;
  assetId: string | null;
  onOpenTheme: (slug: string) => void;
  onOpenAsset: (id: string) => void;
  onBackToThemes: () => void;
  onBackToGrid: () => void;
  onImport: () => void;
  onDownloads: () => void;
};

/** 包详情预览底衬：light = 现状白纸板，dark = 深色棋盘（浅色素材才看得清） */
type PreviewBacking = "light" | "dark";

const BACKING_KEY = "sakura:emoji-pack-preview-backing:v1";

function readBackingMap(): Record<string, PreviewBacking> {
  try {
    const raw = window.localStorage.getItem(BACKING_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, PreviewBacking>) : {};
  } catch {
    return {};
  }
}

function writeBackingMap(map: Record<string, PreviewBacking>) {
  try {
    window.localStorage.setItem(BACKING_KEY, JSON.stringify(map));
  } catch {
    /* 隐私模式下写不进去时只影响记忆，不影响本次会话 */
  }
}

const IconSun = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="3.4" />
    <path d="M10 2.4v1.8M10 15.8v1.8M2.4 10h1.8M15.8 10h1.8M4.6 4.6l1.3 1.3M14.1 14.1l1.3 1.3M15.4 4.6l-1.3 1.3M5.9 14.1l-1.3 1.3" />
  </svg>
);
const IconMoon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M15.6 12.4A5.9 5.9 0 0 1 7.6 4.4a6 6 0 1 0 8 8Z" />
  </svg>
);

/**
 * 网格下方的尺寸摘要：同一尺寸直接显示，多尺寸只给种类数，
 * 完整清单放进 title 提示，避免把几十种尺寸铺成一行长文本。
 */
function dimsLabelOf(theme: EmojiTheme): string {
  const dims = theme.dims.split(" / ").filter(Boolean);
  if (dims.length === 0) return "尺寸未知";
  if (dims.length === 1) return dims[0];
  return `${dims.length} 种尺寸`;
}

function dimsHintOf(theme: EmojiTheme): string {
  const dims = theme.dims.split(" / ").filter(Boolean);
  if (dims.length <= 6) return dims.join(" / ");
  return `${dims.length} 种尺寸：${dims.slice(0, 6).join(" / ")} …`;
}

/**
 * 滚动区 + 固定提示条的外壳。
 *
 * 提示条必须放在滚动容器外面：放进 `.wb-emoji` 时它是 flex 子项，会被压缩到
 * 10px 高、又被滚动区裁掉，只剩一条边；放在这里作为同级 flex 项，占固定高度，
 * 不会被滚动或面板 overflow 裁切。
 */
function Shell({ children, notice }: { children: ReactNode; notice: string | null }) {
  return (
    <div className="wb-emoji-shell">
      {children}
      {notice ? <div className="wb-emoji-notice">{notice}</div> : null}
    </div>
  );
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 7.5a1.5 1.5 0 011.5-1.5h5l2 2.5h8A1.5 1.5 0 0121 10v7.5A1.5 1.5 0 0119.5 19h-15A1.5 1.5 0 013 17.5z" />
    </svg>
  );
}

function ThumbImage({ asset, eager = false }: { asset: EmojiAsset; eager?: boolean }) {
  const { url, holderRef } = useEmojiThumb(asset, eager);
  return (
    <span className="wb-emoji-thumbslot" ref={holderRef}>
      {url ? <img src={url} alt="" draggable={false} /> : null}
    </span>
  );
}

function EmojiCell({
  asset,
  onOpen,
  onInsert,
}: {
  asset: EmojiAsset;
  onOpen: () => void;
  onInsert: () => void;
}) {
  const { url, holderRef } = useEmojiThumb(asset);
  const clickTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (clickTimer.current !== null) window.clearTimeout(clickTimer.current);
    },
    [],
  );

  const handleClick = () => {
    if (clickTimer.current !== null) window.clearTimeout(clickTimer.current);
    clickTimer.current = window.setTimeout(() => {
      clickTimer.current = null;
      onOpen();
    }, 220);
  };

  const handleDoubleClick = () => {
    if (clickTimer.current !== null) {
      window.clearTimeout(clickTimer.current);
      clickTimer.current = null;
    }
    onInsert();
  };

  return (
    <button
      type="button"
      className="wb-emoji-cell"
      draggable
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onDragStart={(event) => {
        event.dataTransfer.setData("application/x-sakura-emoji", asset.id);
        event.dataTransfer.effectAllowed = "copy";
      }}
    >
      <span className="wb-emoji-cell__img" ref={holderRef}>
        {url ? <img src={url} alt={asset.name} draggable={false} /> : null}
      </span>
      {asset.animated ? <span className="wb-emoji-cell__gif">GIF</span> : null}
    </button>
  );
}

function ThemeCard({
  theme,
  onOpen,
  removable,
  onRemove,
}: {
  theme: EmojiTheme;
  onOpen: () => void;
  removable?: boolean;
  onRemove?: () => void;
}) {
  return (
    <div className="wb-emoji-topicwrap">
      <button type="button" className="wb-emoji-topic" onClick={onOpen}>
      <span className="wb-emoji-topic__cover">
        {theme.cover ? (
          <img src={`${import.meta.env.BASE_URL || "/"}${theme.cover}`} alt="" draggable={false} />
        ) : theme.assets[0] ? (
          <ThumbImage asset={theme.assets[0]} eager />
        ) : null}
        {isThemeNew(theme) ? <span className="wb-emoji-topic__new">NEW</span> : null}
      </span>
      <span className="wb-emoji-topic__body">
        <b>
          {theme.label}
          {theme.animated ? "（动图）" : ""}
        </b>
        <span className="wb-emoji-topic__guide">{theme.guide}</span>
        <span className="wb-emoji-topic__meta">
          {theme.count} 张 · {theme.formats} · {formatMB(theme.bytes)}
          {theme.animated ? <i className="wb-emoji-gif">动图</i> : null}
        </span>
      </span>
      <span className="wb-emoji-topic__go">打开 ›</span>
      </button>
      {removable ? (
        <button
          type="button"
          className="wb-emoji-topic__remove"
          title={`移除「${theme.label}」整个主题`}
          aria-label={`移除「${theme.label}」整个主题`}
          onClick={onRemove}
        >
          移除
        </button>
      ) : null}
    </div>
  );
}

export function EmojiBrowser({
  api,
  rootRef,
  canPersist,
  uploadEmoji,
  category = "emoji",
  topicSlug,
  assetId,
  onOpenTheme,
  onOpenAsset,
  onBackToThemes,
  onBackToGrid,
  onImport,
  onDownloads,
}: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  /** 每个包的预览底衬偏好，localStorage 记住（key 为包 slug） */
  const [backingMap, setBackingMap] = useState<Record<string, PreviewBacking>>(readBackingMap);
  const toggleBacking = (id: string) => {
    setBackingMap((prev) => {
      const next = { ...prev };
      if (next[id] === "dark") delete next[id];
      else next[id] = "dark";
      writeBackingMap(next);
      return next;
    });
  };
  const [busy, setBusy] = useState(false);
  const themes = listThemes().filter(
    (item) => isHandbookCategoryTheme(item) === (category === "handbook"),
  );
  const theme = themeOfSlug(topicSlug);
  /** 面包屑根节点跟当前类别走，手账素材下不再显示「表情包」 */
  const rootLabel = category === "handbook" ? "手账素材" : "表情包";
  const asset = theme && assetId ? theme.assets.find((item) => item.id === assetId) ?? null : null;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // 手账素材：打开主题时把原图补进 IndexedDB（已有则跳过），缩略图由网格按需生成
  useEffect(() => {
    const current = theme;
    if (!isHandbookTheme(current) || !current) return undefined;
    let alive = true;
    void warmHandbookTheme(current, (done, total) => {
      if (alive) setNotice(`正在缓存《${current.label}》原图 ${done}/${total}`);
    })
      .then(() => {
        if (alive) setNotice(`《${current.label}》已缓存到本机`);
      })
      .catch((err) => console.warn("[handbook] 缓存中断", err));
    return () => {
      alive = false;
    };
  }, [theme?.slug]);

  const insertOne = (item: EmojiAsset) => {
    setNotice(`正在插入 ${item.name}…`);
    const run = async () => {
      if (canPersist && uploadEmoji) {
        const uploaded = await prepareEmojiUpload(item, uploadEmoji);
        if (uploaded) {
          setNotice(`已插入 ${item.name}`);
          return;
        }
      }
      await insertEmojiAsset(api, rootRef, item);
      setNotice(
        canPersist
          ? `已插入 ${item.name}`
          : `已插入 ${item.name}（游客模式，仅本机可见）`,
      );
    };
    void run().catch((err) =>
      setNotice(`插入失败：${err instanceof Error ? err.message : "未知错误"}`),
    );
  };

  /**
   * 登录态整包插入：逐张上传并给每张算出 6 列网格的落点与 112px 显示尺寸。
   * 顺序上传避免并发打满；中途失败就停下，已经插入的保留。
   */
  const insertPackPersisted = async (pack: EmojiTheme): Promise<number> => {
    if (!api || !uploadEmoji) return 0;
    const picked = pack.assets.slice(0, PACK_INSERT_LIMIT);
    const rect = rootRef.current?.getBoundingClientRect();
    const state = api.getAppState();
    const zoom = state.zoom.value || 1;
    const cell = 112;
    const gap = 16;
    const cols = 6;
    const rows = Math.ceil(picked.length / cols);
    const totalW = cols * cell + (cols - 1) * gap;
    const totalH = rows * cell + (rows - 1) * gap;
    const centerX = rect ? rect.width / 2 / zoom - state.scrollX : 0;
    const centerY = rect ? rect.height / 2 / zoom - state.scrollY : 0;
    let done = 0;

    for (let index = 0; index < picked.length; index += 1) {
      const item = picked[index];
      const col = index % cols;
      const row = Math.floor(index / cols);
      const scale = Math.min(1, cell / Math.max(item.width, item.height));
      const size = {
        width: Math.max(1, Math.round(item.width * scale)),
        height: Math.max(1, Math.round(item.height * scale)),
      };
      const sceneX = centerX - totalW / 2 + col * (cell + gap) + cell / 2;
      const sceneY = centerY - totalH / 2 + row * (cell + gap) + cell / 2;
      const point = rect
        ? {
            clientX: rect.left + (sceneX - state.scrollX) * zoom,
            clientY: rect.top + (sceneY - state.scrollY) * zoom,
          }
        : null;
      setNotice(`正在保存 ${index + 1} / ${picked.length} 张…`);
      const uploaded = await prepareEmojiUpload(item, uploadEmoji, point, size);
      if (!uploaded) break;
      done += 1;
    }
    return done;
  };

  /**
   * 移除整个主题包：
   * - 目录项（source === "catalog"）走服务端删除，游客删自己那条记录；
   * - 本地导入（source === "import"）只删本机元数据与缓存，不涉及服务端；
   * - 随应用提供的 builtin / download 不出现该入口，也不能移除。
   */
  const removePack = (pack: EmojiTheme, goBack = true) => {
    if (pack.source !== "catalog" && pack.source !== "import") return;
    if (!window.confirm(`从素材库移除「${pack.label}」整个主题？`)) return;
    setBusy(true);
    setNotice(`正在移除「${pack.label}」…`);
    const job =
      pack.source === "catalog"
        ? removeInstalledCatalogTheme(pack.slug)
        : Promise.resolve().then(() => {
            removeExtraTheme(pack.slug);
            return deleteAssets(pack.assets.flatMap((asset) => [asset.id, thumbCacheKey(asset)]));
          });
    void job
      .then(() => {
        setNotice(`已从素材库移除「${pack.label}」`);
        if (goBack) onBackToThemes();
      })
      .catch((err) => {
        setNotice(`移除失败：${err instanceof Error ? err.message : "未知错误"}`);
      })
      .finally(() => setBusy(false));
  };

  const insertPack = (pack: EmojiTheme) => {
    if (!api) return;
    if (pack.count > PACK_INSERT_LIMIT) {
      const ok = window.confirm(
        `一次最多插入 ${PACK_INSERT_LIMIT} 张（${pack.label}共 ${pack.count} 张），先插入前 ${PACK_INSERT_LIMIT} 张？`,
      );
      if (!ok) return;
    }
    setBusy(true);
    setNotice(`正在插入 ${Math.min(pack.count, PACK_INSERT_LIMIT)} 张…`);
    const run = async () => {
      if (canPersist && uploadEmoji) {
        const uploaded = await insertPackPersisted(pack);
        if (uploaded > 0) {
          if (uploaded < Math.min(pack.count, PACK_INSERT_LIMIT)) {
            setNotice(`已保存 ${uploaded} 张，剩余上传失败`);
          } else {
            setNotice(`已插入 ${uploaded} 张`);
          }
          return;
        }
        // 上传未成功（未登录/网络失败）时退回本地插入，至少当前会话可用
      }
      const count = await insertEmojiPack(api, rootRef, pack.assets);
      setNotice(
        canPersist
          ? `已插入 ${count} 张`
          : `已插入 ${count} 张（游客模式，仅本机可见）`,
      );
    };
    void run()
      .catch((err) => setNotice(`插入失败：${err instanceof Error ? err.message : "未知错误"}`))
      .finally(() => setBusy(false));
  };

  /* ---------- 一级：6 张主题卡 + 双入口 ---------- */
  if (!theme) {
    const totalCount = themes.reduce((sum, item) => sum + item.count, 0);
    const totalBytes = themes.reduce((sum, item) => sum + item.bytes, 0);
    return (
      <Shell notice={notice}>
        <div className="wb-emoji">
        <div className="wb-emoji-label">
          <span>按主题分组</span>
          <span>
            <b>{themes.length} 个主题</b> · {totalCount} 张 · {formatMB(totalBytes, 1)}
          </span>
        </div>
        {themes.map((item) => (
          <ThemeCard
            key={item.slug}
            theme={item}
            onOpen={() => onOpenTheme(item.slug)}
            removable={item.source === "catalog" || item.source === "import"}
            onRemove={() => removePack(item, false)}
          />
        ))}

        <button type="button" className="wb-emoji-import" onClick={onImport}>
          <span className="wb-emoji-import__icon">
            <FolderIcon />
          </span>
          <span className="wb-emoji-import__body">
            <b>从本地文件夹导入</b>
            <span>选择本机文件夹，按主题批量导入</span>
          </span>
          <span className="wb-emoji-import__go">选择 ›</span>
        </button>

        <button type="button" className="wb-emoji-more" onClick={onDownloads}>
          <span className="wb-emoji-more__icon">＋</span>
          <span className="wb-emoji-more__body">
            <b>查看主题总览</b>
            <span>全部主题已内置，可查看来源与占用</span>
          </span>
          <span className="wb-emoji-more__go">前往 →</span>
        </button>

        </div>
      </Shell>
    );
  }

  /* ---------- 单张详情 ---------- */
  if (asset) {
    return (
      <Shell notice={notice}>
        <div className="wb-emoji" data-backing={backingMap[theme.slug] ?? "light"}>
        <div className="wb-emoji-crumb">
          <button type="button" className="wb-emoji-back" aria-label="返回主题网格" onClick={onBackToGrid}>
            ‹
          </button>
          <button type="button" className="wb-emoji-crumb-path" onClick={onBackToThemes}>
            {rootLabel}<span className="sep">/</span>
            {theme.label}
          </button>
          <span className="wb-emoji-crumb-count">/ {String(asset.seq).padStart(3, "0")}</span>
        </div>
        <EmojiDetail
          theme={theme}
          asset={asset}
          onOpenAsset={onOpenAsset}
          onInsert={() => insertOne(asset)}
        />
        </div>
      </Shell>
    );
  }

  /* ---------- 二级：主题内网格 ---------- */
  const backing = backingMap[theme.slug] ?? "light";
  const hasMore = theme.count > 8;  const preview = theme.assets.slice(0, hasMore ? 7 : 8);
  return (
    <Shell notice={notice}>
      <div className="wb-emoji" data-backing={backing}>
      <div className="wb-emoji-crumb">
        <button type="button" className="wb-emoji-back" aria-label="返回主题列表" onClick={onBackToThemes}>
          ‹
        </button>
        <button type="button" className="wb-emoji-crumb-path" onClick={onBackToThemes}>
          {rootLabel}<span className="sep">/</span>
          <b>{theme.label}</b>
        </button>
        {isThemeNew(theme) ? <span className="wb-emoji-newchip">NEW</span> : null}
        <span className="wb-emoji-crumb-count">{theme.count} 张</span>
        <button
          type="button"
          className="wb-emoji-backing"
          aria-pressed={backing === "dark"}
          aria-label="切换这个包的预览底衬明暗"
          title={
            backing === "dark"
              ? "预览底衬：深色棋盘（点击换回白底）"
              : "预览底衬：白纸板（点击换深色棋盘）"
          }
          onClick={() => toggleBacking(theme.slug)}
        >
          {backing === "dark" ? <IconMoon /> : <IconSun />}
        </button>
      </div>

      <p className="wb-emoji-lead">{theme.guide}</p>

      <div className="wb-emoji-pack">
        <div className="wb-emoji-pack__top">
          <b>整包预览</b>
          <span>
            前 {Math.min(8, theme.count)} 张 · 共 {theme.count}
          </span>
        </div>
        <div className="wb-emoji-pack__grid">
          {preview.map((item) => (
            <span className="wb-emoji-pack__cell" key={item.id}>
              <ThumbImage asset={item} eager />
            </span>
          ))}
          {hasMore ? (
            <span className="wb-emoji-pack__cell wb-emoji-pack__more">+{theme.count - preview.length}</span>
          ) : null}
        </div>
      </div>

      <div className="wb-emoji-packactions">
        <button type="button" className="wb-emoji-insert" disabled={busy} onClick={() => insertPack(theme)}>
          ＋ 插入整包（{theme.count} 张）
        </button>
        {theme.source === "catalog" || theme.source === "import" ? (
          <button type="button" className="wb-emoji-remove" disabled={busy} onClick={() => removePack(theme)}>
            移除主题
          </button>
        ) : null}
      </div>
      <div className="wb-emoji-note">
        <span className="wb-emoji-note__meta" title={dimsHintOf(theme)}>
          {dimsLabelOf(theme)} · 透明底 · {formatMB(theme.bytes)}
        </span>
        <span className="wb-emoji-note__sort">按序号</span>
      </div>

      <div className="wb-emoji-grid">
        {theme.assets.map((item) => (
          <EmojiCell key={item.id} asset={item} onOpen={() => onOpenAsset(item.id)} onInsert={() => insertOne(item)} />
        ))}
      </div>

      </div>
    </Shell>
  );
}

function EmojiDetail({
  theme,
  asset,
  onOpenAsset,
  onInsert,
}: {
  theme: EmojiTheme;
  asset: EmojiAsset;
  onOpenAsset: (id: string) => void;
  onInsert: () => void;
}) {
  const url = useEmojiOriginal(asset);
  const siblings = theme.assets.slice(0, 8);

  return (
    <>
      <div className="wb-emoji-detail__preview">
        {url ? <img src={url} alt={asset.name} /> : null}
        {asset.animated ? (
          <span className="wb-emoji-detail__badge">
            GIF{asset.frames > 1 ? ` · ${asset.frames} 帧` : ""}
          </span>
        ) : null}
      </div>
      <div className="wb-emoji-detail__title">
        <b>{asset.name}</b>
        <span>{asset.id}</span>
      </div>
      <div className="wb-emoji-detail__spec">
        {asset.width}×{asset.height} · {asset.format.toUpperCase()}
        {asset.animated && asset.durationMs ? ` · ${(asset.durationMs / 1000).toFixed(2)}s` : ""} ·{" "}
        {(asset.bytes / 1024).toFixed(1)} KB · 透明底
      </div>
      <p className="wb-emoji-detail__guide">{theme.guideLong}</p>
      <div className="wb-emoji-tags">
        {theme.tags.map((tag) => (
          <span className="wb-emoji-tag" key={tag}>
            # {tag}
          </span>
        ))}
      </div>
      <div className="wb-emoji-detail__actions">
        <button type="button" className="wb-emoji-insert" onClick={onInsert}>
          插入画布
        </button>
      </div>
      <div className="wb-emoji-detail__sep" />
      <div className="wb-emoji-detail__sub">
        <span>同主题其他</span>
        <span>
          {asset.seq} / {theme.count}
        </span>
      </div>
      <div className="wb-emoji-mini">
        {siblings.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`wb-emoji-mini__cell${item.id === asset.id ? " is-on" : ""}`}
            title={item.name}
            onClick={() => onOpenAsset(item.id)}
          >
            <ThumbImage asset={item} eager />
          </button>
        ))}
      </div>
    </>
  );
}
