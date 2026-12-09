/** 化工 P&ID：6 张流程 + 84 个元件（按通用约定自绘，不复制 ISA 符号库） */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec } from "./kit";

function scene(slug: string, title: string, nodes: Parameters<typeof panelTemplate>[3], links: Array<[number, number]>, notes: string[]): Template {
  return { slug, cat: "pid", prio: "P1", name: title, build: (p: Palette) => panelTemplate(p, `sakura.pid.${slug}`, title, nodes, links, notes) };
}

export const PID_TEMPLATES: Template[] = [
  scene("reactor", "反应釜流程", [
    { label: "原料罐", x: 40, y: 45, w: 120 }, { label: "进料泵", x: 200, y: 45, fill: "accent" },
    { label: "反应釜", x: 350, y: 35, w: 130, h: 64 }, { label: "冷凝器", x: 530, y: 35 },
    { label: "回流罐", x: 530, y: 145, fill: "wash" }, { label: "出料泵", x: 350, y: 150 },
    { label: "产品罐", x: 180, y: 150 }, { label: "温控回路", x: 40, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [2, 7]], ["标注温度、压力、液位控制回路与联锁。"]),
  scene("distillation", "精馏塔流程", [
    { label: "进料预热器", x: 40, y: 45 }, { label: "精馏塔", x: 200, y: 30, w: 110, h: 80, fill: "accent" },
    { label: "塔顶冷凝器", x: 360, y: 35 }, { label: "回流罐", x: 520, y: 35, fill: "wash" },
    { label: "再沸器", x: 360, y: 145 }, { label: "塔底泵", x: 520, y: 145 },
    { label: "回流泵", x: 200, y: 150 }, { label: "产品冷却器", x: 40, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [3, 6], [6, 1], [1, 4], [1, 5], [5, 7]], ["标注理论板数、回流比与塔压控制。"]),
  scene("heat-exchanger", "换热站流程", [
    { label: "一次侧供水", x: 40, y: 45, w: 140 }, { label: "板式换热器", x: 220, y: 35, w: 130, h: 64, fill: "accent" },
    { label: "二次侧供水", x: 400, y: 45, w: 140 }, { label: "循环泵", x: 220, y: 150 },
    { label: "补水装置", x: 40, y: 150, fill: "wash" }, { label: "温控阀", x: 400, y: 150 },
    { label: "热量表", x: 540, y: 150 }, { label: "定压罐", x: 540, y: 45, fill: "wash" },
  ], [[0, 1], [1, 2], [2, 3], [3, 1], [4, 3], [1, 5], [2, 6], [2, 7]], ["标注一二次侧温度、压差与补水定压值。"]),
  scene("tank-farm", "储罐区", [
    { label: "储罐 A", x: 40, y: 45, h: 70, fill: "wash" }, { label: "储罐 B", x: 190, y: 45, h: 70, fill: "wash" },
    { label: "储罐 C", x: 340, y: 45, h: 70, fill: "wash" }, { label: "装车泵", x: 490, y: 45, fill: "accent" },
    { label: "氮封系统", x: 40, y: 160, dash: true }, { label: "呼吸阀", x: 190, y: 160 },
    { label: "围堰", x: 340, y: 160, w: 130 }, { label: "装车台", x: 490, y: 160 },
  ], [[0, 3], [1, 3], [2, 3], [3, 7], [4, 0], [5, 1]], ["标注罐容、液位联锁、氮封压力与围堰容积。"]),
  scene("utilities", "公用工程", [
    { label: "蒸汽锅炉", x: 40, y: 45 }, { label: "分汽缸", x: 200, y: 45, fill: "accent" },
    { label: "空压机", x: 360, y: 45 }, { label: "制氮机", x: 520, y: 45 },
    { label: "循环水站", x: 40, y: 150, fill: "wash" }, { label: "冷冻水站", x: 200, y: 150 },
    { label: "软化水", x: 360, y: 150 }, { label: "凝结水回收", x: 520, y: 150 },
  ], [[0, 1], [1, 4], [2, 5], [3, 6], [5, 7], [1, 7]], ["标注蒸汽等级、露点、压力与备用能力。"]),
  scene("wastewater", "污水预处理", [
    { label: "调节池", x: 40, y: 45, w: 120, fill: "wash" }, { label: "提升泵", x: 200, y: 45, fill: "accent" },
    { label: "中和池", x: 350, y: 35, w: 120, h: 62 }, { label: "混凝沉淀", x: 520, y: 45 },
    { label: "污泥池", x: 40, y: 160 }, { label: "压滤机", x: 200, y: 160 },
    { label: "出水监测", x: 360, y: 160 }, { label: "事故池", x: 520, y: 160, fill: "wash" },
  ], [[0, 1], [1, 2], [2, 3], [3, 6], [2, 4], [4, 5], [3, 7]], ["标注 pH、COD、流量与事故排放切换逻辑。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "reactor", name: "反应釜", kind: "tank" }, { slug: "column", name: "精馏塔", kind: "tank" },
  { slug: "heat-exchanger", name: "换热器", kind: "hx" }, { slug: "tank", name: "储罐", kind: "tank" },
  { slug: "centrifugal-pump", name: "离心泵", kind: "pump" }, { slug: "recip-pump", name: "往复泵", kind: "pump" },
  { slug: "compressor", name: "压缩机", kind: "gear" }, { slug: "blower", name: "鼓风机", kind: "fan" },
  { slug: "filter", name: "过滤器", kind: "filter" }, { slug: "centrifuge", name: "离心机", kind: "fan" },
  { slug: "dryer", name: "干燥器", kind: "box" }, { slug: "crystallizer", name: "结晶器", kind: "tank" },
  { slug: "mixer", name: "混合器", kind: "gear" }, { slug: "separator", name: "分离器", kind: "tank" },
  { slug: "gate-valve", name: "闸阀", kind: "valve" }, { slug: "globe-valve", name: "截止阀", kind: "valve" },
  { slug: "ball-valve", name: "球阀", kind: "valve" }, { slug: "butterfly-valve", name: "蝶阀", kind: "valve" },
  { slug: "check-valve", name: "止回阀", kind: "valve" }, { slug: "safety-valve", name: "安全阀", kind: "valve" },
  { slug: "pressure-reducing", name: "减压阀", kind: "valve" }, { slug: "control-valve", name: "调节阀", kind: "valve" },
  { slug: "steam-trap", name: "疏水阀", kind: "valve" }, { slug: "diaphragm-valve", name: "隔膜阀", kind: "valve" },
  { slug: "plug-valve", name: "旋塞阀", kind: "valve" }, { slug: "motor-valve", name: "电动阀", kind: "valve" },
  { slug: "pneumatic-valve", name: "气动阀", kind: "valve" }, { slug: "rupture-disc", name: "爆破片", kind: "circle" },
  { slug: "temp-transmitter", name: "温度变送器", kind: "circle" }, { slug: "press-transmitter", name: "压力变送器", kind: "circle" },
  { slug: "flowmeter", name: "流量计", kind: "chart" }, { slug: "level-gauge", name: "液位计", kind: "chart" },
  { slug: "analyzer", name: "分析仪", kind: "box" }, { slug: "ph-meter", name: "pH 计", kind: "circle" },
  { slug: "density-meter", name: "密度计", kind: "circle" }, { slug: "weigh-scale", name: "称重仪", kind: "chart" },
  { slug: "thermometer", name: "就地温度计", kind: "circle" }, { slug: "pressure-gauge", name: "就地压力表", kind: "circle" },
  { slug: "flow-switch", name: "流量开关", kind: "circle" }, { slug: "level-switch", name: "液位开关", kind: "circle" },
  { slug: "control-valve-i", name: "控制阀", kind: "valve" }, { slug: "recorder", name: "记录仪", kind: "chart" },
  { slug: "dcs", name: "DCS 控制器", kind: "box" }, { slug: "plc", name: "PLC", kind: "box" },
  { slug: "process-line", name: "工艺管线", kind: "pipe" }, { slug: "utility-line", name: "公用工程管线", kind: "pipe" },
  { slug: "steam-line", name: "蒸汽管线", kind: "pipe" }, { slug: "cooling-line", name: "冷却水管", kind: "pipe" },
  { slug: "tracing-line", name: "伴热管", kind: "pipe" }, { slug: "insulated-line", name: "保温管", kind: "pipe" },
  { slug: "hose", name: "软管", kind: "pipe" }, { slug: "flange", name: "法兰", kind: "pipe" },
  { slug: "reducer", name: "异径管", kind: "pipe" }, { slug: "tee", name: "三通", kind: "pipe" },
  { slug: "elbow", name: "弯头", kind: "pipe" }, { slug: "blind", name: "盲板", kind: "pipe" },
  { slug: "sight-glass", name: "视镜", kind: "circle" }, { slug: "pipe-support", name: "管道支架", kind: "box" },
  { slug: "boiler", name: "蒸汽锅炉", kind: "box" }, { slug: "cooling-tower", name: "冷却塔", kind: "fan" },
  { slug: "air-compressor", name: "空压机", kind: "gear" }, { slug: "nitrogen", name: "制氮机", kind: "box" },
  { slug: "chiller", name: "冷水机组", kind: "box" }, { slug: "circulating-pump", name: "循环水泵", kind: "pump" },
  { slug: "softener", name: "软化水装置", kind: "tank" }, { slug: "deaerator", name: "除氧器", kind: "tank" },
  { slug: "condensate-tank", name: "凝结水罐", kind: "tank" }, { slug: "flare", name: "火炬", kind: "pipe" },
  { slug: "wastewater-pond", name: "废水池", kind: "tank" }, { slug: "accident-pond", name: "事故池", kind: "tank" },
  { slug: "breather-valve", name: "呼吸阀", kind: "valve" }, { slug: "flame-arrestor", name: "阻火器", kind: "filter" },
  { slug: "nitrogen-seal", name: "氮封装置", kind: "box" }, { slug: "static-grounding", name: "静电接地", kind: "pipe" },
  { slug: "gas-detector", name: "可燃气体探测器", kind: "alert" }, { slug: "toxic-detector", name: "有毒气体探测器", kind: "alert" },
  { slug: "flame-detector", name: "火焰探测器", kind: "alert" }, { slug: "fire-monitor", name: "消防炮", kind: "pipe" },
  { slug: "eyewash", name: "洗眼器", kind: "circle" }, { slug: "emergency-shutoff", name: "紧急切断阀", kind: "valve" },
  { slug: "relief-manhole", name: "泄压人孔", kind: "circle" }, { slug: "blast-wall", name: "防爆墙", kind: "box" },
  { slug: "cofferdam", name: "围堰", kind: "box" }, { slug: "emergency-fan", name: "事故风机", kind: "fan" },
];

export const PID_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-pid-${spec.slug}`,
  cat: "pid",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.pid.el-pid-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-pid-${slug}`;

export const PID_MAP = ensureCoverage({
  reactor: [s("reactor"), s("centrifugal-pump"), s("heat-exchanger"), s("control-valve"), s("temp-transmitter"), s("press-transmitter")],
  distillation: [s("column"), s("heat-exchanger"), s("centrifugal-pump"), s("control-valve"), s("level-gauge"), s("level-switch")],
  "heat-exchanger": [s("heat-exchanger"), s("circulating-pump"), s("control-valve"), s("temp-transmitter"), s("flowmeter")],
  "tank-farm": [s("tank"), s("centrifugal-pump"), s("breather-valve"), s("level-gauge"), s("nitrogen-seal")],
  utilities: [s("boiler"), s("cooling-tower"), s("air-compressor"), s("nitrogen"), s("chiller"), s("circulating-pump")],
  wastewater: [s("wastewater-pond"), s("centrifugal-pump"), s("filter"), s("ph-meter"), s("flowmeter"), s("accident-pond")],
}, PID_TEMPLATES.map((template) => template.slug), PID_COMPONENTS.map((component) => component.slug));
