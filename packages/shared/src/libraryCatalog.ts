/**
 * 素材库目录项白名单（2026-11-29 / 2026-12-01 / 2026-12-04 / 2026-12-05 / 2026-12-07 / 2026-12-13 / 2026-12-15 批次）。
 *
 * 与 `apps/web/src/library/emoji/handbookCatalog.generated.ts` 的 slug 保持一致：
 * 服务端只接受这些 slug，避免客户端把任意字符串写进账号素材库。
 */
export const LIBRARY_CATALOG_SLUGS = [
  'bread-friends',
  'cozy-home',
  'xmas-newyear',
  'korean-grocery',
  'summer-slices',
  'korean-memo',
  'korean-pixel-quote',
  'warm-pieces',
  'fancy-stamps',
  'chubby-bear',
  'jirai-pixel',
  'lace-ribbon-borders',
  'music-ui-icons',
  'retro-torn-paper',
  'jp-text-effects',
  'cartoon-frames',
  'ribbon-bows',
  'french-cards',
  'lace-doily',
  'christmas-backgrounds-frames',
  'christmas-palette-01',
  'christmas-palette-02',
  'christmas-palette-03',
  'christmas-palette-04',
  'christmas-palette-05',
  'christmas-palette-06',
  'christmas-palette-07',
  'christmas-palette-08',
  'christmas-elements',
  'bakery-food-cuts',
  'christmas-florals',
  'plaid-floral-wallpaper',
  'cartoon-handdrawn-cuts',
  'gothic-lineart',
  'viewfinder-frames',
  'ballet-vector-cuts',
  'purple-background-textures',
  'pink-laser-heart-frames',
  'dreamy-pastoral-decor',
  'fresh-plaid-backgrounds',
  'retro-collage-lace',
  'lace-patterns',
  'gothic-ornament-frames',
  'lace-ribbon-frames',
  'forest-plant-cuts',
  'retro-paper-collage',
  'binders-and-folders',
  'papers-and-pages',
  'notes-and-documents',
  'envelopes-and-stamps',
  'tape-and-details',
  'lace',
  'quotes',
  'jili-1-3',
  'l330',
  'larme-my-melody',
  'monamhee-friends-life',
  'zanmang-loopy-ver10',
  'sylvanian-cutout-2',
  'pastel-3d-objects',
  'awai-blue-stickers',
  'melody-pink-stickers',
  'angel-blue-icons',
  'rainbow-tape-strips',
  'sweet-dessert-cafe',
  'dog-lies-down',
  'chuguming-pink',
  'meomeo-couple-6',
  'k1502',
  'mini-opanchu-usagi',
  'soft-fluffy-fairy',
  'ttyottyo-four-cut',
  'l1054',
  'l478',
  'jirai-neon-icons',
  'youyou-family',
  'sylvanian-static-collection',
  'mini-chubby-rabbit-bbanggle',
  'flap-flap-bunny',
  'moving-fuwamochi-usachan',
  'love-death',
  'newjeans',
  'hyaluronic-duck',
  // 2026-12-09 从 12-7 补导入的十二个表情包
  'normal-life-badduk-2',
  'teeny-tiny-mini-kedaengee-2',
  'the-quirky-seal',
  'hamster-dazzling-moves',
  'teeny-tiny-hamster',
  'alien-or-cat',
  'hello-frog-7',
  'potato-puppy-gamja-2',
  'the-little-cat-salon',
  'moving-ddiringguri',
  'tuktakpotato-2',
  'esther-bunny-little',
  'tangyi-white-border',
  'xiaomeng-white-border',
  'timo-cream-doodles',
  'tsuki-white-border',
  'chestnut-mini-icons',
  'sweet-pastel-doodles',
  'sweet-white-border',
  'cinnamoroll-white-border',
  'cinnamoroll-colored',
  'white-border-batch-1',
  'white-border-batch-3',
  'white-border-batch-5',
  'sanrio-white-border',
  'materials-vol-5',
  'paolu-icons-2',
  'paolu-icons-3',
  'paolu-icons-6',
  // 2026-12-13 从 12-13 表情包导入的六个表情包
  'my-mom-is-the-best-daughter',
  'mochinyami-friends-graffiti',
  'sugar-cubs-love',
  'l1132',
  'l1168',
  'tomogames-yukkuri-3',
  // 2026-12-13 从 12-13 手帐素材导入的六个手账素材包
  'cat-hand-gestures',
  'color-pop-alphabet',
  'splash-watercolor-deco',
  'sanrio-pitatto-friends',
  'l1156',
  'miffy-daily-onomatopoeia',
  // 2026-12-15 从 12-15 表情包导入的六个表情包
  'k2024',
  'office-cat-nana',
  'l1181',
  'slightly-surreal-sanrio',
  'animated-dog-emoji',
  'fuwamochi-usachan',
] as const;

export type LibraryCatalogSlug = (typeof LIBRARY_CATALOG_SLUGS)[number];

export function isLibraryCatalogSlug(value: string): value is LibraryCatalogSlug {
  return (LIBRARY_CATALOG_SLUGS as readonly string[]).includes(value);
}

/**
 * 用户公开包在素材库里的 slug：`pub.<pack uuid>`。
 *
 * 与目录项共用一套「已添加」记录，因此需要前缀区分；id 只允许 UUID
 * 形状，避免客户端把任意字符串塞进收藏表。
 */
export const PUBLISHED_LIBRARY_SLUG_PREFIX = 'pub.';

const PUBLISHED_SLUG = /^pub\.([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

export function publishedLibrarySlugOf(packId: string): string {
  return `${PUBLISHED_LIBRARY_SLUG_PREFIX}${packId}`;
}

/** `pub.<uuid>` → uuid；不是公开包 slug 时返回 null。 */
export function libraryPackIdOfSlug(value: string): string | null {
  return PUBLISHED_SLUG.exec(value)?.[1] ?? null;
}

