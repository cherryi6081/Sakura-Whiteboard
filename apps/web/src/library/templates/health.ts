/** 医疗健康：门诊就诊流程 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 门诊就诊流程：挂号 → 候诊 → 问诊 →（检查 / 直接开药）→ 缴费 → 取药 */
export function clinic(p: Palette): Skeleton[] {
  const d = new Pen("sakura.med.clinic", p);
  const W = 120;
  const H = 52;

  const start = d.ellipse(10, 34, 32, 32, { sw: 1 });
  const register = d.box(70, 24, W, H, { round: true, fill: "head", text: "挂号", size: 12 });
  const wait = d.box(240, 24, W, H, { round: true, fill: "head", text: "候诊", size: 12 });
  const consult = d.box(410, 24, W, H, { round: true, fill: "head", text: "医生问诊", size: 12 });
  const judge = d.diamond(580, 10, 140, 80, { text: "需检查？", size: 12 });

  const exam = d.box(590, 170, W, H, { round: true, fill: "wash", text: "检验检查", size: 12 });
  const revisit = d.box(430, 170, W, H, { round: true, fill: "wash", text: "复诊", size: 12 });
  const prescribe = d.box(270, 170, W, H, { round: true, fill: "head", text: "开药", size: 12 });
  const pay = d.box(270, 300, W, H, { round: true, fill: "head", text: "缴费", size: 12 });
  const pickup = d.box(430, 300, W, H, { round: true, fill: "head", text: "取药", size: 12 });
  const end = d.ellipse(590, 310, 32, 32, { sw: 4 });

  d.arrow([[42, 50], [70, 50]], { start, end: register });
  d.arrow([[190, 50], [240, 50]], { start: register, end: wait });
  d.arrow([[360, 50], [410, 50]], { start: wait, end: consult });
  d.arrow([[530, 50], [580, 50]], { start: consult, end: judge });
  d.arrow([[650, 90], [650, 170]], { start: judge, end: exam });
  d.text(662, 125, "是", { size: 11, color: "muted", align: "left" });
  d.arrow([[590, 196], [550, 196]], { start: exam, end: revisit });
  d.arrow([[430, 196], [390, 196]], { start: revisit, end: prescribe });
  d.arrow([[615, 72], [330, 170]], { start: judge, end: prescribe });
  d.text(480, 108, "否", { size: 11, color: "muted" });
  d.arrow([[330, 222], [330, 300]], { start: prescribe, end: pay });
  d.arrow([[390, 326], [430, 326]], { start: pay, end: pickup });
  d.arrow([[550, 326], [590, 326]], { start: pickup, end });

  return d.els;
}

/** 病区护理交接：早 / 中 / 夜三班泳道 + 患者卡 + 交接项 + 签名 */
export function handover(p: Palette): Skeleton[] {
  const d = new Pen("sakura.med.handover", p);
  const lanes = [
    { y: 34, name: "早班" },
    { y: 124, name: "中班" },
    { y: 214, name: "夜班" },
  ];
  d.box(0, 0, 620, 30, { fill: "wash", text: "SBAR 床旁交接", size: 11 });

  lanes.forEach((lane, i) => {
    d.box(0, lane.y, 78, 82, { fill: "wash", text: lane.name, size: 11, color: "muted" });
    d.box(78, lane.y, 542, 82, { sw: 1 });

    d.unit(() => {
      d.box(96, lane.y + 12, 136, 52, { round: true, fill: "head" });
      d.text(106, lane.y + 26, `床号 ${10 + i} · 王××`, { size: 9, align: "left" });
      d.text(106, lane.y + 46, i === 2 ? "术后第 1 天" : "病情稳定", { size: 8.5, color: "muted", align: "left" });
    });

    [0, 1].forEach((j) => {
      d.unit(() => {
        const x = 252 + j * 178;
        d.box(x, lane.y + 16, 168, 26, { sw: 1 });
        d.box(x + 8, lane.y + 24, 10, 10, { fill: "wash", sw: 1 });
        d.text(x + 26, lane.y + 29, j === 0 ? "生命体征 / 管路" : "用药与过敏史", { size: 9, align: "left" });
      });
    });
  });

  d.unit(() => {
    d.text(80, 316, "交班护士签名", { size: 9, color: "muted", align: "left" });
    d.line([[80, 332], [240, 332]], { sw: 1, stroke: "muted" });
    d.text(300, 316, "接班护士签名", { size: 9, color: "muted", align: "left" });
    d.line([[300, 332], [460, 332]], { sw: 1, stroke: "muted" });
  });

  return d.els;
}

/** 急救绿色通道：预检 → 抢救 → 检查 → 手术/住院，标注各环节时限 */
export function emergency(p: Palette): Skeleton[] {
  const d = new Pen("sakura.med.emergency", p);
  const W = 118;
  const H = 52;
  const Y = 40;
  const steps = ["预检分诊", "抢救复苏", "检查检验", "手术 / 住院"];
  const limits = ["≤2 min", "≤5 min", "≤15 min", "≤30 min"];

  const start = d.ellipse(8, 50, 32, 32, { sw: 1 });
  const ids = steps.map((step, i) =>
    d.box(68 + i * 138, Y, W, H, { round: true, fill: i === 1 ? "accent" : "head", text: step, size: 10.5 }),
  );

  d.arrow([[40, 66], [68, 66]], { start, end: ids[0], head: "arrow" });
  for (let i = 0; i < ids.length - 1; i += 1) {
    const x0 = 68 + i * 138 + W;
    d.arrow([[x0, 66], [x0 + 20, 66]], { start: ids[i], end: ids[i + 1], head: "arrow" });
    d.box(x0 + 20, 74, 72, 22, { round: true, fill: "wash", text: limits[i], size: 8.5, color: "muted" });
  }

  d.arrow([[127, 92], [127, 160], [330, 160], [330, 92]], {
    dash: true,
    stroke: "accent",
    sw: 1.5,
    head: "arrow",
  });
  d.text(230, 174, "危重患者绕行检查，直入手术室", { size: 9, color: "accent" });

  d.box(68, 214, 430, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "绿色通道先救治后付费；每个节点记录到达与离开时间。",
    size: 9,
    color: "muted",
  });

  return d.els;
}
