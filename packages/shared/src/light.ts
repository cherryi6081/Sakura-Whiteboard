/**
 * 轻量入口：只导出通用常量、类型与纯函数，**不含** `LIBRARY_FONTS`（约 990KB）。
 *
 * 素材册、画板列表这类页面只需要 `MAX_LIBRARY_FONTS`、`libraryPackIdOfSlug`
 * 这样的小工具；从 `@whiteboard/shared/light` 引用，可避免为一个常量把整份
 * 字体目录并进页面 chunk（数据仍走 `@whiteboard/shared` 的 `libraryFonts`）。
 */
export * from './libraryFontMeta.js';
export * from './libraryCatalog.js';
