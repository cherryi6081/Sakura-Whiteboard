/** 机电与制造：电气单线图 / 弱电系统拓扑 / 产线工位布局 / 工艺流程图 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 电气单线图：进线 → 主母线 → 三路配电柜 */
export function singleline(p: Palette): Skeleton[] {
  const d = new Pen("sakura.mfg.singleline", p);

  // 进线 + 变压器符号
  d.unit(() => {
    d.ellipse(48, 4, 44, 44, { text: "T", size: 12 });
    d.line([[70, 48], [70, 84]], { sw: 2 });
  });
  d.text(70, 100, "10 kV 进线", { size: 9, color: "muted" });

  // 主母线
  d.box(40, 110, 520, 10, { fill: "ink", stroke: "ink", sw: 1 });
  d.text(540, 92, "AC 380/220V · TN-S", { size: 9, color: "muted", align: "right" });

  const cabinets = [
    { x: 96, name: "1# 变压器柜" },
    { x: 258, name: "2# 配电柜" },
    { x: 420, name: "3# 备用柜" },
  ];

  cabinets.forEach((cabinet, i) => {
    d.line([[cabinet.x + 34, 120], [cabinet.x + 34, 150]], { sw: 2 });
    d.ellipse(cabinet.x + 20, 124, 28, 28, { text: "M", size: 10 });
    d.unit(() => {
      d.box(cabinet.x, 154, 68, 106, { fill: "head" });
      d.line([[cabinet.x + 8, 182], [cabinet.x + 60, 182]], { sw: 1, stroke: "muted" });
      d.line([[cabinet.x + 8, 210], [cabinet.x + 60, 210]], { sw: 1, stroke: "muted" });
      d.line([[cabinet.x + 8, 238], [cabinet.x + 60, 238]], { sw: 1, stroke: "muted" });
      d.box(cabinet.x + 24, 158, 20, 12, { fill: "wash", sw: 1 });
    });
    d.text(cabinet.x + 34, 272, cabinet.name, { size: 9, color: "muted" });
    d.text(cabinet.x + 34, 288, i === 2 ? "预留 200A" : "出线 3 路", { size: 8.5, color: "faint" });
  });

  d.box(40, 306, 520, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "计量 · 浪涌保护 · 接地电阻 ≤4 Ω",
    size: 9,
    color: "muted",
  });

  return d.els;
}

/** 弱电系统拓扑：机柜 → 核心交换机 → 接入交换机 → 终端 */
export function lowvoltage(p: Palette): Skeleton[] {
  const d = new Pen("sakura.mfg.lowvoltage", p);

  d.unit(() => {
    d.box(10, 30, 64, 104, { fill: "head" });
    for (let y = 50; y < 134; y += 21) {
      d.line([[16, y], [68, y]], { sw: 1, stroke: "muted" });
      d.ellipse(58, y - 12, 6, 6, { fill: "accent", stroke: "accent" });
    }
  });
  d.text(42, 146, "弱电井机柜", { size: 9, color: "muted" });

  const core = d.box(232, 24, 156, 48, { fill: "accent", text: "核心交换机", size: 11 });
  d.arrow([[74, 72], [232, 48]], { head: "arrow", sw: 1.5 });

  const access = [
    { x: 24, name: "接入 SW-1" },
    { x: 232, name: "接入 SW-2" },
    { x: 440, name: "接入 SW-3" },
  ];
  access.forEach((sw) => {
    const id = d.box(sw.x, 128, 156, 44, { fill: "wash", text: sw.name, size: 10 });
    d.arrow([[310, 72], [sw.x + 78, 128]], { start: core, end: id, head: "arrow", sw: 1.5 });
    d.unit(() => {
      d.box(sw.x + 8, 220, 62, 44, { fill: "head" });
      d.line([[sw.x + 39, 264], [sw.x + 39, 274]], { sw: 1 });
      d.box(sw.x + 25, 274, 28, 8, { fill: "ink", stroke: "ink", sw: 1 });
      d.box(sw.x + 84, 220, 62, 44, { fill: "head" });
      d.line([[sw.x + 115, 264], [sw.x + 115, 274]], { sw: 1 });
      d.box(sw.x + 101, 274, 28, 8, { fill: "ink", stroke: "ink", sw: 1 });
    });
    d.arrow([[sw.x + 78, 172], [sw.x + 39, 220]], { head: "arrow", sw: 1.5 });
    d.arrow([[sw.x + 78, 172], [sw.x + 115, 220]], { head: "arrow", sw: 1.5 });
    d.text(sw.x + 78, 300, "办公终端 ×2", { size: 9, color: "muted" });
  });

  d.text(10, 318, "核心与接入做双上行；终端 VLAN 按部门划分。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 产线工位布局：传送带贯穿，工位 / 设备 / 物料区就位 */
export function linelayout(p: Palette): Skeleton[] {
  const d = new Pen("sakura.mfg.linelayout", p);

  d.box(10, 144, 600, 28, { fill: "wash", stroke: "muted", sw: 1 });
  for (let x = 24; x < 600; x += 26) d.ellipse(x, 153, 10, 10, { fill: "head", sw: 1 });
  d.text(310, 158, "主传送带 →", { size: 9, color: "muted" });

  const stations = ["上料", "装配", "检测", "包装"];
  stations.forEach((name, i) => {
    const x = 112 + i * 126;
    d.box(x, 54, 108, 58, { round: true, fill: "head", text: `${name}工位`, size: 10 });
    d.arrow([[x + 54, 112], [x + 54, 144]], { head: "arrow", sw: 1.5, stroke: "muted" });
  });

  const equipment = ["拧紧机", "视觉检测", "贴标机"];
  equipment.forEach((name, i) => {
    const x = 126 + i * 140;
    d.box(x, 196, 104, 56, { fill: "wash", text: name, size: 9.5, color: "muted" });
    d.arrow([[x + 52, 172], [x + 52, 196]], { head: "arrow", sw: 1.5, stroke: "muted" });
  });

  d.box(10, 54, 84, 58, { dash: true, sw: 1, stroke: "faint", text: "物料区", size: 9.5, color: "muted" });
  d.box(520, 196, 90, 56, { dash: true, sw: 1, stroke: "faint", text: "成品暂存", size: 9, color: "muted" });
  d.arrow([[478, 224], [520, 224]], { head: "arrow", sw: 1.5, stroke: "muted" });

  d.text(10, 286, "节拍 45 s/件；工位间距按物料车回转半径预留。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 工艺流程图 PFD：五个单元操作串联 + 物料标注 + 回流线 */
export function pfd(p: Palette): Skeleton[] {
  const d = new Pen("sakura.mfg.pfd", p);
  const units = ["原料罐", "反应器", "换热器", "精馏塔", "成品罐"];
  const W = 92;
  const GAP = 28;
  const Y = 66;

  const ids = units.map((name, i) =>
    d.box(12 + i * (W + GAP), Y, W, 48, { round: true, fill: i === 1 ? "accent" : "head", text: name, size: 9.5 }),
  );

  for (let i = 0; i < ids.length - 1; i += 1) {
    const x0 = 12 + i * (W + GAP) + W;
    d.arrow([[x0, Y + 24], [x0 + GAP, Y + 24]], { head: "arrow", sw: 2 });
    d.text(x0 + GAP / 2, Y - 12, ["蒸汽", "反应物", "冷却水", "回流"][i], { size: 8.5, color: "muted" });
  }

  // 回流：精馏塔 → 反应器
  d.arrow([[12 + 3 * (W + GAP) + W / 2, Y + 48], [12 + 3 * (W + GAP) + W / 2, 176], [12 + (W + GAP) + W / 2, 176], [12 + (W + GAP) + W / 2, Y + 48]], {
    head: "arrow",
    dash: true,
    stroke: "accent",
    sw: 1.5,
  });
  d.text(300, 190, "未反应物料回流", { size: 9, color: "accent" });

  d.unit(() => {
    d.ellipse(24, 222, 44, 44, { text: "P", size: 11 });
    d.text(70, 244, "压力 1.6 MPa · 温度 180 ℃", { size: 9, color: "muted", align: "left" });
  });

  d.box(12, 286, 584, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "物料平衡以小时为基准；安全阀与放空去火炬。",
    size: 9,
    color: "muted",
  });

  return d.els;
}
