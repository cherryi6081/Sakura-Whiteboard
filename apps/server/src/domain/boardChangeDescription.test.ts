import { describe, expect, it } from 'vitest';
import {
  batchSummaryText,
  describeElementChange,
  elementDisplayName,
} from './boardChangeDescription.js';

const base = {
  id: 'el-1',
  type: 'rectangle',
  version: 3,
  versionNonce: 10,
  updated: 1,
  x: 120,
  y: 80,
  width: 300,
  height: 200,
  backgroundColor: '#FFF',
  strokeWidth: 2,
};

describe('elementDisplayName', () => {
  it('文字取内容前若干字，图片取文件名，其他按类型 + 序号', () => {
    expect(elementDisplayName('text', { id: 't1', text: '项目排期与人员安排' })).toBe(
      '文字「项目排期与人员安排」',
    );
    expect(elementDisplayName('text', { id: 't2', text: '这是一个非常非常长的标题超过十二个字' })).toBe(
      '文字「这是一个非常非常长的标题…」',
    );
    expect(elementDisplayName('image', { id: 'i1', fileId: 'asset-a', fileName: 'team-photo.png' })).toBe(
      '图片 team-photo.png',
    );
    expect(elementDisplayName('rectangle', { id: 'abcdef123456', width: 10, height: 10 })).toBe(
      '矩形 #123456',
    );
  });
});

describe('describeElementChange', () => {
  it('新增：文字 / 矩形 / 图片分别给出内容、尺寸、文件名', () => {
    expect(
      describeElementChange({
        opKind: 'upsert',
        type: 'text',
        data: { id: 't1', text: '项目排期' },
        before: null,
      }).text,
    ).toBe('新增 文字「项目排期」');

    expect(
      describeElementChange({
        opKind: 'upsert',
        type: 'rectangle',
        data: { id: 'r1', width: 300, height: 200 },
        before: null,
      }).text,
    ).toBe('新增 矩形 300×200');

    expect(
      describeElementChange({
        opKind: 'upsert',
        type: 'image',
        data: { id: 'i1', fileId: 'asset-a', fileName: 'team-photo.png' },
        before: null,
      }).text,
    ).toBe('新增 图片 team-photo.png');
  });

  it('修改文字：只列真正变化的字段，忽略 version / versionNonce / updated', () => {
    const result = describeElementChange({
      opKind: 'upsert',
      type: 'text',
      before: { type: 'text', data: { ...base, type: 'text', text: '旧', fontSize: 20 } },
      data: {
        ...base,
        type: 'text',
        text: '新',
        fontSize: 24,
        version: 99,
        versionNonce: 999,
        updated: 123456,
      },
    });
    expect(result.kind).toBe('update');
    expect(result.text).toBe('修改 文字：内容「旧」→「新」、字号 20→24');
  });

  it('修改图片：尺寸与位置按字段列出', () => {
    const result = describeElementChange({
      opKind: 'upsert',
      type: 'image',
      before: { type: 'image', data: { ...base, type: 'image', x: 120, y: 80, width: 300, height: 200 } },
      data: { ...base, type: 'image', x: 160, y: 100, width: 400, height: 250 },
    });
    expect(result.text).toBe('修改 图片：尺寸 300×200→400×250、位置 (120,80)→(160,100)');
  });

  it('修改矩形：填充色与描边宽度', () => {
    const result = describeElementChange({
      opKind: 'upsert',
      type: 'rectangle',
      before: { type: 'rectangle', data: { ...base, backgroundColor: '#FFF', strokeWidth: 2 } },
      data: { ...base, backgroundColor: '#EAF2FF', strokeWidth: 4 },
    });
    expect(result.text).toBe('修改 矩形：填充色 #FFF→#EAF2FF、描边宽度 2→4');
  });

  it('只有位置变化时判为移动', () => {
    const result = describeElementChange({
      opKind: 'upsert',
      type: 'rectangle',
      before: { type: 'rectangle', data: { ...base, x: 10, y: 20 } },
      data: { ...base, x: 30, y: 40 },
    });
    expect(result.kind).toBe('move');
    expect(result.text).toBe('移动 矩形 #el-1');
    expect(result.fields).toEqual([{ label: '位置', before: '(10,20)', after: '(30,40)' }]);
  });

  it('版本号变化但内容没变时不产生字段 diff', () => {
    const result = describeElementChange({
      opKind: 'upsert',
      type: 'rectangle',
      before: { type: 'rectangle', data: { ...base, version: 3, versionNonce: 10, updated: 1 } },
      data: { ...base, version: 4, versionNonce: 11, updated: 999 },
    });
    expect(result.kind).toBe('update');
    expect(result.fields).toEqual([]);
    expect(result.text).toBe('修改 矩形');
  });

  it('删除：文字带旧内容，图片带文件名', () => {
    expect(
      describeElementChange({
        opKind: 'delete',
        type: 'text',
        before: { type: 'text', data: { id: 't1', text: '旧标题' } },
      }).text,
    ).toBe('删除 文字「旧标题」');

    expect(
      describeElementChange({
        opKind: 'delete',
        type: 'image',
        before: { type: 'image', data: { id: 'i1', fileId: 'a', fileName: 'team-photo.png' } },
      }).text,
    ).toBe('删除 图片 team-photo.png');
  });

  it('同一批同类操作聚合成一条摘要', () => {
    expect(batchSummaryText('move', 3)).toBe('移动 3 个元素');
    expect(batchSummaryText('delete', 5)).toBe('删除 5 个元素');
  });
});
