import { describe, expect, it } from 'vitest';
import {
  ExportPayloadError,
  parseExportPayload,
  safeExportFileName,
} from './exportPayload.js';

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

function pngHeader(width: number, height: number): Buffer {
  const buf = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function envelope(manifest: unknown, images: Buffer[]): Buffer {
  const manifestBytes = Buffer.from(JSON.stringify(manifest), 'utf8');
  const header = Buffer.alloc(8);
  header.write('WBEX', 0, 'ascii');
  header.writeUInt32BE(manifestBytes.byteLength, 4);
  return Buffer.concat([header, manifestBytes, ...images]);
}

const baseManifest = {
  version: 1,
  format: 'pdf',
  scope: 'frames',
  fileName: '季度/复盘.pdf',
  pages: [
    {
      name: 'Frame 1',
      width: 1600,
      height: 1200,
      scale: 2,
      images: [{ x: 0, y: 0, width: 1600, height: 1200, byteLength: PNG_1X1.byteLength }],
    },
  ],
};

describe('safeExportFileName', () => {
  it('清洗非法字符、限长并补齐扩展名', () => {
    expect(safeExportFileName('季度/复盘\\v2: "最终"', 'pdf')).toBe('季度-复盘-v2- -最终-.pdf');
    expect(safeExportFileName('演示', 'pptx')).toBe('演示.pptx');
    expect(safeExportFileName('', 'pdf')).toBe('白板导出.pdf');
    expect(safeExportFileName('../x'.repeat(50), 'pptx').length).toBeLessThanOrEqual(105);
  });
});

describe('parseExportPayload', () => {
  it('解析多页 WBEX：页面尺寸、图片字节与文件名都保留', () => {
    const second = Buffer.from(PNG_1X1);
    const manifest = {
      ...baseManifest,
      format: 'pptx',
      pages: [
        baseManifest.pages[0],
        {
          name: 'Frame 2',
          width: 800,
          height: 600,
          scale: 1,
          images: [{ x: 0, y: 0, width: 800, height: 600, byteLength: second.byteLength }],
        },
      ],
      fileName: '演示',
    };
    const parsed = parseExportPayload(envelope(manifest, [PNG_1X1, second]));
    expect(parsed.format).toBe('pptx');
    expect(parsed.scope).toBe('frames');
    expect(parsed.fileName).toBe('演示.pptx');
    expect(parsed.pages).toHaveLength(2);
    expect(parsed.pages[0]!.spec.width).toBe(1600);
    expect(parsed.pages[1]!.images[0]!.byteLength).toBe(second.byteLength);
  });

  it('字节数与清单不一致直接拒绝', () => {
    const manifest = {
      ...baseManifest,
      pages: [
        {
          ...baseManifest.pages[0],
          images: [{ ...baseManifest.pages[0]!.images[0], byteLength: PNG_1X1.byteLength + 10 }],
        },
      ],
    };
    expect(() => parseExportPayload(envelope(manifest, [PNG_1X1]))).toThrowError(ExportPayloadError);
    try {
      parseExportPayload(envelope(manifest, [PNG_1X1]));
    } catch (err) {
      expect((err as ExportPayloadError).code).toBe('INVALID_EXPORT_PAYLOAD');
    }
  });

  it('非 PNG / 超 24MP / 坏魔数都给出可识别错误码', () => {
    const notPng = Buffer.from('not a png');
    const manifest = {
      ...baseManifest,
      pages: [
        {
          ...baseManifest.pages[0],
          images: [{ x: 0, y: 0, width: 10, height: 10, byteLength: notPng.byteLength }],
        },
      ],
    };
    expect(() => parseExportPayload(envelope(manifest, [notPng]))).toThrowError(/PNG/);

    const huge = pngHeader(5000, 4801);
    const hugeManifest = {
      ...baseManifest,
      pages: [
        {
          ...baseManifest.pages[0],
          width: 5000,
          height: 4801,
          images: [{ x: 0, y: 0, width: 5000, height: 4801, byteLength: huge.byteLength }],
        },
      ],
    };
    try {
      parseExportPayload(envelope(hugeManifest, [huge]));
      throw new Error('should fail');
    } catch (err) {
      expect(err).toBeInstanceOf(ExportPayloadError);
      expect((err as ExportPayloadError).status).toBe(413);
      expect((err as ExportPayloadError).code).toBe('PAGE_PIXEL_LIMIT_EXCEEDED');
    }

    const body = envelope(baseManifest, [PNG_1X1]);
    body[0] = 0;
    expect(() => parseExportPayload(body)).toThrowError(/WBEX/);
  });
});
