import type { CatalogPackIndex } from "./handbookCatalog.index.generated";

/**
 * 目录索引里的搜索文本注册表。
 *
 * 索引本身随素材册页面 chunk 一起加载；这里只做 slug → 搜索文本的映射，
 * 让完整目录（打开包详情时才加载）也能复用同一份搜索文本。
 */
let searchTextBySlug = new Map<string, string>();

export function registerCatalogSearch(index: readonly CatalogPackIndex[]): void {
  searchTextBySlug = new Map(index.map((item) => [item.slug, item.searchText]));
}

export function catalogSearchTextOf(slug: string | null | undefined): string | undefined {
  return slug ? searchTextBySlug.get(slug) : undefined;
}
