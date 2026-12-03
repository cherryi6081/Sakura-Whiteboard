/**
 * 素材库主题总览页。
 *
 * 原先在这里下载的三个主题包（L423 / L445 / 透明水晶_30）已改为随应用内置，
 * 所以页面不再提供下载项，只展示全部主题、来源与占用，避免同一批图出现两份。
 */
import { useEffect, useMemo, useState } from "react";
import { formatMB, isHandbookCategoryTheme, listThemes } from "../emoji/themes";
import { packStats } from "../emoji/packs";
import { getExtraThemes, subscribeExtraThemes } from "../emoji/registry";
import { useEmojiThumb } from "../emoji/useEmojiThumb";
import type { EmojiTheme } from "../emoji/types";
import "./downloads.css";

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

function sourceLabelOf(theme: EmojiTheme): string {
  // 六个手账主题都随应用内置，来源统一标「内置」，不再区分下载/手账批次
  if (theme.source === "builtin" || isHandbookCategoryTheme(theme)) return "内置";
  return theme.source === "download" ? "下载" : "导入";
}

function sourceModifierOf(theme: EmojiTheme): string {
  if (theme.source === "builtin" || isHandbookCategoryTheme(theme)) return "builtin";
  return theme.source === "download" ? "download" : "import";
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

function ThemeRow({ theme, onOpen }: { theme: EmojiTheme; onOpen: () => void }) {
  return (
    <div className="wb-dl-row">
      <span className="wb-dl-row__cover">
        {theme.cover ? (
          <img src={`${base}${theme.cover}`} alt="" draggable={false} />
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
      <span className={`wb-dl-pill wb-dl-pill--${sourceModifierOf(theme)}`}>{sourceLabelOf(theme)}</span>
      <button type="button" className="wb-dl-row__go" onClick={onOpen}>
        打开
      </button>
    </div>
  );
}

export function DownloadsPage({ from }: Props) {
  const [extras, setExtras] = useState<EmojiTheme[]>(() => getExtraThemes());

  useEffect(() => subscribeExtraThemes(() => setExtras(getExtraThemes())), []);

  const themes = useMemo(() => listThemes(), [extras]);
  const stats = useMemo(() => packStats(), [extras]);

  return (
    <div className="wb-dl-page">
      <header className="wb-dl-topbar">
        <button type="button" className="wb-dl-back" onClick={() => openLibrary(from)}>
          <span aria-hidden>←</span> 返回素材库
        </button>
        <span className="wb-dl-crumb">
          素材库<span>/</span>主题总览
        </span>
        <span className="wb-dl-topnote">全部主题已内置，可下载 0 个</span>
      </header>

      <main className="wb-dl-main">
        <section className="wb-dl-hero">
          <span className="wb-dl-eyebrow">素材库</span>
          <h1>主题总览</h1>
          <p>
            所有主题都已随应用提供，并按类别归位：表情包 {stats.emojiThemes} 个内置主题，
            手账素材 {stats.handbookThemes} 个（粉色心跳 / 漫画音效 / 透明水晶，以及漫画眼特写 /
            厨猫贴纸 / 复古女仆）。原图和缩略图按需缓存在本机 IndexedDB，素材库列表只保留元数据。
          </p>
        </section>

        <section className="wb-dl-stats" aria-label="素材库概览">
          <div className="wb-dl-stat">
            <span>主题总数</span>
            <b>{stats.totalThemes}</b>
            <em>
              {stats.emojiThemes} 个表情包 + {stats.handbookThemes} 个手账素材
            </em>
          </div>
          <div className="wb-dl-stat">
            <span>表情包</span>
            <b>{stats.emojiThemes}</b>
            <em>
              {stats.emojiBuiltin} 个内置
              {stats.bundled ? ` + ${stats.bundled} 个手账批次` : ""}
              {stats.imported ? ` + ${stats.imported} 个导入` : ""}
            </em>
          </div>
          <div className="wb-dl-stat">
            <span>手账素材</span>
            <b>{stats.handbookThemes}</b>
            <em>内置手账包 + 三批手账</em>
          </div>
          <div className="wb-dl-stat">
            <span>可下载</span>
            <b>0</b>
            <em>{formatMB(stats.totalBytes, 1)} 原图随应用提供</em>
          </div>
        </section>

        <section className="wb-dl-section" aria-label="全部主题">
          <div className="wb-dl-section__head">
            <h2>全部主题</h2>
            <span>{stats.totalThemes} 个主题 · 点「打开」回到素材库</span>
          </div>
          <div className="wb-dl-rows">
            {themes.map((theme) => (
              <ThemeRow key={theme.slug} theme={theme} onOpen={() => openLibrary(from, theme.slug)} />
            ))}
          </div>
        </section>

        <p className="wb-dl-footnote">
          内置主题随应用提供，不占用下载体积；导入主题的原图保存在本机，换设备或清理浏览器数据后需要重新导入。
        </p>
      </main>
    </div>
  );
}
