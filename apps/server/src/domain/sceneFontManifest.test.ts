import { describe, expect, it } from 'vitest';
import { LIBRARY_FONTS, LIBRARY_FONT_ID_MIN, sceneFontManifest } from '@whiteboard/shared';

const first = LIBRARY_FONTS[0]!;
const second = LIBRARY_FONTS[1]!;

describe('sceneFontManifest', () => {
  it('只收集未删除文本元素里 >= 自定义 id 起点的字体', () => {
    expect(
      sceneFontManifest([
        { id: 'a', type: 'text', fontFamily: second.excalidrawId, text: 'B' },
        { id: 'b', type: 'text', fontFamily: 1, text: '内置' },
        { id: 'c', type: 'text', fontFamily: first.excalidrawId, isDeleted: true },
        { id: 'd', type: 'rectangle', fontFamily: first.excalidrawId },
      ]),
    ).toEqual([{ id: second.excalidrawId, slug: second.slug }]);
  });

  it('按 id 升序去重，同一字体的多个文本只出现一次', () => {
    const manifest = sceneFontManifest([
      { type: 'text', fontFamily: second.excalidrawId },
      { type: 'text', fontFamily: first.excalidrawId },
      { type: 'text', fontFamily: second.excalidrawId },
    ]);
    expect(manifest.map((item) => item.id)).toEqual(
      [first.excalidrawId, second.excalidrawId].sort((a, b) => a - b),
    );
    expect(manifest.every((item) => item.id >= LIBRARY_FONT_ID_MIN)).toBe(true);
  });

  it('目录里没有的 id 不进入清单', () => {
    expect(sceneFontManifest([{ type: 'text', fontFamily: LIBRARY_FONT_ID_MIN + 99999 }])).toEqual([]);
  });
});
