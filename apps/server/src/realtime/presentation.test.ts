import { describe, expect, it } from 'vitest';
import {
  canPresent,
  isPresentationState,
  movePresentation,
  sanitizeFrameIds,
  sanitizeViewport,
  type PresentationState,
} from './presentation.js';

const state: PresentationState = {
  boardId: 'board_0123456789',
  presenterConnectionId: 'sock-1',
  presenterIdentity: 'user:u1',
  presenterDisplayName: '演示者',
  frameIds: ['f1', 'f2', 'f3'],
  index: 0,
  frameId: 'f1',
  startedAt: 1000,
  viewport: null,
};

describe('canPresent', () => {
  it('只有 owner / editor 能发起演示', () => {
    expect(canPresent('owner')).toBe(true);
    expect(canPresent('editor')).toBe(true);
    expect(canPresent('viewer')).toBe(false);
  });
});

describe('sanitizeFrameIds', () => {
  it('去重并保持顺序', () => {
    expect(sanitizeFrameIds(['f1', 'f2', 'f1'])).toEqual(['f1', 'f2']);
  });

  it('空数组 / 非字符串 / 超长 id 都拒绝', () => {
    expect(sanitizeFrameIds([])).toBeNull();
    expect(sanitizeFrameIds([1, 2])).toBeNull();
    expect(sanitizeFrameIds(['a'.repeat(129)])).toBeNull();
  });
});

describe('sanitizeViewport', () => {
  it('把缩放夹到可用区间并保留平移', () => {
    expect(sanitizeViewport({ zoom: 100, scrollX: 12, scrollY: -8 })).toEqual({
      zoom: 16,
      scrollX: 12,
      scrollY: -8,
    });
    expect(sanitizeViewport({ zoom: 0.001, scrollX: 0, scrollY: 0 })?.zoom).toBe(0.05);
  });

  it('非有限值直接拒绝', () => {
    expect(sanitizeViewport({ zoom: Number.NaN, scrollX: 0, scrollY: 0 })).toBeNull();
    expect(sanitizeViewport({ zoom: 1, scrollX: Infinity, scrollY: 0 })).toBeNull();
  });
});

describe('movePresentation', () => {
  it('按 index 切换，frameId 与顺序同步', () => {
    const next = movePresentation(state, { index: 2 });
    expect(next.index).toBe(2);
    expect(next.frameId).toBe('f3');
  });

  it('frameId 不在播放顺序里时以 index 为准', () => {
    const next = movePresentation(state, { index: 1, frameId: 'unknown' });
    expect(next.frameId).toBe('f2');
  });

  it('越界 index 会被夹到两端', () => {
    expect(movePresentation(state, { index: 99 }).index).toBe(2);
    expect(movePresentation(state, { index: -3 }).index).toBe(0);
  });
});

describe('isPresentationState', () => {
  it('接受完整状态', () => {
    expect(isPresentationState(state)).toBe(true);
  });

  it('拒绝缺字段或视口非法的脏数据', () => {
    expect(isPresentationState({ ...state, frameIds: 'f1' })).toBe(false);
    expect(isPresentationState({ ...state, viewport: { zoom: 'x' } })).toBe(false);
  });
});
