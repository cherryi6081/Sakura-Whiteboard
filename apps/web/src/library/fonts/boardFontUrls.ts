/**
 * 画板级字体地址（纯字符串处理，便于单测）。
 *
 * 账号收藏的字体走 `/api/library/fonts/...`，要求字体已「添加到账号」；
 * 别人保存的板 / 旧快照还需要一种「只为显示」的读取方式，因此服务端另开了
 * `/api/boards/:id/fonts/...`：能读这块板、且字体确实被这块板使用即可取字形，
 * 不写入账号，也不占 20 款上限。
 */
import type { LibraryFont, LibraryFontFile } from "@whiteboard/shared";

export function boardFontFileUrl(boardId: string, slug: string, fileName: string): string {
  return `/api/boards/${encodeURIComponent(boardId)}/fonts/${encodeURIComponent(slug)}/files/${encodeURIComponent(fileName)}`;
}

/** 把目录条目的账号地址替换成板级地址；family / metrics 等渲染信息保持不变 */
export function withBoardFontUris(font: LibraryFont, boardId: string): LibraryFont {
  return {
    ...font,
    files: font.files.map(
      (file: LibraryFontFile): LibraryFontFile => ({
        ...file,
        uri: boardFontFileUrl(boardId, font.slug, file.name),
      }),
    ),
  };
}
