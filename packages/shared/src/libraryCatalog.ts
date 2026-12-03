/**
 * 素材库目录项白名单（2026-11-29 / 2026-12-01 批次）。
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

