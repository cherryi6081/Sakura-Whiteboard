import { describe, expect, it } from 'vitest';
import {
  BOARD_TITLE_MAX,
  boardTitleKey,
  normalizeBoardTitle,
  uniqueBoardTitle,
} from './boardTitle.js';

describe('normalizeBoardTitle / boardTitleKey', () => {
  it('去掉首尾空格并折叠连续空白', () => {
    expect(normalizeBoardTitle('  Q4  竞品\t拆解 \n')).toBe('Q4 竞品 拆解');
  });

  it('全角空格同样折叠', () => {
    expect(normalizeBoardTitle('Roadmap　　v2')).toBe('Roadmap v2');
  });

  it('唯一性比较忽略大小写', () => {
    expect(boardTitleKey('  Product   Review ')).toBe(boardTitleKey('product review'));
  });
});

describe('uniqueBoardTitle', () => {
  it('不冲突时返回规范化后的名字', () => {
    expect(uniqueBoardTitle('  Q4  竞品拆解 ', ['产品评审'])).toBe('Q4 竞品拆解');
  });

  it('同名（忽略首尾空格、连续空白与大小写）时从（2）开始递增', () => {
    expect(uniqueBoardTitle('Roadmap', ['roadmap'])).toBe('Roadmap（2）');
    expect(uniqueBoardTitle('Roadmap', ['Roadmap', 'Roadmap（2）'])).toBe('Roadmap（3）');
    expect(uniqueBoardTitle('Q4  竞品', ['q4 竞品'])).toBe('Q4 竞品（2）');
  });

  it('空标题回落「未命名白板」', () => {
    expect(uniqueBoardTitle('   ', [])).toBe('未命名白板');
    expect(uniqueBoardTitle('　', [])).toBe('未命名白板');
  });

  it('长标题拼后缀后仍不超过 80 字符', () => {
    const long = '长'.repeat(BOARD_TITLE_MAX);
    const result = uniqueBoardTitle(long, [long]);
    expect(result.length).toBeLessThanOrEqual(BOARD_TITLE_MAX);
    expect(result.endsWith('（2）')).toBe(true);
  });
});
