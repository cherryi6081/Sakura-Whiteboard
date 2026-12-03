/**
 * 素材库概览统计（按类别拆分）。
 *
 * 「表情包」= 最初六个内置主题 + 本地导入；
 * 「手账素材」= 三个内置手账包（粉色心跳 / 漫画音效 / 透明水晶）+ 三批手账
 * （漫画眼特写 / 厨猫贴纸 / 复古女仆）。两者互斥，同一主题只计一次。
 */
import { getExtraThemes } from "./registry";
import { formatMB, isHandbookCategoryTheme, listThemes } from "./themes";

export function packStats() {
  const themes = listThemes();
  const handbookThemes = themes.filter(isHandbookCategoryTheme);
  const emojiThemes = themes.filter((theme) => !isHandbookCategoryTheme(theme));
  const extras = getExtraThemes();
  const bundled = emojiThemes.filter((theme) => theme.packId?.startsWith("bundle.")).length;
  // 手账批次也写在 extras 里，但已归入「手账素材」，不能算作表情包的导入项
  const imported = extras.filter((theme) => !isHandbookCategoryTheme(theme)).length;
  return {
    totalThemes: themes.length,
    emojiThemes: emojiThemes.length,
    handbookThemes: handbookThemes.length,
    emojiBuiltin: emojiThemes.filter((theme) => theme.source === "builtin").length,
    bundled,
    imported,
    emojiAssets: emojiThemes.reduce((sum, theme) => sum + theme.count, 0),
    handbookAssets: handbookThemes.reduce((sum, theme) => sum + theme.count, 0),
    totalAssets: themes.reduce((sum, theme) => sum + theme.count, 0),
    totalBytes: themes.reduce((sum, theme) => sum + theme.bytes, 0),
  };
}

export { formatMB };
