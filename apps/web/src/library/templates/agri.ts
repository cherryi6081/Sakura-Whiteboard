/** 农业：农事作业 / 作物生长周期 / 养殖场分区 / 农产品溯源链 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 农事作业：春耕 / 田管 / 收获三个阶段 + 五个作业 + 农事卡 */
export function farmops(p: Palette): Skeleton[] {
  const d = new Pen("sakura.agri.farmops", p);
  const phases = [
    { x: 8, w: 208, name: "春耕" },
    { x: 224, w: 208, name: "田间管理" },
    { x: 440, w: 168, name: "收获" },
  ];
  phases.forEach((phase) => d.box(phase.x, 8, phase.w, 28, { fill: "wash", text: phase.name, size: 9.5, color: "muted" }));

  const works = ["整地", "播种", "施肥", "灌溉", "采收"];
  works.forEach((work, i) => {
    d.box(10 + i * 118, 56, 104, 48, { round: true, fill: "head", text: work, size: 10 });
    if (i < works.length - 1) {
      d.arrow([[114 + i * 118, 80], [128 + i * 118, 80]], { head: "arrow" });
    }
  });

  d.unit(() => {
    d.box(10, 140, 140, 52, { fill: "head" });
    d.text(18, 156, "农事卡", { size: 9, color: "muted", align: "left" });
    d.text(18, 176, "地块 A-03 · 水稻", { size: 9, align: "left" });
  });
  d.box(170, 154, 74, 24, { round: true, fill: "wash", text: "≤2 天", size: 8.5, color: "muted" });
  d.box(264, 154, 74, 24, { round: true, fill: "wash", text: "≤1 天", size: 8.5, color: "muted" });
  d.arrow([[150, 166], [170, 166]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });

  d.box(10, 222, 600, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "作业记录关联地块与批次；极端天气触发补灌/抢收预案。",
    size: 9,
    color: "muted",
  });

  return d.els;
}

/** 作物生长周期：五个物候阶段环形排布 + 环路箭头 */
export function cropcycle(p: Palette): Skeleton[] {
  const d = new Pen("sakura.agri.cropcycle", p);
  const stages = [
    { x: 248, y: 8, name: "播种", note: "春分前后" },
    { x: 440, y: 96, name: "发芽", note: "7–10 天" },
    { x: 380, y: 236, name: "生长", note: "分蘖期" },
    { x: 90, y: 236, name: "成熟", note: "灌浆完成" },
    { x: 30, y: 96, name: "收获", note: "秋分前后" },
  ];

  stages.forEach((stage) => {
    d.box(stage.x, stage.y, 104, 44, { round: true, fill: "head", text: stage.name, size: 10 });
    d.text(stage.x + 52, stage.y + 58, stage.note, { size: 8.5, color: "muted" });
  });

  // 阶段之间的顺时针箭头
  d.arrow([[352, 30], [426, 76]], { head: "arrow", sw: 1.5, stroke: "muted" });
  d.arrow([[492, 140], [470, 226]], { head: "arrow", sw: 1.5, stroke: "muted" });
  d.arrow([[380, 258], [194, 258]], { head: "arrow", sw: 1.5, stroke: "muted" });
  d.arrow([[90, 236], [68, 140]], { head: "arrow", sw: 1.5, stroke: "muted" });
  d.arrow([[134, 96], [248, 30]], { head: "arrow", sw: 1.5, stroke: "muted" });

  d.arrow(
    [
      [350, 150],
      [350, 118],
      [300, 118],
      [300, 150],
      [250, 150],
      [250, 182],
      [300, 182],
      [300, 150],
    ],
    { head: "arrow", stroke: "accent", dash: true, sw: 1.5 },
  );
  d.text(300, 166, "周而复始", { size: 9, color: "accent" });

  d.text(30, 320, "物候以当地积温为准；每个阶段绑定一项田间检查。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 养殖场分区：四个栏舍 + 防疫通道 + 饲料区 */
export function livestock(p: Palette): Skeleton[] {
  const d = new Pen("sakura.agri.livestock", p);
  d.box(0, 0, 620, 300, { dash: true, sw: 1, stroke: "faint" });
  d.text(12, 22, "养殖场总平面", { size: 9.5, color: "muted", align: "left" });

  const pens = [
    { x: 24, y: 44, name: "育肥舍 A" },
    { x: 214, y: 44, name: "育肥舍 B" },
    { x: 24, y: 170, name: "母猪舍" },
    { x: 214, y: 170, name: "隔离舍" },
  ];
  pens.forEach((pen, i) => {
    d.unit(() => {
      d.box(pen.x, pen.y, 160, 92, { fill: "head" });
      d.box(pen.x, pen.y, 160, 26, { fill: "wash", text: pen.name, size: 9.5 });
      for (let x = pen.x + 20; x < pen.x + 150; x += 32) {
        d.line([[x, pen.y + 26], [x, pen.y + 92]], { sw: 1, stroke: "faint" });
      }
      if (i === 3) d.text(pen.x + 80, pen.y + 62, "独立通风", { size: 8.5, color: "accent" });
    });
  });

  d.box(420, 44, 176, 92, { fill: "head", text: "饲料 / 兽医室", size: 9.5, color: "muted" });
  d.box(420, 170, 176, 92, { fill: "wash", text: "出猪台 / 装车区", size: 9.5, color: "muted" });

  d.arrow([[390, 258], [470, 258], [470, 200]], { dash: true, stroke: "accent", sw: 1.5, head: "arrow" });
  d.text(400, 278, "防疫通道（单向）", { size: 9, color: "accent", align: "left" });

  d.text(24, 320, "净道与污道分离；隔离舍位于下风向，人员单向流动。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 农产品溯源链：批次卡 → 扫码节点 → 溯源库 */
export function trace(p: Palette): Skeleton[] {
  const d = new Pen("sakura.agri.trace", p);
  const steps = [
    { x: 12, name: "种植批次", no: "B-01" },
    { x: 162, name: "采收批次", no: "B-02" },
    { x: 312, name: "加工批次", no: "B-03" },
    { x: 462, name: "物流批次", no: "B-04" },
  ];

  steps.forEach((step, i) => {
    d.unit(() => {
      d.box(step.x, 28, 120, 48, { fill: "head" });
      d.text(step.x + 10, 42, step.name, { size: 9, color: "muted", align: "left" });
      d.text(step.x + 10, 60, step.no, { size: 9.5, align: "left" });
    });
    if (i < steps.length - 1) {
      const x0 = step.x + 120;
      d.arrow([[x0, 52], [x0 + 30, 52]], { head: "arrow", sw: 1.5 });
      d.unit(() => {
        d.box(x0 + 4, 78, 22, 22, { sw: 1 });
        d.box(x0 + 8, 82, 7, 7, { fill: "ink", stroke: "ink", sw: 1 });
        d.box(x0 + 17, 89, 7, 7, { fill: "ink", stroke: "ink", sw: 1 });
      });
    }
  });

  d.text(462, 88, "扫码入库", { size: 8.5, color: "muted" });

  d.unit(() => {
    d.box(300, 150, 96, 78, { fill: "head" });
    d.ellipse(300, 140, 96, 18, { fill: "head" });
    d.ellipse(300, 228, 96, 18, { fill: "head" });
    d.text(348, 188, "溯源库", { size: 9, color: "muted" });
  });
  d.arrow([[402, 76], [420, 76], [420, 140], [366, 140]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });

  d.box(12, 150, 250, 78, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "消费者扫码 → 地块 / 用药 / 检测报告\n一物一码，批次不可篡改",
    size: 9,
    color: "muted",
  });
  d.arrow([[137, 150], [137, 76]], { dash: true, sw: 1, stroke: "faint", head: "arrow" });

  d.text(12, 264, "每换一次包装或承运方就生成新批次，并保留上游批次号。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
