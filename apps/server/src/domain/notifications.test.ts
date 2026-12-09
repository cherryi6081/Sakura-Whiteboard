import { describe, expect, it } from 'vitest';
import { extractMentions } from './notifications.js';

const candidates = [
  { id: 'u1', displayName: '张三' },
  { id: 'u2', displayName: '张三丰' },
  { id: 'u3', displayName: 'Alice' },
];

describe('extractMentions', () => {
  it('命中 @ 昵称并返回用户 id', () => {
    expect(extractMentions('请 @张三 看一下', candidates)).toEqual(['u1']);
  });

  it('不会把更长的昵称误判为短昵称', () => {
    expect(extractMentions('@张三丰 负责这块', candidates)).toEqual(['u2']);
  });

  it('支持同一句里多个 @，并按候选去重', () => {
    expect(extractMentions('@张三 @Alice @张三', candidates).sort()).toEqual(['u1', 'u3']);
  });

  it('没有 @ 或昵称后紧跟字符时不命中', () => {
    expect(extractMentions('张三 看一下', candidates)).toEqual([]);
    expect(extractMentions('@张三abc', candidates)).toEqual([]);
  });

  it('标点 / 空白 / 结尾都算昵称边界', () => {
    expect(extractMentions('@张三，请确认', candidates)).toEqual(['u1']);
    expect(extractMentions('@Alice!', candidates)).toEqual(['u3']);
  });
});
