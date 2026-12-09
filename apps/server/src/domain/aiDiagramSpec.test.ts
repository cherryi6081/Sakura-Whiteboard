import { describe, expect, it } from 'vitest';
import { DiagramSpecError, extractJsonObject, parseDiagramSpec } from './aiDiagramSpec.js';

describe('extractJsonObject', () => {
  it('容忍 ```json 代码块与前后解释文字', () => {
    expect(extractJsonObject('好的：\n```json\n{"a":1}\n```\n希望有帮助')).toEqual({ a: 1 });
  });

  it('容忍没有代码块但前后有说明文字', () => {
    expect(extractJsonObject('这是结果 {"a":{"b":2}} 结束')).toEqual({ a: { b: 2 } });
  });

  it('非 JSON 抛 DiagramSpecError', () => {
    expect(() => extractJsonObject('对不起，我无法生成')).toThrow(DiagramSpecError);
  });
});

describe('parseDiagramSpec / flowchart', () => {
  const raw = JSON.stringify({
    title: '注册流程',
    nodes: [
      { id: 'n1', label: '开始', kind: 'start' },
      { id: 'n2', label: '填写手机号' },
      { id: 'n3', label: '手机号合法？', kind: 'decision' },
      { id: 'n4', label: '发送验证码' },
      { id: 'n5', label: '注册成功', kind: 'end' },
    ],
    edges: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' },
      { from: 'n3', to: 'n4', label: '是' },
      { from: 'n3', to: 'n5', label: '否' },
      { from: 'n4', to: 'n5' },
    ],
  });

  it('规范化节点/连线并推断图形语义', () => {
    const spec = parseDiagramSpec(raw, 'flowchart');
    expect(spec.kind).toBe('flowchart');
    expect(spec.title).toBe('注册流程');
    expect(spec.nodes).toHaveLength(5);
    expect(spec.edges).toHaveLength(5);
    expect(spec.nodes.find((node) => node.id === 'n1')?.kind).toBe('start');
    expect(spec.nodes.find((node) => node.id === 'n5')?.kind).toBe('end');
    expect(spec.nodes.find((node) => node.id === 'n3')?.kind).toBe('decision');
    expect(spec.edges.find((edge) => edge.label === '是')?.to).toBe('n4');
  });

  it('兼容字段别名（key/text/source/target）', () => {
    const spec = parseDiagramSpec(
      JSON.stringify({
        nodes: [
          { key: 'a', text: '开始' },
          { key: 'b', name: '结束' },
        ],
        edges: [{ source: 'a', target: 'b' }],
      }),
      'flowchart',
    );
    expect(spec.nodes.map((node) => node.id)).toEqual(['a', 'b']);
    expect(spec.edges[0]).toMatchObject({ from: 'a', to: 'b' });
  });

  it('流程图有环时拒绝', () => {
    const cyclic = JSON.stringify({
      nodes: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      edges: [
        { from: 'a', to: 'b' },
        { from: 'b', to: 'a' },
      ],
    });
    expect(() => parseDiagramSpec(cyclic, 'flowchart')).toThrow(/无环/);
  });

  it('引用不存在的节点时拒绝', () => {
    const broken = JSON.stringify({
      nodes: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      edges: [{ from: 'a', to: 'missing' }],
    });
    expect(() => parseDiagramSpec(broken, 'flowchart')).toThrow(/不存在的节点/);
  });
});

describe('parseDiagramSpec / mindmap', () => {
  it('单根树结构通过', () => {
    const spec = parseDiagramSpec(
      JSON.stringify({
        nodes: [
          { id: 'r', label: '产品发布' },
          { id: 'a', label: '市场' },
          { id: 'b', label: '研发' },
          { id: 'a1', label: '预热' },
        ],
        edges: [
          { from: 'r', to: 'a' },
          { from: 'r', to: 'b' },
          { from: 'a', to: 'a1' },
        ],
      }),
      'mindmap',
    );
    expect(spec.nodes.find((node) => node.id === 'r')?.kind).toBe('topic');
    expect(spec.nodes.find((node) => node.id === 'a1')?.kind).toBe('subtopic');
  });

  it('多个根节点时拒绝', () => {
    const spec = JSON.stringify({
      nodes: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
        { id: 'c', label: 'C' },
      ],
      edges: [{ from: 'a', to: 'c' }],
    });
    expect(() => parseDiagramSpec(spec, 'mindmap')).toThrow(/只有一个根节点/);
  });
});

describe('parseDiagramSpec / swimlane', () => {
  it('按 lanes 顺序保留泳道，并补齐缺失/非法泳道', () => {
    const spec = parseDiagramSpec(
      JSON.stringify({
        lanes: ['用户', '客服'],
        nodes: [
          { id: 'u1', label: '提交退款', lane: '用户' },
          { id: 's1', label: '审核', lane: '客服' },
          { id: 'x1', label: '补充说明', lane: '仓库' },
          { id: 'u2', label: '完成', lane: '用户' },
        ],
        edges: [
          { from: 'u1', to: 's1' },
          { from: 's1', to: 'x1' },
          { from: 'x1', to: 'u2' },
        ],
      }),
      'swimlane',
    );
    expect(spec.lanes).toEqual(['用户', '客服', '仓库']);
    expect(spec.nodes.every((node) => node.lane && spec.lanes?.includes(node.lane))).toBe(true);
  });

  it('没有任何 lane 时回落到「流程」', () => {
    const spec = parseDiagramSpec(
      JSON.stringify({
        nodes: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
        edges: [{ from: 'a', to: 'b' }],
      }),
      'swimlane',
    );
    expect(spec.lanes).toEqual(['流程']);
  });
});

describe('parseDiagramSpec / 规模与结构', () => {
  it('节点少于 2 或缺少 edges 时拒绝', () => {
    expect(() =>
      parseDiagramSpec(JSON.stringify({ nodes: [{ id: 'a', label: 'A' }], edges: [] }), 'flowchart'),
    ).toThrow(DiagramSpecError);
    expect(() =>
      parseDiagramSpec(JSON.stringify({ nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }), 'flowchart'),
    ).toThrow(/edges/);
  });

  it('自环与重复 id 拒绝', () => {
    expect(() =>
      parseDiagramSpec(
        JSON.stringify({
          nodes: [
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' },
          ],
          edges: [{ from: 'a', to: 'a' }],
        }),
        'flowchart',
      ),
    ).toThrow(/自环/);

    expect(() =>
      parseDiagramSpec(
        JSON.stringify({
          nodes: [
            { id: 'a', label: 'A' },
            { id: 'a', label: 'A2' },
          ],
          edges: [{ from: 'a', to: 'b' }],
        }),
        'flowchart',
      ),
    ).toThrow(/重复/);
  });
});
