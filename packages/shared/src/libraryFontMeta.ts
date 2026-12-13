/**
 * 字体目录的「轻量元数据」：常量与类型。
 *
 * 与 `libraryFonts.ts` 拆开的原因是打包边界：素材册只需要这里的计数上限与类型，
 * 不应为了一个 `MAX_LIBRARY_FONTS` 把 990KB 的 `LIBRARY_FONTS` 拖进页面 chunk。
 * 数据本身仍以 `libraryFonts.ts` 为唯一真源（`scripts/fonts/publish_fonts.mjs` 生成）。
 */

export const LIBRARY_FONT_CATEGORIES = ["sans", "serif", "hand", "display", "mono"] as const;

/** 账号最多同时添加的字体数；前后端共用，避免上限口径漂移 */
export const MAX_LIBRARY_FONTS = 20;

export type LibraryFontCategory = (typeof LIBRARY_FONT_CATEGORIES)[number];

/** 一个可加载的字体文件；同一 family 可有多份（不同字重/字形/字符集） */
export type LibraryFontFile = {
  /** 存储里的文件名（`<chunk>-<sha256>.woff2`），服务端据此校验并拼存储 key */
  name: string;
  /** 字体文件地址，通常是站内受保护接口 */
  uri: string;
  weight?: string;
  style?: string;
  unicodeRange?: string;
  /** 该分块字节数 */
  bytes?: number;
};

/** 与 Excalidraw `FontMetadata.metrics` 对齐，用于文本换行与垂直定位 */
export type LibraryFontMetrics = {
  /** 实测来源字体存在 256 / 512 / 800 / 950 等值，不能再限定为 1000|1024|2048 */
  unitsPerEm: number;
  ascender: number;
  descender: number;
  lineHeight: number;
};

export type LibraryFont = {
  /** 稳定 slug，服务端白名单与账号收藏都用它 */
  slug: string;
  /** Excalidraw 字体数字 id（10000 起，stepper 分配，永不复用） */
  excalidrawId: number;
  /** 展示名 */
  name: string;
  /** CSS font-family / Excalidraw family 名 */
  family: string;
  category: LibraryFontCategory;
  /** 可用字重 / 字形，如 Regular、Bold */
  styles: string[];
  /** 预览文案；缺省用「Aa 樱 0123」 */
  sample?: string;
  /** 文件格式描述，如 TTF / OTF / WOFF2 */
  formats: string;
  bytes: number;
  /** 卡片预览图（站内静态资源）；缺失时回退展示字体名 */
  preview?: string;
  files: readonly LibraryFontFile[];
  metrics: LibraryFontMetrics;
  /** 可追溯来源（原文件名 / TTC face），便于日后核对授权 */
  source?: string;
  /** 源字体文件 sha256，用于跨批次去重与 slug 冲突判定 */
  sourceSha256?: string;
};

/** 自定义字体数字 id 的起点；内置字体（1..9、100、1000）永远小于它 */
export const LIBRARY_FONT_ID_MIN = 10000;

/** 场景里实际用到的字体：`id` 是元素 `fontFamily` 的值，`slug` 是账号收藏/存储的稳定键 */
export type SceneFontRef = { id: number; slug: string };
