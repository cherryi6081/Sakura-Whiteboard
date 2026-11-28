/** 金融与商务：贷款审批 / 财务报表关系 / 保险理赔 / 支付清算时序 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 贷款审批：两条角色泳道 + 网关分支 + 申请表 */
export function loan(p: Palette): Skeleton[] {
  const d = new Pen("sakura.fin.loan", p);
  d.box(0, 0, 78, 124, { fill: "wash", text: "客户经理", size: 9.5 });
  d.box(0, 140, 78, 212, { fill: "wash", text: "风控审批", size: 9.5 });

  const receive = d.box(98, 34, 126, 52, { round: true, fill: "head", text: "受理申请", size: 10.5 });
  const check = d.box(250, 34, 126, 52, { round: true, fill: "head", text: "资料初审", size: 10.5 });
  const submit = d.box(402, 34, 126, 52, { round: true, fill: "head", text: "提交审批", size: 10.5 });
  d.arrow([[224, 60], [250, 60]], { start: receive, end: check, head: "arrow" });
  d.arrow([[376, 60], [402, 60]], { start: check, end: submit, head: "arrow" });

  const assess = d.box(98, 176, 126, 52, { round: true, fill: "head", text: "风控评估", size: 10.5 });
  d.arrow([[465, 86], [465, 112], [161, 112], [161, 176]], { start: submit, end: assess, head: "arrow", sw: 1.5 });

  const judge = d.diamond(252, 162, 132, 80, { text: "是否通过？", size: 10 });
  d.arrow([[224, 202], [252, 202]], { start: assess, end: judge, head: "arrow" });

  const approve = d.box(422, 172, 126, 52, { round: true, fill: "accent", text: "审批通过 · 放款", size: 9.5 });
  const reject = d.box(422, 258, 126, 52, { round: true, fill: "wash", text: "退回补件", size: 10 });
  d.arrow([[384, 190], [422, 190]], { start: judge, end: approve, head: "arrow" });
  d.text(396, 176, "是", { size: 9, color: "muted" });
  d.arrow([[384, 214], [403, 214], [403, 284], [422, 284]], { start: judge, end: reject, head: "arrow" });
  d.text(392, 244, "否", { size: 9, color: "muted" });
  d.arrow([[422, 292], [200, 292], [200, 86]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });

  d.unit(() => {
    d.box(98, 250, 132, 72, { fill: "head" });
    d.box(98, 250, 132, 22, { fill: "wash", text: "申请表", size: 9 });
    d.line([[106, 286], [222, 286]], { sw: 1, stroke: "faint" });
    d.line([[106, 302], [190, 302]], { sw: 1, stroke: "faint" });
  });

  d.box(252, 258, 74, 24, { round: true, fill: "wash", text: "≤3 工作日", size: 8.5, color: "muted" });

  return d.els;
}

/** 财务报表关系：三张主表的勾稽关系 */
export function reports(p: Palette): Skeleton[] {
  const d = new Pen("sakura.fin.reports", p);
  d.box(230, 8, 146, 92, { fill: "head" });
  d.box(230, 8, 146, 24, { fill: "wash", text: "利润表", size: 10 });
  d.text(240, 48, "营业收入", { size: 9, color: "muted", align: "left" });
  d.text(240, 66, "净利润　—", { size: 9, align: "left" });
  d.text(240, 84, "毛利　　—", { size: 9, align: "left" });

  const balance = d.box(20, 174, 146, 92, { fill: "head" });
  d.box(20, 174, 146, 24, { fill: "wash", text: "资产负债表", size: 10 });
  d.text(30, 214, "未分配利润", { size: 9, color: "muted", align: "left" });
  d.text(30, 232, "货币资金", { size: 9, color: "muted", align: "left" });

  const cash = d.box(420, 174, 146, 92, { fill: "head" });
  d.box(420, 174, 146, 24, { fill: "wash", text: "现金流量表", size: 10 });
  d.text(430, 214, "经营现金流", { size: 9, color: "muted", align: "left" });
  d.text(430, 232, "期末现金", { size: 9, color: "muted", align: "left" });

  d.arrow([[250, 100], [130, 174]], { dash: true, sw: 1.5, head: "arrow" });
  d.text(142, 132, "净利润 → 未分配利润", { size: 9, color: "muted", align: "left" });

  d.arrow([[356, 100], [470, 174]], { dash: true, sw: 1.5, head: "arrow" });
  d.text(376, 132, "经营现金流", { size: 9, color: "muted", align: "left" });

  d.arrow([[166, 220], [420, 220]], { dash: true, sw: 1.5, head: "arrow", stroke: "muted" });
  d.text(258, 204, "现金余额勾稽", { size: 9, color: "muted" });

  d.box(20, 292, 546, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "勾稽不平先查凭证过账与汇率折算，再查报表取数口径。",
    size: 9,
    color: "muted",
  });

  return d.els;
}

/** 保险理赔：报案 → 查勘 → 材料判定 → 理算 / 补充 → 赔付结案 */
export function insurance(p: Palette): Skeleton[] {
  const d = new Pen("sakura.fin.insurance", p);
  const report = d.box(16, 28, 120, 50, { round: true, fill: "head", text: "报案受理", size: 10 });
  const survey = d.box(168, 28, 120, 50, { round: true, fill: "head", text: "查勘定损", size: 10 });
  const judge = d.diamond(322, 14, 130, 78, { text: "材料齐全？", size: 10 });
  const supplement = d.box(480, 28, 120, 50, { round: true, fill: "wash", text: "补充材料", size: 10 });

  d.arrow([[136, 53], [168, 53]], { start: report, end: survey, head: "arrow" });
  d.arrow([[288, 53], [322, 53]], { start: survey, end: judge, head: "arrow" });
  d.arrow([[452, 40], [480, 48]], { start: judge, end: supplement, head: "arrow" });
  d.text(452, 24, "否", { size: 9, color: "muted" });
  d.arrow([[480, 70], [458, 70], [458, 96], [410, 96], [410, 92]], {
    dash: true,
    sw: 1,
    stroke: "muted",
    head: "arrow",
  });

  const assess = d.box(168, 176, 120, 50, { round: true, fill: "head", text: "理算核赔", size: 10 });
  const pay = d.box(322, 176, 120, 50, { round: true, fill: "accent", text: "赔付", size: 10 });
  const close = d.box(480, 176, 120, 50, { round: true, fill: "wash", text: "结案归档", size: 10 });
  d.arrow([[387, 92], [387, 130], [228, 130], [228, 176]], { start: judge, end: assess, head: "arrow", sw: 1.5 });
  d.text(396, 120, "是", { size: 9, color: "muted" });
  d.arrow([[288, 201], [322, 201]], { start: assess, end: pay, head: "arrow" });
  d.arrow([[442, 201], [480, 201]], { start: pay, end: close, head: "arrow" });

  d.box(168, 244, 74, 24, { round: true, fill: "wash", text: "≤5 工作日", size: 8.5, color: "muted" });
  d.box(322, 244, 74, 24, { round: true, fill: "wash", text: "≤3 工作日", size: 8.5, color: "muted" });

  d.text(16, 292, "超时自动升级；拒赔需二次复核并留存告知记录。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 支付清算时序：付款行 / 清算所 / 收款行三方消息 */
export function clearing(p: Palette): Skeleton[] {
  const d = new Pen("sakura.fin.clearing", p);
  const actors = [
    { x: 110, name: "付款行", lx: 165 },
    { x: 270, name: "清算所", lx: 325 },
    { x: 430, name: "收款行", lx: 485 },
  ];
  actors.forEach((actor) => {
    d.box(actor.x, 0, 110, 40, { round: true, fill: "head", text: actor.name, size: 10.5 });
    d.line([[actor.lx, 40], [actor.lx, 270]], { dash: true, sw: 1, stroke: "muted" });
  });

  const messages: Array<{ y: number; from: number; to: number; text: string; dash?: boolean }> = [
    { y: 84, from: 0, to: 1, text: "提交支付指令" },
    { y: 124, from: 1, to: 2, text: "清算通知" },
    { y: 168, from: 2, to: 1, text: "入账回执", dash: true },
    { y: 208, from: 1, to: 0, text: "对账结果", dash: true },
    { y: 246, from: 0, to: 1, text: "确认对账" },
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

  d.text(110, 296, "T+0 实时清算；失败消息进入重试队列并保留原指令号。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
