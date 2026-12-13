/**
 * 字体目录的完整条目（`@whiteboard/shared` 的 `LIBRARY_FONTS` 映射而来）。
 *
 * 这份数据源码约 990KB，压缩后仍有 ~100KB：素材册首帧只需要计数
 * （见 `fontCount.generated.ts`），卡片数据在首帧后由 `LibraryPage` 动态 import；
 * 画板侧由 `excalidrawFonts` 静态引用——画板本来就要按需注册字体。
 */
import { LIBRARY_FONTS } from "@whiteboard/shared";
import type { FontItem } from "./catalog";

export const FONTS: FontItem[] = LIBRARY_FONTS.map((font) => ({ ...font, id: font.slug }));
