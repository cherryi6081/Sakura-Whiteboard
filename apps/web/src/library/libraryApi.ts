import { request } from "../auth/authApi";

export type LibraryThemeScope = "user" | "guest" | "none";

export type LibraryThemeItem = {
  slug: string;
  addedAt: string;
};

export type LibraryThemesPayload = {
  scope: LibraryThemeScope;
  items: LibraryThemeItem[];
  /** 游客记录的最早到期时间；登录用户为 null */
  expiresAt: string | null;
};

export type LibraryThemeMutation = {
  scope: LibraryThemeScope;
  added?: boolean;
  removed?: boolean;
  addedAt?: string | null;
  expiresAt?: string | null;
};

export function fetchLibraryThemes() {
  return request<LibraryThemesPayload>("/api/library/themes");
}

export function addLibraryTheme(slug: string) {
  return request<LibraryThemeMutation>(`/api/library/themes/${encodeURIComponent(slug)}`, {
    method: "POST",
  });
}

export function removeLibraryTheme(slug: string) {
  return request<LibraryThemeMutation>(`/api/library/themes/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}
