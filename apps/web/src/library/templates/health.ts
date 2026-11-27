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
