/**
 * 手账素材类别的唯一白名单。
 *
 * 内置三包（粉色心跳 / 漫画音效 / 透明水晶）与 2026-11-28 登记的三批下载手账
 * （漫画眼特写 / 厨猫贴纸 / 复古女仆）都算手账素材；其余内置主题才是表情包。
 * 这里不依赖 registry / localStorage，页面数据层与测试都可以安全引用。
 *
 * 目录项的分类判断放在 `handbookCatalog.ts`（CONFIG 就是完整 slug 清单），
 * 避免为了拿 slug 列表把 4MB 的生成目录静态引进入口 bundle。
 */
import { HANDBOOK_THEMES } from "./handbook.generated";
import { isCatalogHandbookSlug } from "./handbookCatalog";

const BUILTIN_HANDBOOK_SLUGS = ["pink", "manga", "crystal"] as const;

const HANDBOOK_THEME_SLUGS = new Set<string>([
  ...BUILTIN_HANDBOOK_SLUGS,
  ...HANDBOOK_THEMES.map((seed) => seed.slug),
]);

export function isHandbookCategorySlug(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return HANDBOOK_THEME_SLUGS.has(slug) || isCatalogHandbookSlug(slug);
}
