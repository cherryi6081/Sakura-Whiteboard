import { z } from 'zod';
import {
  isPngSignature,
  readPngPixelSizeOf,
  PDF_EXPORT_MAX_PIXELS,
} from './pdfExport.js';

/**
 * 异步导出载荷（`application/x-wb-export`）。
 *
 * 客户端已经把每页（Frame / 大板切块）渲染成 PNG，这里只负责解析与校验：
 * - 固定 8 字节头：4 字节魔数 `WBEX` + 4 字节 manifest JSON 长度（大端）；
 * - 紧接着是 UTF-8 JSON manifest；
 * - 再按 manifest 里的顺序拼接各张 PNG 原始字节，长度由 `images[].byteLength` 声明。
 *
 * 这样一次请求就能提交多页，不需要 multipart 解析器，也能在进入任务前完成
 * 「字节数完全对得上 / 每张都是可读 PNG / 单张不超过 24MP」的严格校验。
 */

export const EXPORT_PAYLOAD_MAGIC = [0x57, 0x42, 0x45, 0x58] as const;
export const EXPORT_MAX_BYTES = 128 * 1024 * 1024;
export const EXPORT_MAX_PAGES = 100;
export const EXPORT_MAX_IMAGES = 500;
export const EXPORT_MAX_FILE_NAME = 100;

export type ExportFormat = 'pdf' | 'pptx';
export type ExportScope = 'canvas' | 'frames';

export type ExportImageSpec = {
  /** 相对页面左上角的逻辑坐标（CSS px） */
  x: number;
  y: number;
  width: number;
  height: number;
  byteLength: number;
};

export type ExportPageSpec = {
  name: string;
  width: number;
  height: number;
  scale: number;
  images: ExportImageSpec[];
};

export type ExportPayloadPage = {
  spec: ExportPageSpec;
  images: Uint8Array[];
};

export type ParsedExportPayload = {
  format: ExportFormat;
  scope: ExportScope;
  fileName: string;
  pages: ExportPayloadPage[];
};

export class ExportPayloadError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ExportPayloadError';
  }
}

const positiveDimension = z.number().finite().positive().max(1_000_000);
const imageSchema = z.object({
  x: z.number().finite().min(0),
  y: z.number().finite().min(0),
  width: positiveDimension,
  height: positiveDimension,
  byteLength: z.number().int().positive().max(EXPORT_MAX_BYTES),
});

const pageSchema = z.object({
  name: z.string().max(200).optional().default(''),
  width: positiveDimension,
  height: positiveDimension,
  scale: z.number().finite().min(0.1).max(8),
  images: z.array(imageSchema).min(1).max(EXPORT_MAX_IMAGES),
});

const manifestSchema = z.object({
  version: z.literal(1),
  format: z.enum(['pdf', 'pptx']),
  scope: z.enum(['canvas', 'frames']).optional().default('canvas'),
  fileName: z.string().max(200).optional().default(''),
  pages: z.array(pageSchema).min(1).max(EXPORT_MAX_PAGES),
});

/** 与前端洗文件名保持同口径：非法字符换 `-`、限长、补齐扩展名。 */
export function safeExportFileName(raw: string, format: ExportFormat): string {
  const cleaned = String(raw ?? '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');
  const limited = cleaned.slice(0, EXPORT_MAX_FILE_NAME).trim() || '白板导出';
  const extension = `.${format}`;
  if (limited.toLowerCase().endsWith(extension)) return limited;
  const withoutOtherExt = limited.replace(/\.(pdf|pptx)$/i, '');
  return `${withoutOtherExt}${extension}`;
}

function fail(code: string, message: string, status = 400): never {
  throw new ExportPayloadError(status, code, message);
}

/**
 * 解析并校验导出载荷。任何结构/字节问题都在创建任务前暴露，
 * 避免任务进入 running 后才失败，前端也能拿到明确的失败原因。
 */
export function parseExportPayload(bytes: Buffer): ParsedExportPayload {
  if (bytes.length < 8) fail('INVALID_EXPORT_PAYLOAD', '导出数据为空或头部不完整');
  if (bytes[0] !== EXPORT_PAYLOAD_MAGIC[0] || bytes[1] !== EXPORT_PAYLOAD_MAGIC[1] ||
      bytes[2] !== EXPORT_PAYLOAD_MAGIC[2] || bytes[3] !== EXPORT_PAYLOAD_MAGIC[3]) {
    fail('INVALID_EXPORT_PAYLOAD', '导出数据头非法（缺少 WBEX 标识）');
  }

  const manifestLength = bytes.readUInt32BE(4);
  const headerLength = 8;
  if (manifestLength <= 0 || manifestLength > 4 * 1024 * 1024) {
    fail('INVALID_EXPORT_PAYLOAD', '导出清单长度非法');
  }
  if (bytes.length < headerLength + manifestLength) {
    fail('INVALID_EXPORT_PAYLOAD', '导出清单被截断');
  }

  let rawManifest: unknown;
  try {
    rawManifest = JSON.parse(bytes.subarray(headerLength, headerLength + manifestLength).toString('utf8'));
  } catch {
    fail('INVALID_EXPORT_PAYLOAD', '导出清单不是合法 JSON');
  }

  const parsed = manifestSchema.safeParse(rawManifest);
  if (!parsed.success) {
    fail('INVALID_EXPORT_PAYLOAD', '导出清单字段不合法');
  }
  const manifest = parsed.data;

  let totalImages = 0;
  let declaredBytes = 0;
  for (const page of manifest.pages) {
    totalImages += page.images.length;
    for (const image of page.images) {
      declaredBytes += image.byteLength;
      if (image.x + image.width > page.width + 1 || image.y + image.height > page.height + 1) {
        fail('INVALID_EXPORT_PAYLOAD', '导出图片超出所属页面范围');
      }
    }
  }
  if (totalImages > EXPORT_MAX_IMAGES) {
    fail('INVALID_EXPORT_PAYLOAD', `导出图片数量超限（上限 ${EXPORT_MAX_IMAGES} 张）`, 413);
  }

  const bodyLength = bytes.length - headerLength - manifestLength;
  if (declaredBytes !== bodyLength) {
    fail('INVALID_EXPORT_PAYLOAD', '导出图片字节数与清单不一致');
  }

  let offset = headerLength + manifestLength;
  const pages: ExportPayloadPage[] = [];
  for (const page of manifest.pages) {
    const images: Uint8Array[] = [];
    for (const image of page.images) {
      const slice = bytes.subarray(offset, offset + image.byteLength);
      offset += image.byteLength;
      if (!isPngSignature(slice)) {
        fail('INVALID_PAGE_IMAGE', `「${page.name || '未命名页'}」包含非 PNG 图片`);
      }
      const pixels = readPngPixelSizeOf(slice);
      if (!pixels) {
        fail('INVALID_PAGE_IMAGE', `「${page.name || '未命名页'}」的 PNG 头非法或已截断`);
      }
      if (pixels.width * pixels.height > PDF_EXPORT_MAX_PIXELS) {
        fail(
          'PAGE_PIXEL_LIMIT_EXCEEDED',
          `「${page.name || '未命名页'}」单张图片超过 ${PDF_EXPORT_MAX_PIXELS / 1_000_000}MP，请重试（导出会自动分块）`,
          413,
        );
      }
      images.push(slice);
    }
    pages.push({ spec: page, images });
  }

  return {
    format: manifest.format,
    scope: manifest.scope,
    fileName: safeExportFileName(manifest.fileName, manifest.format),
    pages,
  };
}
