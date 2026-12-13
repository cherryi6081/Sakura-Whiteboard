/**
 * 素材册首屏聚合接口的 REST 客户端。
 *
 * 一次往返拿齐「已添加的目录项 / 公开包 / 我的包 / 已添加字体」，
 * 返回结构与各自单独接口一致，直接交给对应 store 应用。
 */
import { request } from "../auth/authApi";
import type { LibraryThemesPayload } from "./libraryApi";
import type { LibraryFontsPayload } from "./fonts/fontsApi";
import type { PublishedLibraryPack } from "./libraryPacksApi";

export type LibraryBootstrapPayload = {
  themes: LibraryThemesPayload;
  fonts: LibraryFontsPayload;
  packs: PublishedLibraryPack[];
  mine: PublishedLibraryPack[];
};

export function fetchLibraryBootstrap() {
  return request<LibraryBootstrapPayload>("/api/library/bootstrap");
}
