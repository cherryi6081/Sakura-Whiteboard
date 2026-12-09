/** 电气与自动化：6 张系统图 + 66 个元件 */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec } from "./kit";

function scene(slug: string, title: string, nodes: Parameters<typeof panelTemplate>[3], links: Array<[number, number]>, notes: string[]): Template {
  return { slug, cat: "elec", prio: "P1", name: title, build: (p: Palette) => panelTemplate(p, `sakura.elec.${slug}`, title, nodes, links, notes) };
}

export const ELEC_TEMPLATES: Template[] = [
  scene("single-line", "配电系统单线图", [
    { label: "市电进线", x: 40, y: 45, w: 120 }, { label: "高压柜", x: 200, y: 45, fill: "accent" },
    { label: "变压器", x: 360, y: 45 }, { label: "低压柜", x: 520, y: 45 },
    { label: "应急电源", x: 40, y: 160, fill: "wash" }, { label: "母线槽", x: 200, y: 160, w: 150 },
    { label: "楼层配电箱", x: 400, y: 160 }, { label: "末端回路", x: 550, y: 160, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [4, 5], [3, 6], [6, 7], [5, 6]], ["标注短路容量、保护整定值与备自投逻辑。"]),
  scene("lighting-plan", "照明平面", [
    { label: "照明配电箱", x: 40, y: 45, w: 130 }, { label: "走廊筒灯", x: 220, y: 45 },
    { label: "房间灯带", x: 370, y: 45 }, { label: "应急照明", x: 520, y: 45, fill: "accent" },
    { label: "双控开关", x: 220, y: 150, fill: "wash" }, { label: "调光面板", x: 370, y: 150, fill: "wash" },
    { label: "疏散指示", x: 520, y: 150 },
  ], [[0, 1], [0, 2], [0, 3], [4, 1], [5, 2], [3, 6]], ["照度、色温与应急持续时间按房间功能标注。"]),
  scene("control-cabinet", "控制柜接线", [
    { label: "进线断路器", x: 40, y: 45 }, { label: "接触器", x: 200, y: 45 },
    { label: "热继电器", x: 360, y: 45 }, { label: "电机", x: 520, y: 45, fill: "accent" },
    { label: "PLC", x: 40, y: 160, fill: "wash" }, { label: "按钮 / 指示灯", x: 200, y: 160 },
    { label: "变频器", x: 360, y: 160 }, { label: "端子排", x: 520, y: 160 },
  ], [[0, 1], [1, 2], [2, 3], [4, 5], [4, 6], [6, 3], [6, 7]], ["主回路与控制回路分图绘制，标注线号与端子号。"]),
  scene("earthing", "接地与防雷", [
    { label: "避雷带", x: 40, y: 45, w: 150 }, { label: "引下线", x: 230, y: 45 },
    { label: "接地干线", x: 380, y: 45, w: 150 }, { label: "接地极", x: 560, y: 45, round: true },
    { label: "等电位箱", x: 80, y: 160, fill: "wash" }, { label: "设备外壳", x: 260, y: 160 },
    { label: "测试点", x: 440, y: 160 }, { label: "SPD", x: 560, y: 160, fill: "accent" },
  ], [[0, 1], [1, 2], [2, 3], [4, 2], [5, 2], [2, 6], [2, 7]], ["标注接地电阻要求、引下线间距与 SPD 参数。"]),
  scene("fire-alarm", "火灾报警系统", [
    { label: "消防主机", x: 40, y: 45, w: 130, fill: "accent" }, { label: "感烟探测器", x: 220, y: 45 },
    { label: "感温探测器", x: 380, y: 45 }, { label: "手动报警按钮", x: 540, y: 45 },
    { label: "声光报警器", x: 220, y: 160 }, { label: "消防广播", x: 380, y: 160 },
    { label: "消防电话", x: 540, y: 160 }, { label: "联动模块", x: 40, y: 160, fill: "wash" },
  ], [[0, 7], [7, 1], [7, 2], [7, 3], [0, 4], [0, 5], [0, 6]], ["按防火分区标注回路、地址码与联动关系。"]),
  scene("weak-current", "弱电与综合布线", [
    { label: "弱电机房", x: 40, y: 45, w: 130 }, { label: "核心交换", x: 220, y: 45, fill: "accent" },
    { label: "楼层配线架", x: 390, y: 45 }, { label: "信息点", x: 550, y: 45 },
    { label: "安防主机", x: 40, y: 160, fill: "wash" }, { label: "门禁", x: 220, y: 160 },
    { label: "监控", x: 390, y: 160 }, { label: "广播", x: 550, y: 160 },
  ], [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [0, 7]], ["综合布线标注线缆类别、长度与配线架端口。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "hv-cabinet", name: "高压柜", kind: "cabinet" }, { slug: "ring-main", name: "环网柜", kind: "cabinet" },
  { slug: "transformer", name: "变压器", kind: "box" }, { slug: "lv-cabinet", name: "低压柜", kind: "cabinet" },
  { slug: "distribution-box", name: "配电箱", kind: "box" }, { slug: "metering-cabinet", name: "计量柜", kind: "cabinet" },
  { slug: "capacitor-cabinet", name: "电容柜", kind: "cabinet" }, { slug: "busway", name: "母线槽", kind: "pipe" },
  { slug: "cable-tray", name: "电缆桥架", kind: "pipe" }, { slug: "cable", name: "电缆", kind: "pipe" },
  { slug: "breaker", name: "断路器", kind: "switch" }, { slug: "isolator", name: "隔离开关", kind: "switch" },
  { slug: "fuse", name: "熔断器", kind: "box" }, { slug: "spd", name: "浪涌保护器", kind: "shield" },
  { slug: "ceiling-light", name: "吸顶灯", kind: "lamp" }, { slug: "downlight", name: "筒灯", kind: "lamp" },
  { slug: "spotlight", name: "射灯", kind: "lamp" }, { slug: "light-strip", name: "灯带", kind: "lamp" },
  { slug: "wall-light", name: "壁灯", kind: "lamp" }, { slug: "emergency-light", name: "应急灯", kind: "lamp" },
  { slug: "exit-sign", name: "疏散指示灯", kind: "lamp" }, { slug: "street-light", name: "路灯", kind: "lamp" },
  { slug: "flood-light", name: "投光灯", kind: "lamp" }, { slug: "switch", name: "开关", kind: "box" },
  { slug: "two-way-switch", name: "双控开关", kind: "box" }, { slug: "dimmer", name: "调光器", kind: "box" },
  { slug: "socket-5", name: "五孔插座", kind: "box" }, { slug: "socket-3", name: "三孔插座", kind: "box" },
  { slug: "socket-waterproof", name: "防水插座", kind: "box" }, { slug: "floor-socket", name: "地插", kind: "box" },
  { slug: "data-socket", name: "网络插座", kind: "box" }, { slug: "tv-socket", name: "电视插座", kind: "box" },
  { slug: "usb-socket", name: "USB 插座", kind: "box" }, { slug: "industrial-socket", name: "工业插座", kind: "box" },
  { slug: "junction-box", name: "接线盒", kind: "box" }, { slug: "panel", name: "面板", kind: "box" },
  { slug: "contactor", name: "接触器", kind: "switch" }, { slug: "thermal-relay", name: "热继电器", kind: "switch" },
  { slug: "relay", name: "中间继电器", kind: "switch" }, { slug: "timer", name: "时间继电器", kind: "switch" },
  { slug: "push-button", name: "按钮", kind: "circle" }, { slug: "indicator", name: "指示灯", kind: "circle" },
  { slug: "selector", name: "转换开关", kind: "switch" }, { slug: "vfd", name: "变频器", kind: "box" },
  { slug: "soft-starter", name: "软启动器", kind: "box" }, { slug: "plc", name: "PLC", kind: "box" },
  { slug: "ammeter", name: "电流表", kind: "circle" }, { slug: "voltmeter", name: "电压表", kind: "circle" },
  { slug: "energy-meter", name: "电能表", kind: "chart" }, { slug: "pf-meter", name: "功率因数表", kind: "circle" },
  { slug: "ct", name: "互感器", kind: "circle" }, { slug: "temp-controller", name: "温度控制器", kind: "box" },
  { slug: "humidity-controller", name: "湿度控制器", kind: "box" }, { slug: "pressure-switch", name: "压力开关", kind: "circle" },
  { slug: "ground-rod", name: "接地极", kind: "pipe" }, { slug: "ground-bus", name: "接地干线", kind: "pipe" },
  { slug: "equipotential-box", name: "等电位端子箱", kind: "box" }, { slug: "lightning-rod", name: "避雷针", kind: "pipe" },
  { slug: "lightning-belt", name: "避雷带", kind: "pipe" }, { slug: "test-point", name: "测试点", kind: "circle" },
  { slug: "smoke-detector", name: "烟感", kind: "circle" }, { slug: "heat-detector", name: "温感", kind: "circle" },
  { slug: "manual-call", name: "手动报警按钮", kind: "box" }, { slug: "sound-strobe", name: "声光报警器", kind: "alert" },
  { slug: "fire-broadcast", name: "消防广播", kind: "wave" }, { slug: "fire-phone", name: "消防电话", kind: "phone" },
];

export const ELEC_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-elec-${spec.slug}`,
  cat: "elec",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.elec.el-elec-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-elec-${slug}`;

export const ELEC_MAP = ensureCoverage({
  "single-line": [s("hv-cabinet"), s("transformer"), s("lv-cabinet"), s("breaker"), s("busway"), s("distribution-box")],
  "lighting-plan": [s("ceiling-light"), s("downlight"), s("light-strip"), s("emergency-light"), s("switch"), s("two-way-switch")],
  "control-cabinet": [s("breaker"), s("contactor"), s("thermal-relay"), s("plc"), s("vfd"), s("push-button")],
  earthing: [s("ground-rod"), s("ground-bus"), s("equipotential-box"), s("lightning-rod"), s("lightning-belt"), s("spd")],
  "fire-alarm": [s("smoke-detector"), s("heat-detector"), s("manual-call"), s("sound-strobe"), s("fire-broadcast"), s("fire-phone")],
  "weak-current": [s("data-socket"), s("panel"), s("junction-box"), s("energy-meter"), s("cable-tray"), s("cable")],
}, ELEC_TEMPLATES.map((template) => template.slug), ELEC_COMPONENTS.map((component) => component.slug));
