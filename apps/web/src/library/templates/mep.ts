/** 暖通给排水消防 MEP：8 张系统图 + 76 个元件（通用线框，不复制标准符号库） */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec, type PanelNode } from "./kit";

function scene(slug: string, title: string, nodes: PanelNode[], links: Array<[number, number]>, notes: string[]) {
  return { slug, cat: "mep" as const, prio: "P1" as const, name: title, build: (p: Palette) => panelTemplate(p, `sakura.mep.${slug}`, title, nodes, links, notes) };
}

export const MEP_TEMPLATES: Template[] = [
  scene("hvac-plan", "空调风管平面", [
    { label: "空气处理机组", x: 40, y: 60, w: 130, h: 56, fill: "accent" },
    { label: "送风干管", x: 210, y: 60, w: 150, h: 40 },
    { label: "送风口组", x: 400, y: 40 }, { label: "回风口组", x: 400, y: 130 },
    { label: "排风机组", x: 400, y: 220 }, { label: "风阀 / 防火阀", x: 210, y: 150, fill: "wash" },
  ], [[0, 1], [1, 2], [1, 3], [3, 4], [0, 5]], ["风管标注截面尺寸与风量；风口定位以轴线为准。"]),
  scene("plumbing-plan", "给水平面", [
    { label: "生活水箱", x: 40, y: 50, w: 120, fill: "wash" }, { label: "变频给水泵", x: 200, y: 50, fill: "accent" },
    { label: "给水干管", x: 360, y: 50, w: 150, h: 40 }, { label: "用水点 A", x: 380, y: 140 },
    { label: "用水点 B", x: 500, y: 140 }, { label: "水表 / 阀门", x: 200, y: 150, fill: "wash" },
  ], [[0, 1], [1, 2], [2, 3], [2, 4], [1, 5]], ["管径、标高与坡度标在管线上方；冷热水用线型区分。"]),
  scene("sprinkler-plan", "自动喷水灭火平面", [
    { label: "消防水池", x: 40, y: 45, fill: "wash" }, { label: "喷淋泵组", x: 40, y: 140, fill: "accent" },
    { label: "湿式报警阀", x: 200, y: 90 }, { label: "配水干管", x: 350, y: 60, w: 160, h: 40 },
    { label: "喷头阵列", x: 360, y: 150 }, { label: "末端试水", x: 510, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], ["喷头按危险等级布置；标注动作温度与流量系数。"]),
  scene("drainage-plan", "排水平面", [
    { label: "卫生器具", x: 40, y: 50 }, { label: "排水横管", x: 200, y: 50, w: 150, h: 40 },
    { label: "检查井", x: 390, y: 45, round: true }, { label: "化粪池", x: 390, y: 145, fill: "wash" },
    { label: "市政接驳", x: 530, y: 145 }, { label: "通气管", x: 200, y: 145, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]], ["排水横管标注管径、坡度与流向；通气管单独表示。"]),
  scene("cleanroom", "洁净空调系统", [
    { label: "新风机组", x: 40, y: 50, fill: "accent" }, { label: "中效过滤", x: 200, y: 50 },
    { label: "高效过滤 H13", x: 360, y: 50 }, { label: "洁净区 ISO 7", x: 520, y: 45, fill: "wash", h: 58 },
    { label: "回风夹道", x: 360, y: 160, dash: true }, { label: "排风机组", x: 200, y: 160 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], ["压差 +10 Pa；换气次数与温湿度按工艺要求。"]),
  scene("pump-room", "泵房布置", [
    { label: "生活水箱", x: 40, y: 50, w: 130, fill: "wash" }, { label: "1# 生活泵", x: 220, y: 50 },
    { label: "2# 生活泵", x: 360, y: 50 }, { label: "消防泵", x: 500, y: 50, fill: "accent" },
    { label: "分水器", x: 220, y: 150, w: 150 }, { label: "集水坑", x: 420, y: 150, w: 130, fill: "wash" },
  ], [[0, 1], [0, 2], [1, 4], [2, 4], [3, 4], [4, 5]], ["泵组检修空间 ≥ 0.8 m；进出水管设软接与压力表。"]),
  scene("kitchen-exhaust", "厨房排烟", [
    { label: "灶台排风罩", x: 40, y: 50, w: 130 }, { label: "排烟风机", x: 220, y: 50, fill: "accent" },
    { label: "油烟净化器", x: 380, y: 50 }, { label: "屋顶排放", x: 540, y: 45, round: true },
    { label: "补风机组", x: 220, y: 150 }, { label: "岗位送风", x: 400, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [4, 5]], ["排烟管道风速 ≤ 10 m/s；净化设备前后设检修阀。"]),
  scene("riser", "管井立管", [
    { label: "给水立管", x: 50, y: 50, h: 90 }, { label: "排水立管", x: 190, y: 50, h: 90 },
    { label: "消防立管", x: 330, y: 50, h: 90, fill: "accent" }, { label: "空调水立管", x: 470, y: 50, h: 90 },
    { label: "L1 支管", x: 50, y: 180 }, { label: "L2 支管", x: 190, y: 180 },
    { label: "L3 支管", x: 330, y: 180 }, { label: "L4 支管", x: 470, y: 180 },
  ], [[0, 4], [1, 5], [2, 6], [3, 7]], ["立管编号、管径、阀门与支管标高逐层标注。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "supply-diffuser", name: "送风口", kind: "fan" }, { slug: "return-diffuser", name: "回风口", kind: "fan" },
  { slug: "exhaust-diffuser", name: "排风口", kind: "fan" }, { slug: "duct", name: "风管", kind: "pipe" },
  { slug: "flex-duct", name: "软接", kind: "pipe" }, { slug: "duct-damper", name: "风阀", kind: "valve" },
  { slug: "fire-damper", name: "防火阀", kind: "valve" }, { slug: "smoke-damper", name: "排烟阀", kind: "valve" },
  { slug: "fan-coil", name: "风机盘管", kind: "fan" }, { slug: "fresh-air-unit", name: "新风机组", kind: "box" },
  { slug: "ahu", name: "空调机组", kind: "box" }, { slug: "silencer", name: "消声器", kind: "pipe" },
  { slug: "chiller", name: "冷水机组", kind: "box" }, { slug: "cooling-tower", name: "冷却塔", kind: "fan" },
  { slug: "water-pump", name: "水泵", kind: "pump" }, { slug: "expansion-tank", name: "膨胀水箱", kind: "tank" },
  { slug: "water-header", name: "分水器", kind: "pipe" }, { slug: "water-collector", name: "集水器", kind: "pipe" },
  { slug: "water-pipe", name: "水管", kind: "pipe" }, { slug: "water-valve", name: "阀门", kind: "valve" },
  { slug: "water-filter", name: "过滤器", kind: "filter" }, { slug: "pressure-gauge", name: "压力表", kind: "circle" },
  { slug: "thermometer", name: "温度计", kind: "circle" }, { slug: "flow-meter", name: "流量计", kind: "chart" },
  { slug: "water-tank", name: "生活水箱", kind: "tank" }, { slug: "supply-pump", name: "给水泵", kind: "pump" },
  { slug: "water-meter", name: "水表", kind: "chart" }, { slug: "floor-drain", name: "地漏", kind: "circle" },
  { slug: "cleanout", name: "清扫口", kind: "circle" }, { slug: "trap", name: "存水弯", kind: "pipe" },
  { slug: "inspection-well", name: "检查井", kind: "circle" }, { slug: "septic-tank", name: "化粪池", kind: "tank" },
  { slug: "grease-trap", name: "隔油池", kind: "tank" }, { slug: "roof-drain", name: "雨水斗", kind: "circle" },
  { slug: "rain-pipe", name: "雨水管", kind: "pipe" }, { slug: "sewage-pipe", name: "污水管", kind: "pipe" },
  { slug: "sprinkler-head", name: "喷淋头", kind: "circle" }, { slug: "alarm-valve", name: "湿式报警阀", kind: "valve" },
  { slug: "flow-indicator", name: "水流指示器", kind: "circle" }, { slug: "test-valve", name: "末端试水", kind: "valve" },
  { slug: "fire-pump", name: "消防水泵", kind: "pump" }, { slug: "fire-tank", name: "消防水箱", kind: "tank" },
  { slug: "hydrant", name: "消火栓", kind: "box" }, { slug: "pump-adapter", name: "水泵接合器", kind: "valve" },
  { slug: "signal-valve", name: "信号阀", kind: "valve" }, { slug: "orifice", name: "减压孔板", kind: "circle" },
  { slug: "extinguisher", name: "灭火器", kind: "cylinder" }, { slug: "gas-suppression", name: "气体灭火", kind: "cylinder" },
  { slug: "boiler", name: "锅炉", kind: "box" }, { slug: "plate-hx", name: "板式换热器", kind: "hx" },
  { slug: "air-source-hp", name: "风冷热泵", kind: "fan" }, { slug: "vrf", name: "多联机", kind: "box" },
  { slug: "floor-heating", name: "地暖分集水器", kind: "pipe" }, { slug: "radiator", name: "散热器", kind: "box" },
  { slug: "precision-ac", name: "恒温恒湿机", kind: "box" }, { slug: "dehumidifier", name: "除湿机", kind: "box" },
  { slug: "air-curtain", name: "空气幕", kind: "fan" }, { slug: "heat-recovery", name: "热回收机组", kind: "hx" },
  { slug: "reducer", name: "同心异径", kind: "pipe" }, { slug: "eccentric-reducer", name: "偏心异径", kind: "pipe" },
  { slug: "tee", name: "三通", kind: "pipe" }, { slug: "cross", name: "四通", kind: "pipe" },
  { slug: "elbow", name: "弯头", kind: "pipe" }, { slug: "flange", name: "法兰", kind: "pipe" },
  { slug: "hose", name: "软管", kind: "pipe" }, { slug: "support", name: "支架", kind: "box" },
  { slug: "sleeve", name: "套管", kind: "pipe" }, { slug: "insulation", name: "保温", kind: "pipe" },
  { slug: "dp-switch", name: "压差开关", kind: "circle" }, { slug: "thermostat", name: "温控器", kind: "box" },
  { slug: "motorized-valve", name: "电动阀", kind: "valve" }, { slug: "air-pressure-sensor", name: "风压传感器", kind: "wave" },
  { slug: "water-flow-switch", name: "水流量开关", kind: "circle" }, { slug: "ba-controller", name: "BA 控制器", kind: "box" },
  { slug: "energy-meter", name: "能量表", kind: "chart" }, { slug: "dp-gauge", name: "压差表", kind: "circle" },
];

export const MEP_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-mep-${spec.slug}`,
  cat: "mep",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.mep.el-mep-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-mep-${slug}`;

export const MEP_MAP = ensureCoverage({
  "hvac-plan": [s("supply-diffuser"), s("return-diffuser"), s("exhaust-diffuser"), s("duct"), s("duct-damper"), s("ahu"), s("fan-coil")],
  "plumbing-plan": [s("water-tank"), s("supply-pump"), s("water-pipe"), s("water-valve"), s("water-meter"), s("floor-drain")],
  "sprinkler-plan": [s("sprinkler-head"), s("alarm-valve"), s("flow-indicator"), s("test-valve"), s("signal-valve"), s("fire-pump")],
  "drainage-plan": [s("floor-drain"), s("cleanout"), s("trap"), s("inspection-well"), s("sewage-pipe"), s("rain-pipe")],
  cleanroom: [s("fresh-air-unit"), s("ahu"), s("duct"), s("fire-damper"), s("precision-ac"), s("dp-gauge")],
  "pump-room": [s("water-pump"), s("supply-pump"), s("fire-pump"), s("pressure-gauge"), s("water-valve"), s("support")],
  "kitchen-exhaust": [s("exhaust-diffuser"), s("duct"), s("smoke-damper"), s("air-curtain"), s("dehumidifier")],
  riser: [s("water-pipe"), s("sewage-pipe"), s("rain-pipe"), s("water-valve"), s("sleeve"), s("insulation")],
}, MEP_TEMPLATES.map((template) => template.slug), MEP_COMPONENTS.map((component) => component.slug));
