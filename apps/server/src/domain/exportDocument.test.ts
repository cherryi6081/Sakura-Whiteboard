import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  buildExportDocument,
  buildPdfDocument,
  buildPptxDocument,
  exportPageSizeOf,
} from './exportDocument.js';
import type { ExportPayloadPage } from './exportPayload.js';

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

function page(input: {
  name: string;
  width: number;
  height: number;
  scale: number;
  images?: { x: number; y: number; width: number; height: number }[];
}): ExportPayloadPage {
  const images = input.images ?? [{ x: 0, y: 0, width: input.width, height: input.height }];
  return {
    spec: {
      name: input.name,
      width: input.width,
      height: input.height,
      scale: input.scale,
      images: images.map((image) => ({ ...image, byteLength: PNG_1X1.byteLength })),
    },
    images: images.map(() => PNG_1X1),
  };
}

describe('buildPdfDocument', () => {
  it('每个 Frame 一页，页面尺寸按逻辑宽高与倍率还原', async () => {
    const progress: number[] = [];
    const bytes = await buildPdfDocument(
      [
        page({ name: 'Frame 1', width: 1600, height: 1200, scale: 2 }),
        page({ name: 'Frame 2', width: 400, height: 400, scale: 1 }),
      ],
      (value) => progress.push(value),
    );

    expect(Buffer.from(bytes).subarray(0, 5).toString('ascii')).toBe('%PDF-');
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(2);
    expect(pdf.getPage(0).getWidth()).toBeCloseTo(1200, 3);
    expect(pdf.getPage(0).getHeight()).toBeCloseTo(900, 3);
    expect(pdf.getPage(1).getWidth()).toBeCloseTo(300, 3);
    expect(progress.at(-1)).toBe(100);
  });

  it('同一页的多张分块图也能拼回一页', async () => {
    const bytes = await buildPdfDocument([
      page({
        name: '大板',
        width: 2000,
        height: 1000,
        scale: 1,
        images: [
          { x: 0, y: 0, width: 1000, height: 1000 },
          { x: 1000, y: 0, width: 1000, height: 1000 },
        ],
      }),
    ]);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getPage(0).getWidth()).toBeCloseTo(1500, 3);
    expect(pdf.getPage(0).getHeight()).toBeCloseTo(750, 3);
  });

  it('非法 PNG 直接抛错，交给任务层落成失败原因', async () => {
    const broken: ExportPayloadPage = {
      spec: {
        name: '坏图',
        width: 100,
        height: 100,
        scale: 1,
        images: [{ x: 0, y: 0, width: 100, height: 100, byteLength: 7 }],
      },
      images: [Buffer.from('not a png')],
    };
    await expect(buildPdfDocument([broken])).rejects.toThrow();
  });
});

describe('buildPptxDocument / buildExportDocument', () => {
  it('PPTX 是合法 zip 容器（PK 头），并可由 buildExportDocument 分派', async () => {
    const pptx = await buildPptxDocument([
      page({ name: 'Frame 1', width: 1600, height: 900, scale: 1 }),
    ]);
    expect(pptx.subarray(0, 2).toString('ascii')).toBe('PK');
    expect(pptx.byteLength).toBeGreaterThan(100);

    const pdf = await buildExportDocument('pdf', [
      page({ name: 'Frame 1', width: 1600, height: 900, scale: 1 }),
    ]);
    expect(Buffer.from(pdf).subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });

  it('页面 pt 尺寸随 Frame 比例变化，并受 PDF 单页上限约束', () => {
    expect(exportPageSizeOf(page({ name: 'a', width: 1600, height: 900, scale: 2 }))).toEqual({
      width: 1200,
      height: 675,
    });
    const huge = exportPageSizeOf(page({ name: 'b', width: 1_000_000, height: 10_000, scale: 1 }));
    expect(huge.width).toBeCloseTo(14400, 3);
  });
});
