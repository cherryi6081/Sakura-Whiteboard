/**
 * 「表情包」类别的一级 / 二级 / 单张详情。
 *
 * 一级一卡一主题（封面 + 短引导语 + 张数/格式/体积），末尾是本地导入与
 * 「获取更多表情包」两个入口；二级是整包预览 + 4 列网格；单张详情复用
 * 同一句引导语并展开，支持插入与下载原图。
 */
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  downloadEmojiAsset,
  insertEmojiAsset,
  insertEmojiPack,
  PACK_INSERT_LIMIT,
  prepareEmojiUpload,
  type EmojiUploader,
} from "./assets";
import { formatMB, listThemes, themeOfSlug } from "./themes";
import { useEmojiOriginal, useEmojiThumb } from "./useEmojiThumb";
import type { EmojiAsset, EmojiTheme } from "./types";

type Props = {
  api: ExcalidrawImperativeAPI | null;
  rootRef: RefObject<HTMLDivElement | null>;
  /** 登录且可编辑：插入走上传链路，刷新/协作后仍可见 */
  canPersist: boolean;
  uploadEmoji?: EmojiUploader;
  topicSlug: string | null;
  assetId: string | null;
  onOpenTheme: (slug: string) => void;
  onOpenAsset: (id: string) => void;
  onBackToThemes: () => void;
  onBackToGrid: () => void;
  onImport: () => void;
  onDownloads: () => void;
};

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
      data-name={asset.shortName}
      title={asset.name}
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

function ThemeCard({ theme, onOpen }: { theme: EmojiTheme; onOpen: () => void }) {
  return (
    <button type="button" className="wb-emoji-topic" onClick={onOpen}>
      <span className="wb-emoji-topic__cover">
        {theme.cover ? (
          <img src={`${import.meta.env.BASE_URL || "/"}${theme.cover}`} alt="" draggable={false} />
        ) : theme.assets[0] ? (
          <ThumbImage asset={theme.assets[0]} eager />
        ) : null}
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
          {theme.source === "import" && theme.addedAt && Date.now() - theme.addedAt < 86_400_000 ? (
            <i className="wb-emoji-gif is-new">刚导入</i>
          ) : null}
        </span>
      </span>
      <span className="wb-emoji-topic__go">打开 ›</span>
    </button>
  );
}

export function EmojiBrowser({
  api,
  rootRef,
  canPersist,
  uploadEmoji,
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
  const [busy, setBusy] = useState(false);
  const themes = listThemes();
  const theme = themeOfSlug(topicSlug);
  const asset = theme && assetId ? theme.assets.find((item) => item.id === assetId) ?? null : null;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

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
      <div className="wb-emoji">
        <div className="wb-emoji-label">
          <span>按主题分组</span>
          <span>
            <b>{themes.length} 个主题</b> · {totalCount} 张 · {formatMB(totalBytes, 1)}
          </span>
        </div>
        {themes.map((item) => (
          <ThemeCard key={item.slug} theme={item} onOpen={() => onOpenTheme(item.slug)} />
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
            <b>获取更多表情包</b>
            <span>去素材下载页挑选主题</span>
          </span>
          <span className="wb-emoji-more__go">前往 →</span>
        </button>

        {notice ? <div className="wb-emoji-notice">{notice}</div> : null}
      </div>
    );
  }

  /* ---------- 单张详情 ---------- */
  if (asset) {
    return (
      <div className="wb-emoji">
        <div className="wb-emoji-crumb">
          <button type="button" className="wb-emoji-back" aria-label="返回主题网格" onClick={onBackToGrid}>
            ‹
          </button>
          <button type="button" className="wb-emoji-crumb-path" onClick={onBackToThemes}>
            表情包<span className="sep">/</span>
            {theme.label}
          </button>
          <span className="wb-emoji-crumb-count">/ {String(asset.seq).padStart(3, "0")}</span>
        </div>
        <EmojiDetail
          theme={theme}
          asset={asset}
          onOpenAsset={onOpenAsset}
          onInsert={() => insertOne(asset)}
          onDownload={() => {
            void downloadEmojiAsset(asset).catch((err) =>
              setNotice(`下载失败：${err instanceof Error ? err.message : "未知错误"}`),
            );
          }}
        />
        {notice ? <div className="wb-emoji-notice">{notice}</div> : null}
      </div>
    );
  }

  /* ---------- 二级：主题内网格 ---------- */
  const hasMore = theme.count > 8;
  const preview = theme.assets.slice(0, hasMore ? 7 : 8);
  return (
    <div className="wb-emoji">
      <div className="wb-emoji-crumb">
        <button type="button" className="wb-emoji-back" aria-label="返回主题列表" onClick={onBackToThemes}>
          ‹
        </button>
        <button type="button" className="wb-emoji-crumb-path" onClick={onBackToThemes}>
          表情包<span className="sep">/</span>
          <b>{theme.label}</b>
        </button>
        <span className="wb-emoji-crumb-count">{theme.count} 张</span>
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

      <button type="button" className="wb-emoji-insert" disabled={busy} onClick={() => insertPack(theme)}>
        ＋ 插入整包（{theme.count} 张）
      </button>
      <div className="wb-emoji-note">
        <span>
          {theme.dims} · 透明底 · {formatMB(theme.bytes)}
        </span>
        <span>按序号</span>
      </div>

      <div className="wb-emoji-grid">
        {theme.assets.map((item) => (
          <EmojiCell key={item.id} asset={item} onOpen={() => onOpenAsset(item.id)} onInsert={() => insertOne(item)} />
        ))}
      </div>

      {notice ? <div className="wb-emoji-notice">{notice}</div> : null}
    </div>
  );
}

function EmojiDetail({
  theme,
  asset,
  onOpenAsset,
  onInsert,
  onDownload,
}: {
  theme: EmojiTheme;
  asset: EmojiAsset;
  onOpenAsset: (id: string) => void;
  onInsert: () => void;
  onDownload: () => void;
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
        {(asset.bytes / 1024).toFixed(1)} KB
        {asset.source !== "builtin" && asset.sourcePath ? (
          <>
            <br />
            源文件 {asset.sourcePath} · 透明底
          </>
        ) : (
          <> · 透明底</>
        )}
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
        <button type="button" className="wb-emoji-secondary" onClick={onDownload}>
          下载原图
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
