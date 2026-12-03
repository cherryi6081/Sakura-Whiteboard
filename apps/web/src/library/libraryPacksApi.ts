/**
 * 用户公开素材包的 REST 客户端。
 *
 * 与内置目录项区分：公开包的原图上传到服务端存储，列表/计数/上下线
 * 全部以 `/api/library/packs` 返回为准，前端不做本地假状态。
 */
import { request, type ApiResult } from "../auth/authApi";

export type LibraryPackAsset = {
  seq: number;
  name: string;
  shortName: string;
  sourceFile: string;
  format: "png" | "gif" | "webp" | "jpg";
  width: number;
  height: number;
  bytes: number;
  hash: string;
  frames: number;
  durationMs: number;
  animated: boolean;
  uploaded: boolean;
  url: string;
};

export type PublishedLibraryPack = {
  id: string;
  /** `pub.<uuid>`，与目录项共用「已添加」记录 */
  slug: string;
  localSlug: string;
  title: string;
  author: string;
  description: string;
  kind: "emoji" | "sticker";
  tags: string[];
  formats: string;
  animated: boolean;
  count: number;
  bytes: number;
  addCount: number;
  status: "draft" | "published" | "unlisted";
  mine: boolean;
  publishedAt: string | null;
  updatedAt: string;
  assets: LibraryPackAsset[];
};

export type CreateLibraryPackInput = {
  localSlug: string;
  title: string;
  description: string;
  tags: string[];
  kind: "emoji" | "sticker";
  formats: string;
  animated: boolean;
  assetCount: number;
};

export async function fetchLibraryPacks(): Promise<ApiResult<{ packs: PublishedLibraryPack[] }>> {
  return request<{ packs: PublishedLibraryPack[] }>("/api/library/packs");
}

export async function fetchMyLibraryPacks(): Promise<ApiResult<{ packs: PublishedLibraryPack[] }>> {
  return request<{ packs: PublishedLibraryPack[] }>("/api/library/packs/mine");
}

export function createLibraryPack(
  input: CreateLibraryPackInput,
): Promise<ApiResult<{ pack: PublishedLibraryPack }>> {
  return request<{ pack: PublishedLibraryPack }>("/api/library/packs", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function setLibraryPackStatus(
  id: string,
  status: "published" | "unlisted",
): Promise<ApiResult<{ pack: PublishedLibraryPack }>> {
  return request<{ pack: PublishedLibraryPack }>(`/api/library/packs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteLibraryPack(id: string): Promise<ApiResult<{ deleted: true }>> {
  return request<{ deleted: true }>(`/api/library/packs/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/** 上传单张原图；body 是二进制，元数据放 query。 */
export async function uploadLibraryPackAsset(
  packId: string,
  seq: number,
  blob: Blob,
  meta: { name: string; shortName: string; sourceFile: string; hash: string; frames: number; durationMs: number },
): Promise<void> {
  const params = new URLSearchParams({
    name: meta.name,
    shortName: meta.shortName,
    sourceFile: meta.sourceFile,
    hash: meta.hash,
    frames: String(meta.frames),
    durationMs: String(meta.durationMs),
  });
  const res = await fetch(
    `/api/library/packs/${encodeURIComponent(packId)}/assets/${seq}?${params.toString()}`,
    {
      method: "PUT",
      credentials: "same-origin",
      headers: {
        "content-type": blob.type || "application/octet-stream",
        "x-wb-upload": "1",
      },
      body: blob,
    },
  );
  if (!res.ok) {
    let message = `上传失败（${res.status}）`;
    try {
      const body = (await res.json()) as { error?: { message?: string } };
      message = body.error?.message ?? message;
    } catch {
      // 非 JSON 错误体按状态码提示
    }
    throw new Error(message);
  }
}
