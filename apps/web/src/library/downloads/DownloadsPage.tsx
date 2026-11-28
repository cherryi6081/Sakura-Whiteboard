/**
 * 站内素材下载页：六个内置主题已随应用提供，这里展示可追加的主题包。
 * 下载把包内原图写入 IndexedDB，回到素材库即可看到新增主题。
 */
import { useEffect, useMemo, useState } from "react";
import { BUILTIN_THEMES, formatMB } from "../emoji/themes";
import {
  PACKS,
  downloadPack,
  isPackDownloaded,
  packStats,
  type DownloadProgress,
} from "../emoji/packs";
import { getExtraThemes, subscribeExtraThemes } from "../emoji/registry";
import { useEmojiThumb } from "../emoji/useEmojiThumb";
import type { DownloadPack, EmojiTheme } from "../emoji/types";
import "./downloads.css";

type Filter = "all" | "available" | "downloaded";

type Props = { from: string | null };

const base = import.meta.env.BASE_URL || "/";

function openLibrary(from: string | null, topicSlug?: string) {
  try {
    sessionStorage.setItem("sakura:open-library", "1");
    sessionStorage.setItem("sakura:emoji.category", "1");
    if (topicSlug) sessionStorage.setItem("sakura:emoji.topic", topicSlug);
    else sessionStorage.removeItem("sakura:emoji.topic");
  } catch {
    // 隐私模式禁用 storage 时仍然返回白板，只是不自动展开素材库
  }
  window.location.assign(from || "/boards");
}

function ExtraCover({ theme }: { theme: EmojiTheme }) {
  const asset = theme.assets[0];
  const { url, holderRef } = useEmojiThumb(asset, true);
  return (
    <span className="wb-dl-cover__thumb" ref={holderRef}>
      {url ? <img src={url} alt="" draggable={false} /> : null}
    </span>
  );
}

function DownloadedRow({
  theme,
  cover,
  onOpen,
}: {
  theme: EmojiTheme;
  cover?: string;
  onOpen: () => void;
}) {
  const sourceLabel = theme.source === "builtin" ? "内置" : theme.source === "download" ? "下载" : "导入";
  return (
    <div className="wb-dl-row">
      <span className="wb-dl-row__cover">
        {cover ? (
          <img src={`${base}${cover}`} alt="" draggable={false} />
        ) : theme.assets[0] ? (
          <ExtraCover theme={theme} />
        ) : null}
      </span>
      <span className="wb-dl-row__body">
        <b>
          {theme.label}
          {theme.animated ? "（动图）" : ""}
        </b>
        <span>
          {theme.count} 张 · {theme.formats} · {formatMB(theme.bytes)}
        </span>
      </span>
      <span className={`wb-dl-pill wb-dl-pill--${theme.source}`}>{sourceLabel}</span>
      <button type="button" className="wb-dl-row__go" onClick={onOpen}>
        打开
      </button>
    </div>
  );
}

export function DownloadsPage({ from }: Props) {
  const [extras, setExtras] = useState<EmojiTheme[]>(() => getExtraThemes());
  const [downloaded, setDownloaded] = useState<Set<string>>(
    () => new Set(PACKS.filter((pack) => isPackDownloaded(pack)).map((pack) => pack.slug)),
  );
  const [progress, setProgress] = useState<Record<string, DownloadProgress>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [toast, setToast] = useState<string | null>(null);
  const [bulk, setBulk] = useState(false);

  useEffect(() => subscribeExtraThemes(() => setExtras(getExtraThemes())), []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const stats = useMemo(() => {
    const baseStats = packStats();
    return { ...baseStats, downloaded: 6 + extras.length };
  }, [extras]);

  const openPacks = PACKS.filter((pack) => !downloaded.has(pack.slug));
  const downloadedThemes: Array<{ theme: EmojiTheme; cover?: string }> = [
    ...BUILTIN_THEMES.map((theme) => ({ theme, cover: theme.cover })),
    ...extras.map((theme) => ({
      theme,
      cover: theme.cover ?? PACKS.find((pack) => pack.slug === theme.slug)?.cover,
    })),
  ];

  const start = async (pack: DownloadPack) => {
    if (progress[pack.slug] || downloaded.has(pack.slug)) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[pack.slug];
      return next;
    });
    setProgress((prev) => ({
      ...prev,
      [pack.slug]: { loaded: 0, total: pack.bytes, done: 0, count: pack.count },
    }));
    try {
      await downloadPack(pack, (next) => {
        setProgress((prev) => ({ ...prev, [pack.slug]: next }));
      });
      setDownloaded((prev) => new Set(prev).add(pack.slug));
      setToast(`${pack.label} 已加入素材库`);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [pack.slug]: err instanceof Error ? err.message : "下载失败，请重试",
      }));
    } finally {
      setProgress((prev) => {
        const next = { ...prev };
        delete next[pack.slug];
        return next;
      });
    }
  };

  const startAll = async () => {
    const targets = PACKS.filter((pack) => !downloaded.has(pack.slug));
    if (!targets.length) return;
    const bytes = targets.reduce((sum, pack) => sum + pack.bytes, 0);
    if (!window.confirm(`下载全部 ${targets.length} 个主题包，共 ${formatMB(bytes)}？`)) return;
    setBulk(true);
    for (const pack of targets) {
      // 逐个下载，避免同时抓取几百张图把主线程和网络压满
      // eslint-disable-next-line no-await-in-loop
      await start(pack);
    }
    setBulk(false);
  };

  const percentOf = (pack: DownloadPack) => {
    const state = progress[pack.slug];
    if (!state) return 0;
    return state.total ? Math.round((state.loaded / state.total) * 100) : 0;
  };

  return (
    <div className="wb-dl-page">
      <header className="wb-dl-topbar">
        <button type="button" className="wb-dl-back" onClick={() => openLibrary(from)}>
          <span aria-hidden>←</span> 返回素材库
        </button>
        <span className="wb-dl-crumb">
          素材库<span>/</span>更多表情包
        </span>
        <span className="wb-dl-topnote">下载后出现在素材库「表情包」类别</span>
      </header>

      <main className="wb-dl-main">
        <section className="wb-dl-hero">
          <span className="wb-dl-eyebrow">表情包素材</span>
          <h1>素材下载</h1>
          <p>
            六个主题已随应用内置。这里可以追加更多主题包；下载的原图与缩略图会存进本机
            IndexedDB，素材库列表只保留元数据。
          </p>
        </section>

        <section className="wb-dl-stats" aria-label="素材库概览">
          <div className="wb-dl-stat">
            <span>主题包总数</span>
            <b>{stats.totalThemes}</b>
            <em>
              6 个内置 + {PACKS.length} 个可下载
              {stats.imported ? ` + ${stats.imported} 个导入` : ""}
            </em>
          </div>
          <div className="wb-dl-stat">
            <span>已下载</span>
            <b>{stats.downloaded}</b>
            <em>含内置主题</em>
          </div>
          <div className="wb-dl-stat">
            <span>可下载</span>
            <b>{stats.available}</b>
            <em>共 {formatMB(stats.availableBytes)}</em>
          </div>
          <div className="wb-dl-stat">
            <span>总体积</span>
            <b>{formatMB(stats.totalBytes, 1)}</b>
            <em>下载后占用本机空间</em>
          </div>
        </section>

        <div className="wb-dl-toolbar">
          <div className="wb-dl-filters" role="group" aria-label="主题包筛选">
            {(
              [
                ["all", "全部", stats.totalThemes],
                ["available", "可下载", stats.available],
                ["downloaded", "已下载", stats.downloaded],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                className={`wb-dl-filter${filter === id ? " is-on" : ""}`}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
                <span>{count}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="wb-dl-all"
            disabled={bulk || openPacks.length === 0}
            onClick={() => void startAll()}
          >
            {bulk ? "下载中…" : `下载全部（${formatMB(stats.availableBytes)}）`}
          </button>
        </div>

        {filter !== "downloaded" ? (
          <section className="wb-dl-section" aria-label="可下载主题">
            <div className="wb-dl-section__head">
              <h2>可下载主题</h2>
              <span>{PACKS.length} 个主题包 · 按张数</span>
            </div>
            {openPacks.length === 0 ? (
              <div className="wb-dl-empty">所有主题包都已下载，去素材库里用吧。</div>
            ) : (
              <div className="wb-dl-packs">
                {(filter === "available" ? openPacks : PACKS).map((pack) => {
                  const state = progress[pack.slug];
                  const isDone = downloaded.has(pack.slug);
                  const error = errors[pack.slug];
                  return (
                    <article
                      key={pack.slug}
                      className={`wb-dl-pack${isDone ? " is-done" : ""}${state ? " is-busy" : ""}`}
                    >
                      <div className="wb-dl-pack__cover">
                        <img src={`${base}${pack.cover}`} alt="" draggable={false} />
                        <span className={`wb-dl-badge${isDone ? " is-done" : ""}`}>
                          {isDone ? "已下载" : state ? `${percentOf(pack)}%` : "未下载"}
                        </span>
                      </div>
                      <div className="wb-dl-pack__body">
                        <div className="wb-dl-pack__title">
                          <b>{pack.label}</b>
                          <span>{pack.packId}</span>
                        </div>
                        <p className="wb-dl-pack__guide">{pack.guide}</p>
                        <div className="wb-dl-pack__meta">
                          {pack.count} 张 · {pack.formats} · {formatMB(pack.bytes)} · {pack.dims}
                        </div>
                        {state ? (
                          <div className="wb-dl-progress">
                            <span className="wb-dl-progress__track">
                              <span style={{ width: `${percentOf(pack)}%` }} />
                            </span>
                            <span className="wb-dl-progress__text">
                              {state.done} / {state.count} 张 · {percentOf(pack)}%
                            </span>
                          </div>
                        ) : null}
                        {error ? <p className="wb-dl-error">{error}</p> : null}
                        <div className="wb-dl-pack__actions">
                          <span className="wb-dl-pack__state">
                            {isDone ? "已在素材库" : state ? "正在写入本机 IndexedDB" : "下载后占用本机空间"}
                          </span>
                          <button
                            type="button"
                            className="wb-dl-pack__btn"
                            disabled={isDone || Boolean(state)}
                            onClick={() => void start(pack)}
                          >
                            {isDone ? "已下载" : state ? "下载中…" : error ? "重试" : "下载"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {filter !== "available" ? (
          <section className="wb-dl-section" aria-label="已下载主题">
            <div className="wb-dl-section__head">
              <h2>已下载</h2>
              <span>{downloadedThemes.length} 个主题 · 点「打开」回到素材库</span>
            </div>
            <div className="wb-dl-rows">
              {downloadedThemes.map(({ theme, cover }) => (
                <DownloadedRow
                  key={theme.slug}
                  theme={theme}
                  cover={cover}
                  onOpen={() => openLibrary(from, theme.slug)}
                />
              ))}
            </div>
          </section>
        ) : null}

        <p className="wb-dl-footnote">
          内置主题随应用提供，不占用下载体积；下载主题的原图保存在本机，换设备或清理浏览器数据后需要重新下载。
        </p>
      </main>

      {toast ? <div className="wb-dl-toast">{toast}</div> : null}
    </div>
  );
}
