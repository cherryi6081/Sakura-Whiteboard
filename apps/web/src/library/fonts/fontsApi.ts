import { request } from "../../auth/authApi";

export type LibraryFontScope = "user" | "guest" | "none";

export type LibraryFontItem = {
  slug: string;
  addedAt: string;
};

export type LibraryFontsPayload = {
  scope: LibraryFontScope;
  items: LibraryFontItem[];
  /** 游客记录的最早到期时间；登录用户为 null */
  expiresAt: string | null;
};

export type LibraryFontMutation = {
  scope: LibraryFontScope;
  added?: boolean;
  removed?: boolean;
  addedAt?: string | null;
  expiresAt?: string | null;
};

/** 「一键补齐」的批量安装结果；`blocked` 是因账号上限未安装的 slug */
export type LibraryFontBatchPayload = {
  scope: LibraryFontScope;
  installed: LibraryFontItem[];
  already: string[];
  blocked: string[];
  limit: number;
  used: number;
  remaining: number;
  expiresAt: string | null;
};

export function fetchLibraryFonts() {
  return request<LibraryFontsPayload>("/api/library/fonts");
}

export function addLibraryFontsBatch(slugs: string[]) {
  return request<LibraryFontBatchPayload>("/api/library/fonts/batch", {
    method: "POST",
    body: JSON.stringify({ slugs }),
  });
}

export function addLibraryFont(slug: string) {
  return request<LibraryFontMutation>(`/api/library/fonts/${encodeURIComponent(slug)}`, {
    method: "POST",
  });
}

export function removeLibraryFont(slug: string) {
  return request<LibraryFontMutation>(`/api/library/fonts/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}
