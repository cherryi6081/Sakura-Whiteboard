/** 数据与 AI 符号：8 张流程图 + 68 个元件 */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec } from "./kit";

function scene(slug: string, title: string, nodes: Parameters<typeof panelTemplate>[3], links: Array<[number, number]>, notes: string[]): Template {
  return { slug, cat: "ai", prio: "P1", name: title, build: (p: Palette) => panelTemplate(p, `sakura.ai.${slug}`, title, nodes, links, notes) };
}

export const AI_TEMPLATES: Template[] = [
  scene("data-pipeline", "数据管道", [
    { label: "业务数据源", x: 40, y: 45 }, { label: "采集 / 同步", x: 200, y: 45, fill: "accent" },
    { label: "对象存储", x: 360, y: 45 }, { label: "清洗与标注", x: 520, y: 45 },
    { label: "数据仓库", x: 200, y: 150, fill: "wash" }, { label: "特征表", x: 360, y: 150 },
    { label: "训练 / 分析", x: 520, y: 150 }, { label: "数据质量", x: 40, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 4]], ["标注数据口径、更新频率与质量门槛。"]),
  scene("ml-lifecycle", "ML 生命周期", [
    { label: "问题定义", x: 40, y: 45 }, { label: "数据准备", x: 200, y: 45, fill: "accent" },
    { label: "特征工程", x: 360, y: 45 }, { label: "模型训练", x: 520, y: 45 },
    { label: "评估验证", x: 200, y: 150, fill: "wash" }, { label: "部署上线", x: 360, y: 150 },
    { label: "监控漂移", x: 520, y: 150 }, { label: "迭代回流", x: 40, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 1]], ["标注验收指标、回滚条件与版本策略。"]),
  scene("llm-app", "LLM 应用架构", [
    { label: "用户输入", x: 40, y: 45 }, { label: "提示词编排", x: 200, y: 45, fill: "accent" },
    { label: "检索增强", x: 360, y: 45 }, { label: "模型调用", x: 520, y: 45 },
    { label: "工具 / 函数", x: 200, y: 150, fill: "wash" }, { label: "输出护栏", x: 360, y: 150 },
    { label: "评测与反馈", x: 520, y: 150 }, { label: "会话记忆", x: 40, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5], [5, 6], [7, 1]], ["标注上下文窗口、调用成本与内容安全策略。"]),
  scene("rag", "RAG 流程", [
    { label: "文档 / 知识库", x: 40, y: 45 }, { label: "切分清洗", x: 200, y: 45, fill: "accent" },
    { label: "向量化", x: 360, y: 45 }, { label: "向量库", x: 520, y: 45 },
    { label: "用户问题", x: 40, y: 150, fill: "wash" }, { label: "检索召回", x: 200, y: 150 },
    { label: "重排", x: 360, y: 150 }, { label: "生成回答", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [3, 5], [7, 4]], ["标注分块大小、召回数量与引用来源。"]),
  scene("training", "模型训练", [
    { label: "训练数据", x: 40, y: 45 }, { label: "数据加载", x: 200, y: 45, fill: "accent" },
    { label: "分布式训练", x: 360, y: 45 }, { label: "检查点", x: 520, y: 45 },
    { label: "超参搜索", x: 40, y: 150, fill: "wash" }, { label: "实验跟踪", x: 200, y: 150 },
    { label: "评估指标", x: 360, y: 150 }, { label: "模型注册", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [4, 2], [2, 5], [5, 6], [6, 7]], ["标注算力配额、断点续训与实验命名规范。"]),
  scene("serving", "模型服务", [
    { label: "模型仓库", x: 40, y: 45 }, { label: "推理服务", x: 200, y: 45, fill: "accent" },
    { label: "模型路由", x: 360, y: 45 }, { label: "业务调用", x: 520, y: 45 },
    { label: "灰度 / A-B", x: 40, y: 150, fill: "wash" }, { label: "监控告警", x: 200, y: 150 },
    { label: "限流配额", x: 360, y: 150 }, { label: "自动回滚", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [4, 2], [1, 5], [2, 6], [5, 7]], ["标注延迟、吞吐、GPU 利用率与降级策略。"]),
  scene("feature-platform", "特征平台", [
    { label: "流式数据", x: 40, y: 45 }, { label: "批式数据", x: 40, y: 150, fill: "wash" },
    { label: "特征计算", x: 200, y: 90, h: 60, fill: "accent" }, { label: "特征存储", x: 380, y: 90, h: 60 },
    { label: "在线服务", x: 540, y: 45 }, { label: "离线训练", x: 540, y: 150 },
    { label: "特征血缘", x: 200, y: 210 }, { label: "一致性校验", x: 380, y: 210, dash: true },
  ], [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [2, 6], [3, 7]], ["标注在线/离线一致性、TTL 与回填策略。"]),
  scene("agent-flow", "Agent 工作流", [
    { label: "用户目标", x: 40, y: 45 }, { label: "规划器", x: 200, y: 45, fill: "accent" },
    { label: "工具调用", x: 360, y: 45 }, { label: "执行器", x: 520, y: 45 },
    { label: "结果校验", x: 200, y: 150, fill: "wash" }, { label: "人机审批", x: 360, y: 150 },
    { label: "记忆 / 状态", x: 520, y: 150 }, { label: "失败重试", x: 40, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [7, 1]], ["标注工具白名单、审批节点与最大步数。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "data-source", name: "数据源", kind: "cylinder" }, { slug: "dataset", name: "数据集", kind: "stack" },
  { slug: "cleaning", name: "数据清洗", kind: "filter" }, { slug: "labeling", name: "数据标注", kind: "id" },
  { slug: "feature-eng", name: "特征工程", kind: "gear" }, { slug: "feature-store", name: "特征存储", kind: "storage" },
  { slug: "train-set", name: "训练集", kind: "container" }, { slug: "val-set", name: "验证集", kind: "container" },
  { slug: "test-set", name: "测试集", kind: "container" }, { slug: "data-version", name: "数据版本", kind: "stack" },
  { slug: "lineage", name: "数据血缘", kind: "nodes" }, { slug: "data-quality", name: "数据质量", kind: "shield" },
  { slug: "model", name: "模型", kind: "hex" }, { slug: "pretrained", name: "预训练模型", kind: "hex" },
  { slug: "fine-tuned", name: "微调模型", kind: "hex" }, { slug: "weights", name: "模型权重", kind: "storage" },
  { slug: "model-card", name: "模型卡", kind: "doc" }, { slug: "evaluation", name: "模型评估", kind: "chart" },
  { slug: "model-registry", name: "模型注册", kind: "stack" }, { slug: "model-version", name: "模型版本", kind: "stack" },
  { slug: "compression", name: "模型压缩", kind: "gear" }, { slug: "distillation", name: "模型蒸馏", kind: "stream" },
  { slug: "quantization", name: "量化", kind: "gear" }, { slug: "pruning", name: "剪枝", kind: "filter" },
  { slug: "training-job", name: "训练任务", kind: "pipeline" }, { slug: "gpu-cluster", name: "GPU 集群", kind: "nodes" },
  { slug: "distributed", name: "分布式训练", kind: "mesh" }, { slug: "hpo", name: "超参搜索", kind: "gear" },
  { slug: "experiment", name: "实验跟踪", kind: "chart" }, { slug: "checkpoint", name: "检查点", kind: "storage" },
  { slug: "loss-curve", name: "损失曲线", kind: "chart" }, { slug: "early-stop", name: "早停", kind: "alert" },
  { slug: "augmentation", name: "数据增强", kind: "stack" }, { slug: "synthetic", name: "合成数据", kind: "stack" },
  { slug: "inference", name: "推理服务", kind: "box" }, { slug: "batch-inference", name: "批推理", kind: "pipeline" },
  { slug: "realtime-inference", name: "实时推理", kind: "stream" }, { slug: "model-router", name: "模型路由", kind: "balancer" },
  { slug: "model-cache", name: "模型缓存", kind: "cache" }, { slug: "canary-model", name: "灰度模型", kind: "chart" },
  { slug: "ab-test", name: "A/B 测试", kind: "chart" }, { slug: "monitoring", name: "监控", kind: "browser" },
  { slug: "drift", name: "漂移检测", kind: "wave" }, { slug: "rollback", name: "回滚", kind: "stream" },
  { slug: "rate-limit", name: "限流", kind: "gateway" }, { slug: "quota", name: "配额", kind: "chart" },
  { slug: "prompt", name: "提示词", kind: "doc" }, { slug: "context", name: "上下文", kind: "doc" },
  { slug: "embedding", name: "向量化", kind: "mesh" }, { slug: "vector-db", name: "向量库", kind: "storage" },
  { slug: "retriever", name: "检索器", kind: "filter" }, { slug: "reranker", name: "重排器", kind: "stream" },
  { slug: "generator", name: "生成器", kind: "hex" }, { slug: "tool-call", name: "工具调用", kind: "api" },
  { slug: "memory", name: "记忆", kind: "storage" }, { slug: "guardrail", name: "护栏", kind: "shield" },
  { slug: "eval-set", name: "评测集", kind: "doc" }, { slug: "human-feedback", name: "人工反馈", kind: "person" },
  { slug: "agent", name: "智能体", kind: "hex" }, { slug: "planner", name: "规划器", kind: "gear" },
  { slug: "executor", name: "执行器", kind: "box" }, { slug: "tool", name: "工具", kind: "api" },
  { slug: "multi-agent", name: "多智能体", kind: "nodes" }, { slug: "task-queue", name: "任务队列", kind: "queue" },
  { slug: "state-machine", name: "状态机", kind: "mesh" }, { slug: "session", name: "会话", kind: "phone" },
  { slug: "sandbox", name: "沙箱", kind: "lock" }, { slug: "approval", name: "审批", kind: "id" },
];

export const AI_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-ai-${spec.slug}`,
  cat: "ai",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.ai.el-ai-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-ai-${slug}`;

export const AI_MAP = ensureCoverage({
  "data-pipeline": [s("data-source"), s("dataset"), s("cleaning"), s("feature-store"), s("data-quality"), s("lineage")],
  "ml-lifecycle": [s("dataset"), s("feature-eng"), s("training-job"), s("evaluation"), s("model-registry"), s("drift")],
  "llm-app": [s("prompt"), s("retriever"), s("generator"), s("tool-call"), s("guardrail"), s("memory")],
  rag: [s("dataset"), s("embedding"), s("vector-db"), s("retriever"), s("reranker"), s("generator")],
  training: [s("train-set"), s("distributed"), s("hpo"), s("experiment"), s("checkpoint"), s("loss-curve")],
  serving: [s("inference"), s("model-router"), s("canary-model"), s("monitoring"), s("rate-limit"), s("rollback")],
  "feature-platform": [s("feature-eng"), s("feature-store"), s("lineage"), s("data-quality"), s("realtime-inference")],
  "agent-flow": [s("agent"), s("planner"), s("executor"), s("tool"), s("multi-agent"), s("approval")],
}, AI_TEMPLATES.map((template) => template.slug), AI_COMPONENTS.map((component) => component.slug));
