import { describe, expect, it } from 'vitest';
import {
  THUMB_ASPECT,
  THUMB_MAX_EDGE,
  THUMB_MIME,
  THUMB_PADDING_RATIO,
  THUMB_QUALITY,
  centeredThumbFrame,
  liveElements,
  shouldCapture,
  thumbSignature,
} from './thumbPolicy';

describe('thumbSignature', () => {
  it('空场景与全墓碑场景不产生指纹', () => {
    expect(thumbSignature([])).toBe('');
    expect(thumbSignature([{ id: 'a', isDeleted: true, version: 2, updated: 2 }])).toBe('');
  });

  it('元素版本或 updated 变化都会换指纹', () => {
    const base = [{ id: 'a', version: 3, updated: 100 }];
    expect(thumbSignature(base)).not.toBe(thumbSignature([{ id: 'a', version: 4, updated: 100 }]));
    expect(thumbSignature(base)).not.toBe(thumbSignature([{ id: 'a', version: 3, updated: 101 }]));
    expect(thumbSignature(base)).not.toBe(thumbSignature([...base, { id: 'b', version: 1, updated: 100 }]));
  });

  it('同一场景重复计算稳定', () => {
    const elements = [
      { id: 'a', version: 1, updated: 10 },
      { id: 'b', version: 2, updated: 12 },
    ];
    expect(thumbSignature(elements)).toBe(thumbSignature(elements));
  });

  it('指纹带取景版本号：历史快照会判定不一致并重拍', () => {
    expect(thumbSignature([{ id: 'a', version: 1, updated: 100 }])).not.toBe('1:1:100');
  });
});

describe('centeredThumbFrame', () => {
  const content = { minX: 100, minY: 40, maxX: 500, maxY: 240 };
  const margin = (frame: NonNullable<ReturnType<typeof centeredThumbFrame>>) => ({
    left: content.minX - frame.x,
    right: frame.x + frame.width - content.maxX,
    top: content.minY - frame.y,
    bottom: frame.y + frame.height - content.maxY,
  });

  it('内容中心与取景框中心重合', () => {
    const frame = centeredThumbFrame(content.minX, content.minY, content.maxX, content.maxY);
    expect(frame).not.toBeNull();
    expect(frame!.x + frame!.width / 2).toBeCloseTo((content.minX + content.maxX) / 2);
    expect(frame!.y + frame!.height / 2).toBeCloseTo((content.minY + content.maxY) / 2);
  });

  it('输出比例固定 16:10，四周留白不小于统一边距', () => {
    const frame = centeredThumbFrame(content.minX, content.minY, content.maxX, content.maxY)!;
    expect(frame.width / frame.height).toBeCloseTo(THUMB_ASPECT);
    const padding = Math.max(content.maxX - content.minX, content.maxY - content.minY) * THUMB_PADDING_RATIO;
    const gaps = margin(frame);
    expect(gaps.left).toBeGreaterThanOrEqual(padding - 1e-9);
    expect(gaps.right).toBeGreaterThanOrEqual(padding - 1e-9);
    expect(gaps.top).toBeGreaterThanOrEqual(padding - 1e-9);
    expect(gaps.bottom).toBeGreaterThanOrEqual(padding - 1e-9);
    // 补齐轴两侧留白相等；紧边正好等于 padding
    expect(gaps.left).toBeCloseTo(gaps.right);
    expect(gaps.top).toBeCloseTo(gaps.bottom);
    expect(gaps.left).toBeCloseTo(padding);
  });

  it('竖长内容同样居中，边距落在左右补齐轴', () => {
    const frame = centeredThumbFrame(0, 0, 100, 600)!;
    expect(frame.width / frame.height).toBeCloseTo(THUMB_ASPECT);
    expect(frame.x + frame.width / 2).toBeCloseTo(50);
    expect(frame.y + frame.height / 2).toBeCloseTo(300);
    expect(0 - frame.y).toBeCloseTo(frame.y + frame.height - 600);
  });

  it('换 1:1 / 16:9 比例只影响留白，不影响居中', () => {
    for (const aspect of [1, 16 / 9]) {
      const frame = centeredThumbFrame(content.minX, content.minY, content.maxX, content.maxY, aspect)!;
      expect(frame.width / frame.height).toBeCloseTo(aspect);
      expect(frame.x + frame.width / 2).toBeCloseTo((content.minX + content.maxX) / 2);
      expect(frame.y + frame.height / 2).toBeCloseTo((content.minY + content.maxY) / 2);
      const gaps = margin(frame);
      expect(gaps.left).toBeGreaterThan(0);
      expect(gaps.right).toBeGreaterThan(0);
      expect(gaps.top).toBeGreaterThan(0);
      expect(gaps.bottom).toBeGreaterThan(0);
    }
  });

  it('退化内容返回 null', () => {
    expect(centeredThumbFrame(10, 10, 10, 10)).toBeNull();
    expect(centeredThumbFrame(10, 10, 5, 20)).toBeNull();
    expect(centeredThumbFrame(Number.NaN, 0, 10, 10)).toBeNull();
  });
});

describe('shouldCapture', () => {
  it('没有快照时拍，指纹一致时跳过', () => {
    expect(shouldCapture(null, '2:3:10')).toBe(true);
    expect(shouldCapture({ signature: '2:3:10' }, '2:3:10')).toBe(false);
    expect(shouldCapture({ signature: '2:3:10' }, '2:4:12')).toBe(true);
  });

  it('空板一律不拍', () => {
    expect(shouldCapture(null, '')).toBe(false);
  });
});

describe('快照规格', () => {
  it('最长边 640、WebP q0.8', () => {
    expect(THUMB_MAX_EDGE).toBe(640);
    expect(THUMB_MIME).toBe('image/webp');
    expect(THUMB_QUALITY).toBe(0.8);
  });

  it('liveElements 过滤墓碑', () => {
    expect(liveElements([{ id: 'a' }, { id: 'b', isDeleted: true }])).toHaveLength(1);
  });
});
