import { describe, expect, it } from 'vitest';
import { planFontBatch } from './fontBatch.js';

describe('planFontBatch', () => {
  it('没有缺口时全部视为已拥有', () => {
    expect(planFontBatch(['a', 'b'], ['a', 'b'], 20)).toEqual({
      install: [],
      blocked: [],
      already: ['a', 'b'],
    });
  });

  it('剩余名额足够时按请求顺序全部安装', () => {
    expect(planFontBatch(['a', 'b', 'c'], ['x'], 20)).toEqual({
      install: ['a', 'b', 'c'],
      blocked: [],
      already: [],
    });
  });

  it('名额不足时前面的装、后面的整款挡下，绝不超装', () => {
    // 已有 18 款，只剩 2 个名额
    const installed = Array.from({ length: 18 }, (_, index) => `owned-${index}`);
    expect(planFontBatch(['a', 'b', 'c', 'd'], installed, 20)).toEqual({
      install: ['a', 'b'],
      blocked: ['c', 'd'],
      already: [],
    });
  });

  it('已达上限时全部挡下并说明因上限未装', () => {
    const installed = Array.from({ length: 20 }, (_, index) => `owned-${index}`);
    expect(planFontBatch(['a', 'b'], installed, 20)).toEqual({
      install: [],
      blocked: ['a', 'b'],
      already: [],
    });
  });

  it('已拥有的字体不占本次请求的名额，重复项去重', () => {
    expect(planFontBatch(['a', 'a', 'b', 'c'], ['b'], 2)).toEqual({
      install: ['a'],
      blocked: ['c'],
      already: ['b'],
    });
  });
});
