/** 组织与运营：组织架构 / 招聘流程 / 绩效闭环 / 供应链网络 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 组织架构：总经理 → 三个部门 → 六个岗位 */
export function orgchart(p: Palette): Skeleton[] {
  const d = new Pen("sakura.org.orgchart", p);
  d.box(240, 0, 140, 42, { fill: "accent", text: "总经理", size: 11.5 });

  const depts = [
    { x: 32, name: "产品部", posts: ["产品经理", "交互设计"] },
    { x: 240, name: "技术部", posts: ["前端工程师", "后端工程师"] },
    { x: 448, name: "市场部", posts: ["品牌运营", "渠道销售"] },
  ];

  depts.forEach((dept) => {
    d.line([[310, 42], [310, 72], [dept.x + 70, 72], [dept.x + 70, 102]], { sw: 1.5, stroke: "muted" });
    d.box(dept.x, 102, 140, 38, { fill: "wash", text: dept.name, size: 10.5 });

    dept.posts.forEach((post, j) => {
      const x = dept.x - 8 + j * 116;
      d.line([[dept.x + 70, 140], [dept.x + 70, 168], [x + 52, 168], [x + 52, 198]], {
        sw: 1.5,
        stroke: "muted",
      });
      d.box(x, 198, 104, 44, { round: true, fill: "head", text: post, size: 9.5 });
    });
  });

  d.box(32, 272, 556, 26, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "虚线汇报关系用同色细线；编制人数标在岗位卡右上角。",
    size: 9,
    color: "muted",
  });

  return d.els;
}

/** 招聘流程：五个阶段 + 阶段任务 + 候选人卡 */
export function recruiting(p: Palette): Skeleton[] {
  const d = new Pen("sakura.org.recruiting", p);
  const stages = ["需求确认", "人才寻源", "面试评估", "Offer", "入职"];
  const W = 104;
  const GAP = 14;

  const ids = stages.map((stage, i) =>
    d.box(10 + i * (W + GAP), 26, W, 52, {
      round: true,
      fill: i === 3 ? "accent" : "head",
      text: stage,
      size: 10,
    }),
  );
  for (let i = 0; i < ids.length - 1; i += 1) {
    const x0 = 10 + i * (W + GAP) + W;
    d.arrow([[x0, 52], [x0 + GAP, 52]], { start: ids[i], end: ids[i + 1], head: "arrow" });
  }

  const tasks = ["编制审批", "渠道投放", "两轮面试", "薪酬沟通", "入职材料"];
  tasks.forEach((task, i) => {
    d.box(10 + i * (W + GAP), 130, W, 44, { fill: "wash", text: task, size: 9, color: "muted" });
    d.arrow([[10 + i * (W + GAP) + W / 2, 78], [10 + i * (W + GAP) + W / 2, 130]], {
      dash: true,
      sw: 1,
      stroke: "faint",
      head: "arrow",
    });
  });

  d.unit(() => {
    d.box(10, 204, 142, 52, { round: true, fill: "head" });
    d.ellipse(20, 214, 28, 28, { fill: "wash", stroke: "muted", sw: 1 });
    d.text(58, 220, "候选人", { size: 9.5, align: "left" });
    d.text(58, 238, "前端 · 5 年", { size: 9, color: "muted", align: "left" });
  });
  d.arrow([[154, 230], [240, 230]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });
  d.text(250, 230, "进入面试评估", { size: 9, color: "muted", align: "left" });

  d.text(10, 284, "每个阶段设 SLA；候选人卡随流程移动，不复制多份。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 绩效管理闭环：目标 → 辅导 → 评估 → 应用，中心回环 */
export function performance(p: Palette): Skeleton[] {
  const d = new Pen("sakura.org.performance", p);
  const top = d.box(240, 8, 120, 44, { round: true, fill: "head", text: "目标设定", size: 10 });
  const right = d.box(440, 116, 120, 44, { round: true, fill: "head", text: "过程辅导", size: 10 });
  const bottom = d.box(240, 228, 120, 44, { round: true, fill: "head", text: "评估反馈", size: 10 });
  const left = d.box(40, 116, 120, 44, { round: true, fill: "head", text: "结果应用", size: 10 });

  d.arrow([[360, 30], [440, 30], [440, 116]], { start: top, end: right, head: "arrow", sw: 1.5 });
  d.arrow([[500, 160], [500, 210], [360, 210], [360, 228]], { start: right, end: bottom, head: "arrow", sw: 1.5 });
  d.arrow([[240, 250], [160, 250], [160, 190], [160, 160]], { start: bottom, end: left, head: "arrow", sw: 1.5 });
  d.arrow([[160, 116], [160, 66], [240, 66], [240, 52]], { start: left, end: top, head: "arrow", sw: 1.5 });

  // 中心闭环
  d.arrow(
    [
      [352, 140],
      [352, 102],
      [300, 102],
      [300, 140],
      [248, 140],
      [248, 178],
      [300, 178],
      [300, 140],
    ],
    { head: "arrow", stroke: "accent", dash: true, sw: 1.5 },
  );
  d.text(300, 156, "复盘", { size: 9, color: "accent" });

  d.text(40, 292, "闭环每季度转一圈；评估结果必须回到下一周期目标。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 供应链网络：供应商 → 工厂 → 仓 → 客户，库存与线路标注 */
export function supplychain(p: Palette): Skeleton[] {
  const d = new Pen("sakura.org.supplychain", p);
  const suppliers = [
    { y: 40, name: "华东原料" },
    { y: 150, name: "华南包材" },
  ];
  suppliers.forEach((supplier) => {
    d.box(16, supplier.y, 92, 50, { round: true, fill: "head" });
    d.text(62, supplier.y + 18, "供应商", { size: 9, color: "muted" });
    d.text(62, supplier.y + 36, supplier.name, { size: 9.5 });
  });

  const factory = d.box(220, 92, 120, 56, { fill: "accent", text: "中央工厂", size: 10.5 });
  suppliers.forEach((supplier) => {
    d.arrow([[108, supplier.y + 25], [220, 120]], { head: "arrow", sw: 1.5 });
  });

  const warehouse = d.box(420, 40, 92, 50, { round: true, fill: "head", text: "区域仓", size: 10 });
  const customer = d.box(540, 150, 60, 50, { round: true, fill: "head", text: "客户", size: 9.5 });
  d.arrow([[340, 112], [420, 65]], { start: factory, end: warehouse, head: "arrow", sw: 1.5 });
  d.arrow([[512, 90], [560, 150]], { start: warehouse, end: customer, head: "arrow", sw: 1.5 });
  d.arrow([[340, 132], [500, 176], [540, 176]], { start: factory, end: customer, head: "arrow", dash: true, sw: 1 });

  d.box(430, 108, 74, 24, { round: true, fill: "wash", text: "库存 120", size: 8.5, color: "muted" });
  d.box(250, 190, 74, 24, { round: true, fill: "wash", text: "在制 40", size: 8.5, color: "muted" });
  d.text(222, 78, "运输 2 d", { size: 8.5, color: "muted" });
  d.text(440, 178, "直发", { size: 8.5, color: "faint" });

  // 库存数据库
  d.unit(() => {
    d.box(28, 250, 76, 62, { fill: "head" });
    d.ellipse(28, 242, 76, 16, { fill: "head" });
    d.ellipse(28, 312, 76, 16, { fill: "head" });
    d.text(66, 288, "WMS", { size: 9, color: "muted" });
  });
  d.arrow([[104, 272], [150, 272], [150, 148], [220, 148]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });

  d.text(16, 338, "库存标注挂在节点旁，不写进连线；缺货风险用虚线直发兜底。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
