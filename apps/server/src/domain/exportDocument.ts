import { setImmediate as yieldToEventLoop } from 'node:timers/promises';
import { PDFDocument } from 'pdf-lib';
import { pdfPageSizeOf } from './pdfExport.js';
import type { ExportFormat, ExportPayloadPage } from './exportPayload.js';

/**
 * 把客户端渲染好的页面图片组装成最终文件。
 *
 * PDF：每个页面一条 PDF 页面，页面尺寸按「逻辑宽高 + 渲染倍率」还原，
 * 因此按 Frame 导出时页面比例就是 Frame 比例；大板分块时多张 PNG 会拼回同一页。
 * PPTX：整份演示文稿共用 16:9 版式，每页按等比适配居中放置，避免不同 Frame
 * 尺寸导致 PowerPoint 不允许的「一份文稿多种页大小」。
 *
 * 生成过程在 API 进程内异步执行；每页结束让出一次事件循环，
 * 让状态轮询请求有机会读到最新进度。
 */

export type ExportProgress = (percent: number) => void;

const PT_PER_CSS_PX = 72 / 96;
const SLIDE_WIDTH_IN = 13.333;
const SLIDE_HEIGHT_IN = 7.5;
const PX_PER_INCH = 96;

function progressOf(index: number, total: number): number {
  if (total <= 0) return 100;
  return Math.min(100, Math.round(((index + 1) / total) * 100));
}

export async function buildPdfDocument(
  pages: readonly ExportPayloadPage[],
  onProgress?: ExportProgress,
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.setProducer('Sakura Whiteboard');
  doc.setCreator('Sakura Whiteboard');

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index]!;
    const { width, height, scale } = page.spec;
    // width/height 是逻辑 CSS px；页面 pt 与渲染倍率无关，倍率只提升图片清晰度。
    const pageSize = pdfPageSizeOf(width * scale, height * scale, scale);
    const pdfPage = doc.addPage([pageSize.width, pageSize.height]);
    const scaleX = pageSize.width / width;
    const scaleY = pageSize.height / height;

    for (let imageIndex = 0; imageIndex < page.images.length; imageIndex += 1) {
      const spec = page.spec.images[imageIndex]!;
      const bytes = page.images[imageIndex]!;
      const image = await doc.embedPng(bytes);
      pdfPage.drawImage(image, {
        x: spec.x * scaleX,
        // PDF 原点在左下角，前端给的 y 是从页面顶部算的
        y: (height - spec.y - spec.height) * scaleY,
        width: spec.width * scaleX,
        height: spec.height * scaleY,
      });
    }

    onProgress?.(progressOf(index, pages.length));
    await yieldToEventLoop();
  }

  return Buffer.from(await doc.save());
}

export async function buildPptxDocument(
  pages: readonly ExportPayloadPage[],
  onProgress?: ExportProgress,
): Promise<Buffer> {
  const { default: PptxGenJS } = await import('pptxgenjs');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index]!;
    const slide = pptx.addSlide();
    slide.background = { color: 'FFFFFF' };

    const pageWidthIn = page.spec.width / PX_PER_INCH;
    const pageHeightIn = page.spec.height / PX_PER_INCH;
    const fit = Math.min(SLIDE_WIDTH_IN / pageWidthIn, SLIDE_HEIGHT_IN / pageHeightIn);
    const offsetX = (SLIDE_WIDTH_IN - pageWidthIn * fit) / 2;
    const offsetY = (SLIDE_HEIGHT_IN - pageHeightIn * fit) / 2;
    const pxToIn = fit / PX_PER_INCH;

    for (let imageIndex = 0; imageIndex < page.images.length; imageIndex += 1) {
      const spec = page.spec.images[imageIndex]!;
      const bytes = page.images[imageIndex]!;
      slide.addImage({
        data: `image/png;base64,${Buffer.from(bytes).toString('base64')}`,
        x: offsetX + spec.x * pxToIn,
        y: offsetY + spec.y * pxToIn,
        w: spec.width * pxToIn,
        h: spec.height * pxToIn,
      });
    }

    onProgress?.(progressOf(index, pages.length));
    await yieldToEventLoop();
  }

  const output = await pptx.write({ outputType: 'nodebuffer' });
  if (output instanceof Uint8Array) return Buffer.from(output);
  if (typeof output === 'string') return Buffer.from(output, 'binary');
  return Buffer.from(output as ArrayBuffer);
}

export async function buildExportDocument(
  format: ExportFormat,
  pages: readonly ExportPayloadPage[],
  onProgress?: ExportProgress,
): Promise<Buffer> {
  if (format === 'pptx') return buildPptxDocument(pages, onProgress);
  return buildPdfDocument(pages, onProgress);
}

/** 仅供测试/调试：页面 pt 尺寸（逻辑尺寸 × 0.75，并受 PDF 单页上限约束）。 */
export function exportPageSizeOf(page: ExportPayloadPage): { width: number; height: number } {
  return pdfPageSizeOf(
    page.spec.width * page.spec.scale,
    page.spec.height * page.spec.scale,
    page.spec.scale,
  );
}

export { PT_PER_CSS_PX };
