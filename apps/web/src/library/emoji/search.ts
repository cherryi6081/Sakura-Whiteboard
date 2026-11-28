/** 表情包搜索：主题别名、原文件夹、原路径、序号、标签、格式都参与匹配。 */
import { listThemes } from "./themes";
import type { EmojiAsset, EmojiTheme } from "./types";

export type EmojiSearchResult = {
  themes: EmojiTheme[];
  assets: EmojiAsset[];
  totalAssets: number;
};

const pad = (seq: number) => String(seq).padStart(3, "0");

/** 每条素材/主题的搜索文本只拼一次；对象引用稳定，WeakMap 不会阻止回收 */
const themeTextCache = new WeakMap<EmojiTheme, string>();
const assetTextCache = new WeakMap<EmojiAsset, string>();

function themeTextOf(theme: EmojiTheme): string {
  const cached = themeTextCache.get(theme);
  if (cached !== undefined) return cached;
  const text = [
    theme.label,
    theme.short,
    theme.slug,
    theme.folder,
    theme.guide,
    theme.guideLong,
    theme.packId,
    theme.tags.join(" "),
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
  themeTextCache.set(theme, text);
  return text;
}

function assetTextOf(asset: EmojiAsset): string {
  const cached = assetTextCache.get(asset);
  if (cached !== undefined) return cached;
  const text = [
    asset.id,
    asset.name,
    asset.shortName,
    asset.topicLabel,
    asset.topic,
    asset.sourcePath,
    asset.format,
    pad(asset.seq),
    String(asset.seq),
    asset.tags.join(" "),
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
  assetTextCache.set(asset, text);
  return text;
}

export function searchEmoji(query: string): EmojiSearchResult {
  const q = query.trim().toLowerCase();
  if (!q) return { themes: [], assets: [], totalAssets: 0 };

  const themes = listThemes();
  const folderOf = new Map(themes.map((theme) => [theme.slug, theme.folder]));
  const themeHits: EmojiTheme[] = [];
  const assetHits: EmojiAsset[] = [];

  for (const theme of themes) {
    if (themeTextOf(theme).includes(q)) themeHits.push(theme);
    for (const asset of theme.assets) {
      // 同主题文件夹名放在资产缓存外，避免主题改名后缓存失效
      const folder = folderOf.get(asset.topic) ?? "";
      const text = `${assetTextOf(asset)}\n${folder.toLowerCase()}`;
      if (text.includes(q)) assetHits.push(asset);
    }
  }

  return { themes: themeHits, assets: assetHits, totalAssets: assetHits.length };
}
