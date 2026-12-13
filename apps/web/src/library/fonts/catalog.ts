/**
 * 素材册「字体素材」分类的展示元数据。
 *
 * 字体条目与 slug 白名单以 `@whiteboard/shared` 的 `LIBRARY_FONTS` 为唯一真源，
 * 但那份数据约 990KB，**不在本模块**引用：这里只保留分类条、筛选函数与类型，
 * 条目数组由 `fontItems.ts` 提供并按需加载，首帧计数读 `fontCount.generated`。
 */
import type { LibraryFont, LibraryFontCategory } from "@whiteboard/shared";

export type FontCategory = LibraryFontCategory;
export type FontScope = "all" | FontCategory;

export type FontItem = LibraryFont & {
  /** 页面内稳定 id，直接复用 slug */
  id: string;
};

export const FONT_CATEGORY_LABEL: Record<FontCategory, string> = {
  sans: "无衬线",
  serif: "衬线",
  hand: "手写体",
  display: "展示体",
  mono: "等宽",
};

/** 分类条（唯一真源）；「全部」与素材册一样固定在第一项 */
export const FONT_CATEGORIES: Array<{ id: FontScope; label: string }> = [
  { id: "all", label: "全部字体" },
  { id: "sans", label: FONT_CATEGORY_LABEL.sans },
  { id: "serif", label: FONT_CATEGORY_LABEL.serif },
  { id: "hand", label: FONT_CATEGORY_LABEL.hand },
  { id: "display", label: FONT_CATEGORY_LABEL.display },
  { id: "mono", label: FONT_CATEGORY_LABEL.mono },
];

export function countFonts(fonts: readonly FontItem[], scope: FontScope): number {
  return scope === "all" ? fonts.length : fonts.filter((font) => font.category === scope).length;
}

function fontText(font: FontItem): string {
  return [
    font.name,
    font.family,
    FONT_CATEGORY_LABEL[font.category],
    font.styles.join(" "),
    font.formats,
    font.sample ?? "",
  ]
    .join("\n")
    .toLowerCase();
}

/** 分类与搜索都只筛字体项，不改变顺序 */
export function filterFonts(
  fonts: readonly FontItem[],
  scope: FontScope,
  query: string,
): FontItem[] {
  const q = query.trim().toLowerCase();
  return fonts
    .filter((font) => scope === "all" || font.category === scope)
    .filter((font) => !q || fontText(font).includes(q));
}
