import { describe, expect, it } from 'vitest';
import { elementAnchorOffset, hitTestElement, markerScenePosition, type SceneElementLike } from './commentAnchor';

const elements: SceneElementLike[] = [
  { id: 'a', x: 0, y: 0, width: 100, height: 80 },
  { id: 'b', x: 60, y: 40, width: 100, height: 100 },
];

describe('hitTestElement', () => {
  it('命中最上层（数组靠后）元素', () => {
    expect(hitTestElement(elements, 70, 50)?.id).toBe('b');
    expect(hitTestElement(elements, 10, 10)?.id).toBe('a');
  });

  it('空白处返回 null，已删除元素不参与命中', () => {
    expect(hitTestElement(elements, 500, 500)).toBeNull();
    expect(hitTestElement([{ id: 'x', x: 0, y: 0, width: 10, height: 10, isDeleted: true }], 5, 5)).toBeNull();
  });
});

describe('markerScenePosition', () => {
  const base = {
    anchorType: 'element' as const,
    elementId: 'a',
    anchorX: 0,
    anchorY: 0,
    offsetX: 10,
    offsetY: 20,
    anchorInvalidatedAt: null,
  };

  it('元素移动后按新位置 + 相对偏移重算', () => {
    const moved = [{ id: 'a', x: 300, y: 200, width: 100, height: 80 }];
    expect(markerScenePosition(base, moved)).toEqual({ x: 310, y: 220, invalidated: false });
  });

  it('元素已删除时退回创建时坐标并标记失效', () => {
    expect(markerScenePosition({ ...base, anchorInvalidatedAt: '2026-01-01T00:00:00.000Z' }, [])).toEqual({
      x: 0,
      y: 0,
      invalidated: true,
    });
  });

  it('点锚点保持固定坐标', () => {
    const point = { ...base, anchorType: 'point' as const, elementId: null, anchorX: 12, anchorY: -8 };
    expect(markerScenePosition(point, elements)).toEqual({ x: 12, y: -8, invalidated: false });
  });
});

describe('elementAnchorOffset', () => {
  it('有点击点时记录相对左上角偏移', () => {
    expect(elementAnchorOffset(elements[0], 30, 40)).toEqual({ offsetX: 30, offsetY: 40 });
  });

  it('没有点击点时落在元素中心', () => {
    expect(elementAnchorOffset(elements[0])).toEqual({ offsetX: 50, offsetY: 40 });
  });
});
