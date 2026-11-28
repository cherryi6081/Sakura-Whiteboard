/** 法律与合规：合同审查 / 合规风险矩阵 / 案件处理时序 / 数据合规流转 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 合同审查：登记 → 条款审查 → 风险判定 → 出具意见 / 退回 */
export function contract(p: Palette): Skeleton[] {
  const d = new Pen("sakura.law.contract", p);
  const receive = d.box(16, 34, 120, 50, { round: true, fill: "head", text: "收文登记", size: 10 });
  const review = d.box(166, 34, 120, 50, { round: true, fill: "head", text: "条款审查", size: 10 });
  const judge = d.diamond(318, 20, 132, 80, { text: "风险可控？", size: 10 });
  const opinion = d.box(482, 34, 120, 50, { round: true, fill: "accent", text: "出具意见", size: 10 });
  const reject = d.box(482, 160, 120, 50, { round: true, fill: "wash", text: "退回修改", size: 10 });

  d.arrow([[136, 59], [166, 59]], { start: receive, end: review, head: "arrow" });
  d.arrow([[286, 59], [318, 59]], { start: review, end: judge, head: "arrow" });
  d.arrow([[450, 46], [482, 52]], { start: judge, end: opinion, head: "arrow" });
  d.text(448, 30, "是", { size: 9, color: "muted" });
  d.arrow([[450, 74], [466, 74], [466, 185], [482, 185]], { start: judge, end: reject, head: "arrow" });
  d.text(448, 112, "否", { size: 9, color: "muted" });
  d.arrow([[482, 196], [420, 196], [420, 166], [286, 166], [286, 84]], {
    dash: true,
    sw: 1,
    stroke: "muted",
    head: "arrow",
  });

  d.unit(() => {
    d.box(166, 160, 132, 62, { fill: "head" });
    d.box(166, 160, 132, 20, { fill: "wash", text: "条款卡", size: 9 });
    d.line([[176, 192], [288, 192]], { sw: 1, stroke: "faint" });
    d.line([[176, 206], [260, 206]], { sw: 1, stroke: "faint" });
  });

  d.text(16, 292, "审查清单：主体资格 · 标的 · 价款 · 违约责任 · 争议解决。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 合规风险矩阵：可能性 × 影响 5×5 网格 + 风险点 + 图例 */
export function riskmatrix(p: Palette): Skeleton[] {
  const d = new Pen("sakura.law.riskmatrix", p);
  const X = 24;
  const Y = 40;
  const W = 220;
  const H = 180;
  d.unit(() => {
    d.box(X, Y, W, H, { sw: 1 });
    for (let x = X + 44; x < X + W; x += 44) d.line([[x, Y], [x, Y + H]], { sw: 1, stroke: "faint" });
    for (let y = Y + 36; y < Y + H; y += 36) d.line([[X, y], [X + W, y]], { sw: 1, stroke: "faint" });
  });

  d.text(X, Y - 14, "可能性 ↑", { size: 9, color: "muted", align: "left" });
  d.text(X + W + 10, Y + H + 6, "影响 →", { size: 9, color: "muted", align: "left" });

  const points: Array<[number, number, string]> = [
    [58, 74, "数据出境"],
    [146, 110, "广告合规"],
    [102, 146, "用工合同"],
    [190, 182, "税务申报"],
    [234, 92, "知识产权"],
  ];
  points.forEach(([x, y, label]) => {
    d.ellipse(x - 7, y - 7, 14, 14, { fill: "accent", stroke: "accent" });
    d.text(x + 12, y, label, { size: 8.5, color: "muted", align: "left" });
  });

  d.unit(() => {
    d.box(300, 40, 128, 58, { sw: 1 });
    const levels = ["高", "中", "低"];
    levels.forEach((level, i) => {
      d.ellipse(308, 49 + i * 16, 8, 8, { fill: i === 0 ? "accent" : i === 1 ? "wash" : "head", sw: 1 });
      d.text(326, 53 + i * 16, `${level}风险`, { size: 8.5, color: "muted", align: "left" });
    });
  });

  d.text(300, 118, "高风险：立即整改\n中风险：限期整改\n低风险：持续观察", {
    size: 9,
    color: "muted",
    align: "left",
  });

  d.text(24, 268, "评分 = 可能性 × 影响；每季度复评一次，矩阵随监管口径更新。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 案件处理时序：原告律师 / 法院 / 被告律师 + 期限标 */
export function caseflow(p: Palette): Skeleton[] {
  const d = new Pen("sakura.law.caseflow", p);
  const actors = [
    { x: 80, name: "原告律师", lx: 140 },
    { x: 260, name: "法院", lx: 320 },
    { x: 440, name: "被告律师", lx: 500 },
  ];
  actors.forEach((actor) => {
    d.box(actor.x, 0, 120, 40, { round: true, fill: "head", text: actor.name, size: 10 });
    d.line([[actor.lx, 40], [actor.lx, 250]], { dash: true, sw: 1, stroke: "muted" });
  });

  const messages: Array<{ y: number; from: number; to: number; text: string; dash?: boolean }> = [
    { y: 80, from: 0, to: 1, text: "提交立案申请" },
    { y: 120, from: 1, to: 0, text: "受理通知", dash: true },
    { y: 160, from: 1, to: 2, text: "送达应诉材料" },
    { y: 200, from: 2, to: 1, text: "提交答辩状", dash: true },
    { y: 240, from: 1, to: 0, text: "开庭传票" },
  ];
  messages.forEach((message) => {
    const [x0, x1] = [actors[message.from].lx, actors[message.to].lx];
    d.arrow([[x0, message.y], [x1, message.y]], {
      head: "arrow",
      dash: message.dash,
      sw: 1.5,
      stroke: message.dash ? "muted" : "ink",
    });
    d.text((x0 + x1) / 2, message.y - 12, message.text, { size: 8.5, color: message.dash ? "muted" : "ink" });
  });

  d.box(330, 88, 70, 22, { round: true, dash: true, sw: 1, stroke: "muted", text: "7 日", size: 8.5 });
  d.box(330, 208, 70, 22, { round: true, dash: true, sw: 1, stroke: "muted", text: "15 日", size: 8.5 });

  d.text(80, 276, "期限标只挂关键节点；逾期自动标红并提醒承办人。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 数据合规流转：数据源 → 合规标记 → 脱敏授权 → 存储 */
export function datacompliance(p: Palette): Skeleton[] {
  const d = new Pen("sakura.law.datacompliance", p);
  const sources = [
    { y: 28, name: "用户数据" },
    { y: 132, name: "交易日志" },
  ];

  sources.forEach((source) => {
    d.box(16, source.y, 96, 70, { round: true, fill: "head", text: source.name, size: 9.5 });
    d.box(160, source.y + 23, 78, 24, { round: true, fill: "accent", text: "合规", size: 9 });
    d.arrow([[112, source.y + 35], [160, source.y + 35]], { head: "arrow", sw: 1.5 });
  });

  d.box(292, 52, 118, 58, { fill: "wash", text: "脱敏 / 授权", size: 10 });
  d.arrow([[238, 63], [292, 63]], { head: "arrow", sw: 1.5 });
  d.arrow([[238, 167], [270, 167], [270, 110], [292, 110]], { head: "arrow", sw: 1.5 });

  d.unit(() => {
    d.box(472, 74, 96, 78, { fill: "head" });
    d.ellipse(472, 64, 96, 18, { fill: "head" });
    d.ellipse(472, 152, 96, 18, { fill: "head" });
    d.text(520, 112, "合规库", { size: 9, color: "muted" });
  });
  d.arrow([[410, 81], [472, 81]], { head: "arrow", sw: 1.5 });
  d.text(420, 64, "加密", { size: 8.5, color: "muted" });

  d.box(16, 224, 552, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "跨境传输需单独评估；原始数据不出域，输出只留脱敏结果。",
    size: 9,
    color: "muted",
  });

  return d.els;
}
