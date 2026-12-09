/**
 * 异步导出任务的客户端 API 与本地记录。
 *
 * 任务 id 存在 localStorage 里，用户提交后可以离开页面；回来时凭 id 继续轮询，
 * 完成即可下载。记录按板隔离，最多保留最近 3 条。
 */

export type ExportJobFormat = "pdf" | "pptx";
export type ExportJobScope = "canvas" | "frames";
export type ExportJobStatus = "queued" | "running" | "succeeded" | "failed";

export type ExportJobView = {
  id: string;
  boardId: string;
  format: ExportJobFormat;
  scope: ExportJobScope;
  status: ExportJobStatus;
  progress: number;
  pageCount: number;
  fileName: string;
  mimeType: string;
  size: number | null;
  error: { code: string; message: string } | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  downloadUrl: string | null;
};

type JobEnvelope = { job: ExportJobView };

export type CreateExportJobResult =
  | { ok: true; job: ExportJobView }
  | { ok: false; status: number; code: string; message?: string; retryAfterSeconds?: number };

export type FetchExportJobResult =
  | { ok: true; job: ExportJobView }
  | { ok: false; status: number; code: string };

function parseError(payload: unknown): { code?: string; message?: string } {
  const error = (payload as { error?: { code?: string; message?: string } } | null)?.error;
  return { code: error?.code, message: error?.message };
}

/** 提交一个 WBEX 载荷；服务端立即返回 202 + 任务。 */
export async function createExportJob(boardId: string, payload: Blob): Promise<CreateExportJobResult> {
  try {
    const response = await fetch(`/api/boards/${encodeURIComponent(boardId)}/exports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-wb-export",
        // 与 PDF 导出/图片上传同一套 CSRF 口径
        "x-wb-export": "1",
      },
      body: payload,
      credentials: "same-origin",
    });
    const text = await response.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!response.ok) {
      const retryAfter = Number(response.headers.get("retry-after"));
      return {
        ok: false,
        status: response.status,
        code: parseError(body).code ?? `HTTP_${response.status}`,
        message: parseError(body).message,
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
      };
    }
    const job = (body as JobEnvelope | null)?.job;
    if (!job) return { ok: false, status: response.status, code: "INVALID_RESPONSE", message: "导出任务创建失败" };
    return { ok: true, job };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      code: err instanceof Error ? err.name : "NETWORK_ERROR",
      message: "网络异常，导出任务未提交",
    };
  }
}

export async function fetchExportJob(boardId: string, jobId: string): Promise<FetchExportJobResult> {
  try {
    const response = await fetch(
      `/api/boards/${encodeURIComponent(boardId)}/exports/${encodeURIComponent(jobId)}`,
      { method: "GET", credentials: "same-origin", headers: { accept: "application/json" } },
    );
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as unknown;
      return {
        ok: false,
        status: response.status,
        code: parseError(body).code ?? `HTTP_${response.status}`,
      };
    }
    const body = (await response.json()) as JobEnvelope;
    return { ok: true, job: body.job };
  } catch (err) {
    return { ok: false, status: 0, code: err instanceof Error ? err.name : "NETWORK_ERROR" };
  }
}

export function exportJobFileUrl(boardId: string, jobId: string): string {
  return `/api/boards/${encodeURIComponent(boardId)}/exports/${encodeURIComponent(jobId)}/file`;
}

/** 下载结果；失败返回 false，由 UI 保留任务卡片让用户重试。 */
export async function downloadExportJobFile(boardId: string, job: ExportJobView): Promise<boolean> {
  try {
    const response = await fetch(exportJobFileUrl(boardId, job.id), {
      method: "GET",
      credentials: "same-origin",
    });
    if (!response.ok) return false;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = job.fileName;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return true;
  } catch {
    return false;
  }
}

const STORAGE_PREFIX = "wb:export-jobs:";
const MAX_REMEMBERED = 3;

function storageKey(boardId: string): string {
  return `${STORAGE_PREFIX}${boardId}`;
}

export function readExportJobs(boardId: string): ExportJobView[] {
  try {
    const raw = window.localStorage.getItem(storageKey(boardId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ExportJobView => Boolean(item && typeof item === "object" && "id" in item));
  } catch {
    return [];
  }
}

export function readLatestExportJob(boardId: string): ExportJobView | null {
  return readExportJobs(boardId)[0] ?? null;
}

export function rememberExportJob(boardId: string, job: ExportJobView): void {
  try {
    const next = [job, ...readExportJobs(boardId).filter((item) => item.id !== job.id)].slice(
      0,
      MAX_REMEMBERED,
    );
    window.localStorage.setItem(storageKey(boardId), JSON.stringify(next));
  } catch {
    // localStorage 不可用（隐私模式 / 配额满）时退化为仅当前页面轮询
  }
}

export function forgetExportJob(boardId: string, jobId: string): void {
  try {
    const next = readExportJobs(boardId).filter((item) => item.id !== jobId);
    if (next.length === 0) window.localStorage.removeItem(storageKey(boardId));
    else window.localStorage.setItem(storageKey(boardId), JSON.stringify(next));
  } catch {
    // 忽略
  }
}

/** 任务卡片上的状态文案（纯函数，便于测试）。 */
export function exportJobLabel(job: ExportJobView): string {
  const pages = job.pageCount > 0 ? `${job.pageCount} 页` : "";
  if (job.status === "queued") return `已提交导出任务${pages ? `（${pages}）` : ""}`;
  if (job.status === "running") return `正在生成${pages ? `（${pages}）` : ""}`;
  if (job.status === "succeeded") return `导出完成${pages ? `（${pages}）` : ""}`;
  return "导出失败";
}
