/**
 * 手账素材类别的唯一白名单。
 *
 * 内置三包（粉色心跳 / 漫画音效 / 透明水晶）与 2026-11-28 登记的三批下载手账
 * （漫画眼特写 / 厨猫贴纸 / 复古女仆）都算手账素材；其余内置主题才是表情包。
 * 这里不依赖 registry / localStorage，页面数据层与测试都可以安全引用。
 */
import { HANDBOOK_THEMES } from "./handbook.generated";
import { CATALOG_THEMES } from "./handbookCatalog.generated";

const BUILTIN_HANDBOOK_SLUGS = ["pink", "manga", "crystal"] as const;

/** 表情包批次：目录项里这些是表情包，其余目录项仍归手账素材。 */
const CATALOG_EMOJI_SLUGS = new Set([
  "jili-1-3",
  "l330",
  "larme-my-melody",
  "monamhee-friends-life",
  "zanmang-loopy-ver10",
  "sylvanian-cutout-2",
  // 2026-12-07 从 12-6、12-7 导入的十八个表情包
  "dog-lies-down",
  "chuguming-pink",
  "meomeo-couple-6",
  "k1502",
  "mini-opanchu-usagi",
  "soft-fluffy-fairy",
  "ttyottyo-four-cut",
  "l1054",
  "l478",
  "jirai-neon-icons",
  "youyou-family",
  "sylvanian-static-collection",
  "mini-chubby-rabbit-bbanggle",
  "flap-flap-bunny",
  "moving-fuwamochi-usachan",
  "love-death",
  "newjeans",
  "hyaluronic-duck",
  // 2026-12-09 从 12-7 补导入的十二个表情包
  "normal-life-badduk-2",
  "teeny-tiny-mini-kedaengee-2",
  "the-quirky-seal",
  "hamster-dazzling-moves",
  "teeny-tiny-hamster",
  "alien-or-cat",
  "hello-frog-7",
  "potato-puppy-gamja-2",
  "the-little-cat-salon",
  "moving-ddiringguri",
  "tuktakpotato-2",
  "esther-bunny-little",
]);

const HANDBOOK_THEME_SLUGS = new Set<string>([
  ...BUILTIN_HANDBOOK_SLUGS,
  ...HANDBOOK_THEMES.map((seed) => seed.slug),
  // 2026-11-29 / 2026-12-01 导入的目录项：添加后同样落在画板侧栏的「手账素材」下
  // 2026-12-09 从「素材在这里」导入的十八个白边素材包未列入表情包白名单，同样归入手账素材
  ...CATALOG_THEMES.map((seed) => seed.slug).filter((slug) => !CATALOG_EMOJI_SLUGS.has(slug)),
]);

export function isHandbookCategorySlug(slug: string | null | undefined): boolean {
  return Boolean(slug && HANDBOOK_THEME_SLUGS.has(slug));
}
