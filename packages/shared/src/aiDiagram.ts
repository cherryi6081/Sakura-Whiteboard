import { z } from 'zod';

/**
 * AI 可编辑图表（v1.2）的共享契约。
 *
 * 模型只负责产出「节点 + 连线」的语义结构，坐标由服务端布局器计算；
 * 前端拿到 `AiDiagramPlan` 后转成原生 Excalidraw 元素插入画布，
 * 因此这里不包含任何图片 / 资产字段。
 */

export const AI_DIAGRAM_KINDS = ['flowchart', 'mindmap', 'swimlane'] as const;
export type AiDiagramKind = (typeof AI_DIAGRAM_KINDS)[number];

export const aiDiagramKindSchema = z.enum(AI_DIAGRAM_KINDS);

export const AI_DIAGRAM_KIND_LABEL: Record<AiDiagramKind, string> = {
  flowchart: '流程图',
  mindmap: '思维导图',
  swimlane: '泳道图',
};

/** 提示词上限（与位图生成保持一致的输入体验）。 */
export const AI_DIAGRAM_PROMPT_MAX = 800;
/** 模型输出规模上限：太多节点既排不下，也不适合一张可读的图。 */
export const AI_DIAGRAM_MAX_NODES = 40;
export const AI_DIAGRAM_MAX_EDGES = 80;
export const AI_DIAGRAM_LABEL_MAX = 80;
export const AI_DIAGRAM_LANE_MAX = 8;

export const AI_DIAGRAM_SHAPES = ['rectangle', 'ellipse', 'diamond'] as const;
export type AiDiagramShape = (typeof AI_DIAGRAM_SHAPES)[number];

const pointSchema = z.tuple([z.number().finite(), z.number().finite()]);

export const aiDiagramNodePlanSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(AI_DIAGRAM_LABEL_MAX),
  shape: z.enum(AI_DIAGRAM_SHAPES),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  /** 层级：流程图 = 行，思维导图 = 深度，泳道图 = 流程列 */
  level: z.number().int().nonnegative(),
  /** 仅泳道图使用 */
  lane: z.string().max(24).optional(),
});
export type AiDiagramNodePlan = z.infer<typeof aiDiagramNodePlanSchema>;

export const aiDiagramEdgePlanSchema = z.object({
  id: z.string().min(1).max(64),
  from: z.string().min(1).max(64),
  to: z.string().min(1).max(64),
  label: z.string().max(40).optional(),
  /** 绝对坐标的折线；首尾点分别落在起点/终点节点边界上 */
  points: z.array(pointSchema).min(2).max(12),
});
export type AiDiagramEdgePlan = z.infer<typeof aiDiagramEdgePlanSchema>;

export const aiDiagramLanePlanSchema = z.object({
  name: z.string().min(1).max(24),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  headerWidth: z.number().finite().positive(),
});
export type AiDiagramLanePlan = z.infer<typeof aiDiagramLanePlanSchema>;

export const aiDiagramPlanSchema = z.object({
  kind: aiDiagramKindSchema,
  title: z.string().max(AI_DIAGRAM_LABEL_MAX).optional(),
  nodes: z.array(aiDiagramNodePlanSchema).min(2).max(AI_DIAGRAM_MAX_NODES),
  edges: z.array(aiDiagramEdgePlanSchema).min(1).max(AI_DIAGRAM_MAX_EDGES),
  lanes: z.array(aiDiagramLanePlanSchema).max(AI_DIAGRAM_LANE_MAX).optional(),
  /** 布局包围盒（不含插入时按视口做的平移） */
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
});
export type AiDiagramPlan = z.infer<typeof aiDiagramPlanSchema>;

/** 生成接口的响应体。 */
export type AiDiagramGenerateResponse = { plan: AiDiagramPlan };

/** 状态接口：前端面板据此展示是否已配置、支持的类型与提示词上限。 */
export type AiDiagramStatus = {
  configured: boolean;
  model: string;
  kinds: AiDiagramKind[];
  promptMax: number;
};
