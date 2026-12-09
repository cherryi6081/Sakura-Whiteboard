import { exportToBlob, exportToSvg } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { fetchAssetAsDataUrl } from "../canvas/assetApi";
import { canvasFileEntry, filesForStaticRender } from "../canvas/animatedGif";
import { createExportJob, type ExportJobView } from "./exportJobsApi";
import {
  EXPORT_MAX_IMAGES,
  EXPORT_MAX_PAGES,
  EXPORT_MAX_PIXELS_PER_IMAGE,
  EXPORT_PADDING,
  FALLBACK_TITLE,
  buildExportFileName,
  clampExportScale,
  estimateExportPixels,
  exportAppStateOf,
  liveSceneElements,
  missingImageFileIds,
  planExportPages,
  type ExportBackground,
  type ExportFormat,
  type ExportPagePlan,
  type ExportScope,
} from "./exportPlan";

/**
 * 白板导出（§13.3）。
 *
 * 口径（产品已确认）：
 * - 范围：整张画布（内容包围盒），不是可视区域；
 * - 背景：默认白底；透明背景为可选项（PNG / SVG），不替换默认行为；
 * - 游客与只读成员同样可导出 PNG / SVG（纯客户端行为）；
 * - PDF / PPTX 交服务端：小画布走同步 PDF 接口，大板 / 多 Frame 走异步导出任务；
 * - 异步任务提交后可离开页面，凭任务 id 轮询进度并在完成后下载；
 * - 库自带的 Export / SaveAsImage 菜单项已隐藏，统一从这个入口走。
 *
 * 文件名与取景等纯逻辑在 `exportPlan.ts`（可单测），这里只负责跑导出与下载。
 */

/** PDF 走服务端转换，请求体是 PNG 原始字节；与后端上限保持一致 */
const PDF_RASTER_SCALE = 2;

export type ExportOptions = {
  shareToken?: string | null;
  /** 只影响 PNG / SVG；PDF 页面始终白底（PDF 无页面级透明） */
  background?: ExportBackground;
  /** PDF / PPTX 必填：服务端导出接口按板校验权限 */
  boardId?: string;
  /** 覆盖 PDF 的栅格倍率（像素超限时前端引导改用 1 倍） */
  pdfScale?: number;
  /** 整张画布（默认）或按 Frame 一页一个（仅 PDF / PPTX） */
  scope?: ExportScope;
};

export type ExportOutcome =
  | { status: "ok"; fileName: string; /** 仍缺字节、导出可能少图的图片数 */ missingImages: number }
  | { status: "empty" }
  /** 服务端导出限流（429）：带上 Retry-After，UI 给出明确等待时间 */
  | { status: "rate_limited"; retryAfterSeconds: number }
  /** 服务端像素闸门（413 PIXEL_LIMIT_EXCEEDED）：提示改用 1 倍导出 */
  | { status: "pixel_limit"; message: string }
  /** 已提交异步任务：用户可离开页面，之后凭任务 id 轮询/下载 */
  | { status: "queued"; job: ExportJobView }
  | { status: "failed"; message?: string };

/** 服务端 PDF 接口的非 2xx 响应；429 / 像素超限单独识别用于提示 */
class PdfExportRequestError extends Error {
  constructor(
    readonly status: number,
    readonly retryAfterSeconds: number | null,
    readonly code: string | null = null,
    readonly serverMessage: string | null = null,
  ) {
    super(`pdf export failed: HTTP ${status}`);
  }
}

/**
 * 导出前补齐图片字节：远端图片可能是「元素先到、字节后到」，
 * 这里对缺失的 fileId 逐张补拉一次；单张失败不阻断导出，最后把仍缺的数量交回调用方提示。
 */
async function ensureImageFiles(
  api: ExcalidrawImperativeAPI,
  elements: readonly any[],
  shareToken: string | null | undefined,
): Promise<number> {
  const missing = missingImageFileIds(elements, api.getFiles());
  for (const assetId of missing) {
    try {
      const { dataUrl, mime } = await fetchAssetAsDataUrl(assetId, shareToken);
      api.addFiles([canvasFileEntry({ id: assetId, mimeType: mime, dataURL: dataUrl, created: Date.now() }) as any]);
    } catch {
      // 缺图不阻断：导出照常进行，由调用方提示「部分图片未加载」
    }
  }
  return missingImageFileIds(elements, api.getFiles()).length;
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // 立即 revoke 在部分浏览器会打断下载，延迟释放即可
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * 小画布的兼容路径：客户端先按白底出 PNG，再交给旧的同步 PDF 接口封装。
 * 大画布 / 多 Frame 改走异步任务，不再受这里 24MP 单张上限约束。
 */
async function requestPdfBlob(params: {
  raster: Blob;
  boardId: string;
  scale: number;
}): Promise<Blob> {
  const response = await fetch(
    `/api/boards/${encodeURIComponent(params.boardId)}/export/pdf?scale=${params.scale}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "image/png",
        // 自定义头强制跨站请求走预检，与图片上传同一套 CSRF 口径
        "x-wb-export": "1",
      },
      body: params.raster,
      credentials: "include",
    },
  );
  if (!response.ok) {
    const retryAfter = Number(response.headers.get("retry-after"));
    let code: string | null = null;
    let serverMessage: string | null = null;
    try {
      const payload = (await response.json()) as { error?: { code?: string; message?: string } };
      code = payload.error?.code ?? null;
      serverMessage = payload.error?.message ?? null;
    } catch {
      // 非 JSON 错误体（网关等）：按状态码处理即可
    }
    throw new PdfExportRequestError(
      response.status,
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
      code,
      serverMessage,
    );
  }
  return response.blob();
}

/** 只读 PNG 头的 IHDR 宽高，不解码像素；用于决定是否需要改走分块任务。 */
async function readPngSize(blob: Blob): Promise<{ width: number; height: number } | null> {
  try {
    const bytes = new Uint8Array(await blob.slice(0, 24).arrayBuffer());
    if (bytes.length < 24) return null;
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (!signature.every((value, index) => bytes[index] === value)) return null;
    if (String.fromCharCode(bytes[12]!, bytes[13]!, bytes[14]!, bytes[15]!) !== "IHDR") return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = view.getUint32(16);
    const height = view.getUint32(20);
    return width > 0 && height > 0 ? { width, height } : null;
  } catch {
    return null;
  }
}

function exportScaleOf(appState: Record<string, any>, override?: number): number {
  if (override !== undefined) return clampExportScale(override);
  const configured = Number(appState.exportScale);
  // 保持旧口径：默认 2 倍，最多 3 倍，避免小画布 PDF 突然变糊或体积暴涨
  return Math.min(3, Math.max(PDF_RASTER_SCALE, Number.isFinite(configured) ? configured : 1));
}

/** 给分块导出用的临时 frame：只提供 bounds 与 id，不进入场景元素列表。 */
function syntheticFrameOf(page: ExportPagePlan, rect: ExportPagePlan["images"][number], index: number) {
  return {
    id: `__export_${page.kind}_${page.frameId ?? "canvas"}_${index}`,
    type: "frame",
    x: page.originX + rect.x,
    y: page.originY + rect.y,
    width: rect.width,
    height: rect.height,
    angle: 0,
    strokeColor: "#000000",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 1,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: null,
    seed: 1,
    version: 1,
    versionNonce: 1,
    isDeleted: false,
    boundElements: null,
    updated: 0,
    link: null,
    locked: false,
    name: "",
  };
}

/** Frame 分块渲染时只保留该 Frame 的内容，并拆掉 frameId 让临时 frame 能吃到它们。 */
function elementsForFrameTiles(elements: readonly any[], frameId: string): any[] {
  return elements
    .filter((element) => !element.isDeleted && (!element.frameId || element.frameId === frameId))
    .map((element) => (element.frameId ? { ...element, frameId: undefined } : element));
}

/** 整张画布分块时拆掉 frameId，避免临时 frame 把 Frame 子元素过滤掉。 */
function flattenFrameIds(elements: readonly any[]): any[] {
  return elements.map((element) => (element.frameId ? { ...element, frameId: undefined } : element));
}

type RenderedPage = {
  spec: {
    name: string;
    width: number;
    height: number;
    scale: number;
    images: { x: number; y: number; width: number; height: number; byteLength: number }[];
  };
  buffers: ArrayBuffer[];
};

async function renderPlannedPages(params: {
  pages: readonly ExportPagePlan[];
  elements: readonly any[];
  files: ReturnType<ExcalidrawImperativeAPI["getFiles"]>;
  appState: Record<string, any>;
}): Promise<RenderedPage[]> {
  const rendered: RenderedPage[] = [];

  for (const page of params.pages) {
    const realFrame =
      page.kind === "frame" && page.frameId
        ? params.elements.find((element) => element.type === "frame" && element.id === page.frameId && !element.isDeleted)
        : null;
    const singleImage = page.images.length === 1;
    let renderElements: readonly any[] = params.elements;
    if (page.kind === "frame" && (!realFrame || !singleImage)) {
      renderElements = elementsForFrameTiles(params.elements, page.frameId ?? "");
    } else if (page.kind === "canvas") {
      renderElements = flattenFrameIds(params.elements);
    }

    const specs: RenderedPage["spec"]["images"] = [];
    const buffers: ArrayBuffer[] = [];
    for (let index = 0; index < page.images.length; index += 1) {
      const rect = page.images[index]!;
      const exportingFrame =
        realFrame && singleImage ? realFrame : syntheticFrameOf(page, rect, index);
      const blob = await exportToBlob({
        elements: renderElements as never,
        appState: { ...params.appState, exportScale: page.scale } as never,
        files: params.files,
        mimeType: "image/png",
        // 分块必须无缝拼接；真实 Frame 页也按 Frame 边界取景
        exportPadding: 0,
        exportingFrame: exportingFrame as never,
      });
      const buffer = await blob.arrayBuffer();
      specs.push({
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        byteLength: buffer.byteLength,
      });
      buffers.push(buffer);
    }

    rendered.push({
      spec: {
        name: page.name,
        width: page.width,
        height: page.height,
        scale: page.scale,
        images: specs,
      },
      buffers,
    });
  }

  return rendered;
}

/** WBEX：4B 魔数 + 4B manifest 长度 + manifest JSON + 顺序拼接的 PNG 字节。 */
function buildExportPayload(params: {
  format: ExportFormat;
  scope: ExportScope;
  fileName: string;
  pages: readonly RenderedPage[];
}): Blob {
  const manifest = {
    version: 1,
    format: params.format,
    scope: params.scope,
    fileName: params.fileName,
    pages: params.pages.map((page) => page.spec),
  };
  const manifestBytes = new TextEncoder().encode(JSON.stringify(manifest));
  const header = new Uint8Array(8);
  header.set([0x57, 0x42, 0x45, 0x58], 0);
  new DataView(header.buffer).setUint32(4, manifestBytes.byteLength);
  return new Blob(
    [header, manifestBytes, ...params.pages.flatMap((page) => page.buffers)] as BlobPart[],
    { type: "application/x-wb-export" },
  );
}

/** 把页面计划渲染并提交为异步任务；失败原因直接回给 UI。 */
async function submitExportJob(params: {
  elements: readonly any[];
  files: ReturnType<ExcalidrawImperativeAPI["getFiles"]>;
  appState: Record<string, any>;
  title: string;
  format: ExportFormat;
  scope: ExportScope;
  scale: number;
  boardId: string;
}): Promise<ExportOutcome> {
  const pages = planExportPages(params.elements, { scope: params.scope, scale: params.scale });
  if (pages.length === 0) {
    return {
      status: "failed",
      message: params.scope === "frames" ? "画板里还没有 Frame，无法按 Frame 导出" : "画布还是空的",
    };
  }
  if (pages.length > EXPORT_MAX_PAGES) {
    return { status: "failed", message: `Frame 数量过多（${pages.length} 页，最多 ${EXPORT_MAX_PAGES} 页）` };
  }
  const imageCount = pages.reduce((sum, page) => sum + page.images.length, 0);
  if (imageCount > EXPORT_MAX_IMAGES) {
    return {
      status: "failed",
      message: `画布过大，需要 ${imageCount} 个分块（最多 ${EXPORT_MAX_IMAGES} 个），请缩小画布范围或按 Frame 导出`,
    };
  }

  const fileName = buildExportFileName(params.title || FALLBACK_TITLE, params.format);
  const rendered = await renderPlannedPages({
    pages,
    elements: params.elements,
    files: params.files,
    appState: params.appState,
  });
  const payload = buildExportPayload({
    format: params.format,
    scope: params.scope,
    fileName,
    pages: rendered,
  });

  const result = await createExportJob(params.boardId, payload);
  if (!result.ok) {
    if (result.status === 429) {
      return { status: "rate_limited", retryAfterSeconds: result.retryAfterSeconds ?? 60 };
    }
    if (result.status === 403) {
      return { status: "failed", message: result.message ?? "当前分享链接不允许导出" };
    }
    return { status: "failed", message: result.message ?? "导出任务提交失败，请稍后再试" };
  }
  return { status: "queued", job: result.job };
}

/**
 * 执行一次导出。空画布直接返回 `empty`，由 UI 提示，不生成一张空白图。
 * 失败统一收敛成 `failed`，不把底层异常抛到渲染层。
 */
export async function exportBoard(
  api: ExcalidrawImperativeAPI,
  title: string,
  format: ExportFormat,
  options: ExportOptions = {},
): Promise<ExportOutcome> {
  const elements = liveSceneElements(api.getSceneElements() as readonly any[]);
  if (elements.length === 0) return { status: "empty" };

  try {
    const missingImages = await ensureImageFiles(api, elements, options.shareToken);
    const appState = exportAppStateOf(
      api.getAppState() as unknown as Record<string, any>,
      options.background,
    );
    // PDF / PPTX 没有页面级透明，始终按白底渲染，与历史行为一致。
    const serverAppState = exportAppStateOf(
      api.getAppState() as unknown as Record<string, any>,
      "white",
    );
    // 动图在画布上注册的是透明占位，导出前换回真实 GIF 字节（静态导出取第一帧）
    const files = filesForStaticRender(api.getFiles());
    const fileName = buildExportFileName(title || FALLBACK_TITLE, format);

    if (format === "png") {
      const blob = await exportToBlob({
        elements: elements as never,
        appState: appState as never,
        files,
        mimeType: "image/png",
        exportPadding: EXPORT_PADDING,
      });
      downloadBlob(blob, fileName);
    } else if (format === "svg") {
      const svg = await exportToSvg({
        elements: elements as never,
        appState: appState as never,
        files,
        exportPadding: EXPORT_PADDING,
      });
      downloadBlob(new Blob([svg.outerHTML], { type: "image/svg+xml;charset=utf-8" }), fileName);
    } else {
      if (!options.boardId) throw new Error("missing boardId for export");
      const scope = options.scope ?? "canvas";
      const scale = exportScaleOf(serverAppState, options.pdfScale);

      // PPTX 与按 Frame 分页没有同步接口，直接走异步任务（每页/每 Frame 一页）。
      if (format === "pptx" || scope === "frames") {
        return await submitExportJob({
          elements,
          files,
          appState: serverAppState,
          title,
          format,
          scope,
          scale,
          boardId: options.boardId,
        });
      }

      // 大板不降倍率：渲染前先按包围盒估算，超过单图上限就改走分块异步任务。
      if (estimateExportPixels(elements, scale) > EXPORT_MAX_PIXELS_PER_IMAGE) {
        return await submitExportJob({
          elements,
          files,
          appState: serverAppState,
          title,
          format: "pdf",
          scope: "canvas",
          scale,
          boardId: options.boardId,
        });
      }

      const raster = await exportToBlob({
        elements: elements as never,
        appState: { ...serverAppState, exportScale: scale } as never,
        files,
        mimeType: "image/png",
        exportPadding: EXPORT_PADDING,
      });

      // 旋转元素可能让实际包围盒略大于估算；真的超限时同样改走分块，而不是要求降倍率。
      const size = await readPngSize(raster);
      if (!size || size.width * size.height > EXPORT_MAX_PIXELS_PER_IMAGE) {
        return await submitExportJob({
          elements,
          files,
          appState: serverAppState,
          title,
          format: "pdf",
          scope: "canvas",
          scale,
          boardId: options.boardId,
        });
      }

      const pdfBlob = await requestPdfBlob({ raster, boardId: options.boardId, scale });
      downloadBlob(pdfBlob, fileName);
    }
    return { status: "ok", fileName, missingImages };
  } catch (err) {
    if (err instanceof PdfExportRequestError) {
      if (err.status === 429) {
        return { status: "rate_limited", retryAfterSeconds: err.retryAfterSeconds ?? 60 };
      }
      if (err.code === "PIXEL_LIMIT_EXCEEDED") {
        return {
          status: "pixel_limit",
          message: err.serverMessage ?? "画布像素超出导出上限，请降低导出倍率（建议改用 1 倍导出）",
        };
      }
    }
    console.warn("[board] 导出失败", err);
    return { status: "failed" };
  }
}
