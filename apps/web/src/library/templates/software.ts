/** 软件工程：UML 类图 / 时序图 / 流程图 / 用例图 / 状态机图 / ER 图 + 生命周期补充图型 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 类图：三段共边矩形 + 5 类关系（继承 / 实现 / 组合 / 聚合 / 关联） */
export function uml(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.uml", p);
  const BW = 232;

  d.unit(() => {
    d.box(0, 0, BW, 40, { fill: "head", text: "Order", size: 17 });
    d.box(0, 40, BW, 72, { text: "- id: UUID\n- total: Money", size: 13, font: "code", align: "left", valign: "top" });
    d.box(0, 112, BW, 64, { text: "+ pay(): void\n+ cancel(): void", size: 13, font: "code", align: "left", valign: "top" });
  });

  d.text(0, 206, "多重性标注", { size: 11, color: "faint", align: "left" });
  d.text(0, 228, "1", { size: 12, font: "code", color: "muted", align: "left" });
  d.text(34, 228, "0..*", { size: 12, font: "code", color: "muted", align: "left" });
  d.text(104, 228, "1..n", { size: 12, font: "code", color: "muted", align: "left" });

  const X = 268;
  const BWR = 86;
  const GAP = 64;
  const ROWH = 68;
  const rows = [
    { name: "继承", head: "triangle_outline" as const },
    { name: "实现", dash: true, head: "triangle_outline" as const },
    { name: "组合", startHead: "diamond" as const },
    { name: "聚合", startHead: "diamond_outline" as const },
    { name: "关联", head: "arrow" as const },
  ];

  rows.forEach((row, i) => {
    const y = i * ROWH;
    const a = d.box(X, y, BWR, 36, { text: "A", size: 13, font: "code" });
    const b = d.box(X + BWR + GAP, y, BWR, 36, { text: "B", size: 13, font: "code" });
    d.arrow(
      [
        [X + BWR, y + 18],
        [X + BWR + GAP, y + 18],
      ],
      { head: row.head, startHead: row.startHead, dash: row.dash, start: a, end: b },
    );
    d.text(X + BWR + GAP / 2, y + 56, row.name, { size: 11, color: "muted" });
    if (i === 4) {
      d.text(X + BWR + 6, y + 5, "1", { size: 11, font: "code", color: "muted", align: "left" });
      d.text(X + BWR + GAP - 6, y + 5, "0..*", { size: 11, font: "code", color: "muted", align: "right" });
    }
  });

  return d.els;
}

/** 时序图：参与者 + 虚线生命线 + 激活条 + 同步/异步/返回箭头 */
export function sequence(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.seq", p);
  const parts = [
    { text: "顾客", x: 32 },
    { text: "订单服务", x: 202 },
    { text: "支付网关", x: 372 },
  ];
  parts.forEach((part) => d.box(part.x, 0, 116, 44, { fill: "head", text: part.text, size: 14 }));

  [90, 260, 430].forEach((x) => d.line([[x, 44], [x, 404]], { dash: true, sw: 1, stroke: "muted" }));

  d.box(254, 92, 12, 220, { fill: "wash" });
  d.box(424, 180, 12, 88, { fill: "wash" });

  d.arrow([[90, 84], [254, 84]], { head: "triangle" });
  d.text(172, 72, "1 提交订单", { size: 12 });
  d.arrow([[266, 120], [304, 120], [304, 156], [266, 156]], { head: "arrow" });
  d.text(352, 138, "2 校验库存", { size: 12 });
  d.arrow([[266, 184], [424, 184]], { head: "arrow" });
  d.text(345, 172, "3 支付请求", { size: 12 });
  d.arrow([[424, 252], [266, 252]], { dash: true, head: "arrow" });
  d.text(345, 240, "4 支付结果", { size: 12, color: "muted" });
  d.arrow([[254, 300], [90, 300]], { dash: true, head: "arrow" });
  d.text(172, 288, "5 下单成功", { size: 12, color: "muted" });

  return d.els;
}

/** 流程图：圆角终态 + 直角处理 + 菱形判断 + 平行四边形输入输出 */
export function flow(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.flow", p);

  const start = d.box(180, 0, 120, 44, { round: true, fill: "accent", stroke: "accent", text: "开始", size: 15 });
  const submit = d.box(156, 76, 168, 56, { text: "提交订单", size: 15 });
  const judge = d.diamond(156, 164, 168, 92, { text: "库存充足？", size: 14 });
  const lock = d.box(156, 300, 168, 56, { text: "锁定库存", size: 15 });
  const outbound = d.poly([[164, 392], [332, 392], [316, 448], [148, 448]]);
  const end = d.box(180, 476, 120, 44, { round: true, fill: "accent", stroke: "accent", text: "结束", size: 15 });
  const restock = d.box(366, 182, 142, 56, { text: "通知补货", size: 14 });

  d.arrow([[240, 44], [240, 76]], { start, end: submit });
  d.arrow([[240, 132], [240, 164]], { start: submit, end: judge });
  d.arrow([[240, 256], [240, 300]], { start: judge, end: lock });
  d.text(250, 278, "是", { size: 11, color: "muted", align: "left" });
  d.arrow([[240, 356], [240, 392]], { start: lock });
  d.text(240, 420, "生成出库单", { size: 14 });
  d.arrow([[240, 448], [240, 476]], { end });
  d.arrow([[324, 210], [366, 210]], { start: judge, end: restock });
  d.text(334, 196, "否", { size: 11, color: "muted", align: "left" });
  d.arrow([[437, 238], [437, 498], [302, 498]], { start: restock, end });

  return d.els;
}

/** 参与者：椭圆头 + 躯干 + 双臂 + 双腿 + 名称（6 个元素） */
function actor(d: Pen, x: number, y: number, name: string) {
  d.unit(() => {
    d.ellipse(x - 10, y, 20, 20);
    d.line([[x, y + 20], [x, y + 44]]);
    d.line([[x - 15, y + 28], [x + 15, y + 28]]);
    d.line([[x, y + 44], [x - 13, y + 66]]);
    d.line([[x, y + 44], [x + 13, y + 66]]);
    d.text(x, y + 82, name, { size: 12, color: "ink" });
  });
}

/** 用例图：系统边界 + 参与者 + 用例椭圆 + include */
export function usecase(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.usecase", p);

  d.box(140, 20, 240, 280, {
    stroke: "faint",
    sw: 1,
    text: "订单系统",
    size: 12,
    valign: "top",
    color: "muted",
  });
  actor(d, 46, 74, "顾客");
  actor(d, 432, 196, "支付网关");

  d.ellipse(180, 60, 160, 50, { text: "浏览商品", size: 12 });
  const submit = d.ellipse(180, 140, 160, 50, { text: "提交订单", size: 12 });
  const pay = d.ellipse(180, 220, 160, 50, { text: "在线支付", size: 12 });

  d.line([[61, 98], [180, 85]]);
  d.line([[61, 98], [180, 165]]);
  d.line([[61, 98], [180, 245]]);
  d.line([[417, 220], [340, 245]]);

  d.arrow([[260, 190], [260, 220]], { dash: true, head: "arrow", start: submit, end: pay });
  d.text(304, 205, "«include»", { size: 11, color: "muted" });

  return d.els;
}

/** 状态机图：初态 / 终态 + 圆角状态 + 迁移 */
export function state(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.state", p);

  const init = d.ellipse(28, 36, 18, 18, { fill: "ink", stroke: "ink" });
  const unpaid = d.box(66, 22, 124, 46, { round: true, fill: "head", text: "待支付", size: 13 });
  const paid = d.box(302, 22, 124, 46, { round: true, fill: "head", text: "已支付", size: 13 });
  const shipped = d.box(302, 150, 124, 46, { round: true, fill: "head", text: "已发货", size: 13 });
  const cancelled = d.box(66, 150, 124, 46, { round: true, fill: "wash", text: "已取消", size: 13 });

  const finalOuter = d.unit(() => {
    const outer = d.ellipse(322, 272, 26, 26);
    d.ellipse(330, 280, 10, 10, { fill: "ink", stroke: "ink" });
    return outer;
  });

  d.arrow([[46, 45], [66, 45]], { start: init, end: unpaid });
  d.arrow([[190, 45], [302, 45]], { start: unpaid, end: paid });
  d.text(236, 31, "支付成功", { size: 11, color: "muted" });
  d.arrow([[128, 68], [128, 150]], { start: unpaid, end: cancelled });
  d.text(138, 109, "取消", { size: 11, color: "muted", align: "left" });
  d.arrow([[364, 68], [364, 150]], { start: paid, end: shipped });
  d.text(374, 109, "发货", { size: 11, color: "muted", align: "left" });
  d.arrow([[364, 196], [335, 272]], { start: shipped, end: finalOuter });
  d.text(362, 234, "签收", { size: 11, color: "muted" });

  return d.els;
}

/** 实体：表头 + 字段两段（字段是 Code 字体、左上对齐） */
function entity(d: Pen, x: number, y: number, w: number, name: string, fields: string[]) {
  d.unit(() => {
    d.box(x, y, w, 34, { fill: "head", text: name, size: 12.5 });
    d.box(x, y + 34, w, fields.length * 20 + 12, {
      text: fields.join("\n"),
      size: 11,
      font: "code",
      align: "left",
      valign: "top",
    });
  });
}

/** ER 图：0.18.1 没有鸦爪箭头，用三条 line 叠在关系线端点 */
export function er(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.er", p);
  const rel = { stroke: "muted" as const, sw: 2 };

  entity(d, 16, 24, 150, "Customer", ["pk id", "name", "email"]);
  entity(d, 330, 24, 154, "Order", ["pk id", "fk customer", "total", "status"]);
  entity(d, 16, 226, 150, "Product", ["pk id", "title", "price"]);
  entity(d, 330, 226, 154, "OrderItem", ["pk id", "fk order", "qty"]);

  // Customer 1 — N Order
  d.unit(() => {
    d.line([[166, 70], [330, 70]], rel);
    d.line([[176, 62], [176, 78]], rel);
    d.line([[330, 70], [342, 62]], rel);
    d.line([[330, 70], [342, 70]], rel);
    d.line([[330, 70], [342, 78]], rel);
    d.text(174, 56, "1", { size: 11, font: "code", color: "muted", align: "left" });
    d.text(318, 56, "N", { size: 11, font: "code", color: "muted", align: "right" });
  });

  // Order 1 — N OrderItem
  d.unit(() => {
    d.line([[407, 152], [407, 226]], rel);
    d.line([[399, 162], [415, 162]], rel);
    d.line([[407, 226], [399, 238]], rel);
    d.line([[407, 226], [407, 238]], rel);
    d.line([[407, 226], [415, 238]], rel);
    d.text(415, 186, "N", { size: 11, font: "code", color: "muted", align: "left" });
  });

  // Product 1 — N OrderItem
  d.unit(() => {
    d.line([[166, 272], [330, 272]], rel);
    d.line([[176, 264], [176, 280]], rel);
    d.line([[330, 272], [342, 264]], rel);
    d.line([[330, 272], [342, 272]], rel);
    d.line([[330, 272], [342, 280]], rel);
    d.text(174, 258, "1", { size: 11, font: "code", color: "muted", align: "left" });
    d.text(318, 258, "N", { size: 11, font: "code", color: "muted", align: "right" });
  });

  return d.els;
}

/* ==================================================================
 * 生命周期补充图型（通用版，不带具体业务系统名）
 * 需求分析 → 系统设计 → 数据设计；实现与测试复用上面的类图 / 时序图 /
 * 状态机图 / 部署图，不再重复建模。
 * ================================================================== */

/** 数据流图 DFD：外部实体 + 处理 + 数据存储 + 带标签的数据流 */
export function dfd(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.dfd", p);

  const user = d.box(0, 46, 96, 46, { text: "外部实体\n用户", size: 11 });
  const process = d.ellipse(150, 22, 128, 94, { fill: "head", text: "P1\n订单处理", size: 12 });

  // 数据存储：两条横线 + 左端竖线的开口矩形
  d.unit(() => {
    d.line([[332, 42], [464, 42]]);
    d.line([[332, 96], [464, 96]]);
    d.line([[332, 42], [332, 96]]);
    d.text(344, 69, "D1", { size: 10.5, font: "code", color: "muted", align: "left" });
    d.text(372, 69, "订单表", { size: 11, align: "left" });
  });

  const inventory = d.box(150, 214, 128, 46, { text: "外部实体\n库存系统", size: 11 });

  d.arrow([[96, 69], [150, 69]], { start: user, end: process, head: "arrow" });
  d.text(123, 55, "订单", { size: 10.5, color: "muted" });
  d.arrow([[278, 69], [332, 69]], { head: "arrow" });
  d.text(305, 55, "写入", { size: 10.5, color: "muted" });
  d.arrow([[214, 116], [214, 214]], { start: process, end: inventory, head: "arrow" });
  d.text(226, 164, "扣减", { size: 10.5, color: "muted", align: "left" });

  return d.els;
}

/** 业务流程图 / 泳道图：三条横向泳道 + 跨泳道流转 */
export function swimlane(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.swimlane", p);
  const lanes = [
    { name: "客户", y: 0 },
    { name: "客服", y: 96 },
    { name: "仓库", y: 192 },
  ];
  lanes.forEach((lane) => {
    d.box(0, lane.y, 468, 88, { fill: "wash", stroke: "faint", sw: 1 });
    d.box(0, lane.y, 72, 88, { fill: "head", text: lane.name, size: 12 });
  });

  const submit = d.box(96, 23, 110, 42, { fill: "head", text: "提交申请", size: 12 });
  const supplement = d.box(300, 23, 110, 42, { fill: "wash", text: "补充材料", size: 12 });
  const review = d.box(214, 119, 110, 42, { fill: "head", text: "审核资料", size: 12 });
  const judge = d.diamond(352, 113, 74, 54, { text: "通过？", size: 11 });
  const ship = d.box(330, 215, 110, 42, { fill: "head", text: "拣货发货", size: 12 });

  d.arrow([[206, 44], [214, 130]], { start: submit, end: review });
  d.arrow([[324, 140], [352, 140]], { start: review, end: judge });
  d.arrow([[389, 167], [389, 215]], { start: judge, end: ship });
  d.text(397, 190, "是", { size: 10.5, color: "muted", align: "left" });
  d.arrow([[389, 113], [389, 65]], { start: judge, end: supplement, dash: true });
  d.text(397, 88, "否", { size: 10.5, color: "muted", align: "left" });
  d.arrow([[355, 65], [269, 65], [269, 119]], { start: supplement, end: review, dash: true });

  return d.els;
}

/** 功能模块图：根模块 → 三个一级模块 → 六个叶子功能 */
export function funcmod(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.funcmod", p);
  const root = d.box(160, 0, 140, 42, { fill: "accent", text: "业务系统", size: 13 });

  const modules = [
    { text: "用户模块", x: 20 },
    { text: "订单模块", x: 175 },
    { text: "报表模块", x: 330 },
  ];
  const mids = modules.map((m) => d.box(m.x, 86, 110, 42, { fill: "head", text: m.text, size: 12 }));
  modules.forEach((m, i) => {
    const cx = m.x + 55;
    d.arrow([[230, 42], [230, 64], [cx, 64], [cx, 86]], { start: root, end: mids[i] });
  });

  const leaves = [
    { text: "注册登录", x: 0, parent: 0 },
    { text: "权限管理", x: 86, parent: 0 },
    { text: "创建订单", x: 170, parent: 1 },
    { text: "支付结算", x: 256, parent: 1 },
    { text: "业务统计", x: 340, parent: 2 },
    { text: "报表导出", x: 426, parent: 2 },
  ];
  leaves.forEach((leaf) => {
    const id = d.box(leaf.x, 172, 78, 38, { text: leaf.text, size: 10.5 });
    const px = modules[leaf.parent].x + 55;
    const cx = leaf.x + 39;
    d.arrow([[px, 128], [px, 148], [cx, 148], [cx, 172]], { start: mids[leaf.parent], end: id });
  });

  return d.els;
}

/** E-R 图（概念层，Chen 记号）：实体矩形 + 关系菱形 + 属性椭圆 */
export function erConcept(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.erconcept", p);
  const attr = (x: number, y: number, text: string) =>
    d.ellipse(x, y, 88, 34, { fill: "wash", text, size: 11 });

  const student = d.box(20, 60, 110, 44, { fill: "head", text: "学生", size: 13 });
  const course = d.box(300, 60, 110, 44, { fill: "head", text: "课程", size: 13 });
  const rel = d.diamond(175, 140, 110, 64, { fill: "head", text: "选修", size: 12 });

  attr(0, 8, "学号");
  attr(104, 8, "姓名");
  attr(282, 8, "课程号");
  attr(386, 8, "课程名");
  attr(185, 240, "成绩");

  d.line([[44, 42], [58, 60]]);
  d.line([[148, 42], [94, 60]]);
  d.line([[326, 42], [330, 60]]);
  d.line([[430, 42], [378, 60]]);
  d.line([[75, 104], [175, 172]], { stroke: "muted" });
  d.line([[355, 104], [285, 172]], { stroke: "muted" });
  d.line([[230, 204], [230, 240]], { stroke: "muted" });

  d.text(118, 130, "m", { size: 11, font: "code", color: "muted" });
  d.text(310, 130, "n", { size: 11, font: "code", color: "muted" });

  return d.els;
}

/** 物理架构图：用户 → 防火墙 → 负载均衡 → 应用服务器 → 数据库 / 缓存 */
export function archPhysical(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.archphys", p);
  d.box(110, 0, 384, 250, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "生产环境（内网）",
    size: 11,
    valign: "top",
    color: "muted",
  });

  const edge = d.box(0, 58, 96, 44, { round: true, text: "互联网用户", size: 11 });
  const fw = d.box(136, 58, 88, 44, { fill: "head", text: "防火墙", size: 12 });
  const lb = d.box(248, 58, 88, 44, { fill: "accent", text: "负载均衡", size: 12 });
  const app1 = d.box(360, 42, 120, 42, { fill: "head", text: "应用服务器 1", size: 11 });
  const app2 = d.box(360, 100, 120, 42, { fill: "head", text: "应用服务器 2", size: 11 });
  const db = d.box(248, 186, 110, 46, { text: "主数据库", size: 12 });
  const cache = d.box(370, 186, 110, 46, { text: "缓存集群", size: 11 });

  d.arrow([[96, 80], [136, 80]], { start: edge, end: fw });
  d.arrow([[224, 80], [248, 80]], { start: fw, end: lb });
  d.arrow([[336, 74], [360, 63]], { start: lb, end: app1 });
  d.arrow([[336, 86], [360, 121]], { start: lb, end: app2 });
  d.arrow([[360, 63], [345, 63], [345, 170], [303, 170], [303, 186]], { start: app1, end: db });
  d.arrow([[420, 142], [420, 186]], { start: app2, end: cache });
  d.arrow([[358, 209], [370, 209]], { startHead: "arrow", head: "arrow" });

  return d.els;
}

/** 安全架构图：接入 / 应用 / 数据三段纵深 + 右侧安全运营 */
export function archSecurity(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.archsec", p);
  d.box(0, 0, 430, 300, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "安全域",
    size: 11,
    valign: "top",
    color: "muted",
  });

  const ext = d.box(20, 24, 120, 42, { round: true, text: "外部访问", size: 11 });
  const s1 = d.box(20, 92, 290, 48, { fill: "head", text: "接入安全　WAF · 抗 DDoS · 身份认证", size: 11 });
  const s2 = d.box(20, 158, 290, 48, { fill: "head", text: "应用安全　OAuth2 · RBAC · 审计日志", size: 11 });
  const s3 = d.box(20, 224, 290, 48, { fill: "head", text: "数据安全　TLS · 字段加密 · 脱敏", size: 11 });
  d.box(330, 92, 80, 180, { dash: true, stroke: "accent", text: "安全运营\n监控\n告警\n应急", size: 10.5 });

  d.arrow([[80, 66], [80, 92]], { start: ext, end: s1 });
  d.arrow([[165, 140], [165, 158]], { start: s1, end: s2 });
  d.arrow([[165, 206], [165, 224]], { start: s2, end: s3 });
  [116, 182, 248].forEach((y) => d.arrow([[310, y], [330, y]], { dash: true, head: "arrow" }));

  return d.els;
}

/** 应用架构图：渠道 → API 网关 → 服务 → 消息总线 → 数据库 */
export function archApplication(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.archapp", p);
  const channels = [
    { text: "Web 端", x: 0 },
    { text: "移动 App", x: 124 },
    { text: "小程序", x: 248 },
  ];
  const chIds = channels.map((c) =>
    d.box(c.x, 0, 110, 42, { round: true, fill: "head", text: c.text, size: 11 }),
  );
  const gateway = d.box(58, 76, 314, 42, { fill: "accent", text: "API 网关 / BFF", size: 12 });
  chIds.forEach((id, i) => {
    const cx = channels[i].x + 55;
    d.arrow([[cx, 42], [cx, 60], [215, 60], [215, 76]], { start: id, end: gateway });
  });

  const services = [
    { text: "用户服务", x: 0 },
    { text: "订单服务", x: 124 },
    { text: "支付服务", x: 248 },
  ];
  const svcIds = services.map((s) =>
    d.box(s.x, 158, 110, 46, { fill: "head", text: s.text, size: 12 }),
  );
  svcIds.forEach((id, i) => {
    const cx = services[i].x + 55;
    d.arrow([[215, 118], [215, 138], [cx, 138], [cx, 158]], { start: gateway, end: id });
  });

  const bus = d.box(0, 236, 358, 28, { fill: "wash", text: "消息总线 / 事件流", size: 10.5, font: "code" });
  svcIds.forEach((id, i) => {
    const cx = services[i].x + 55;
    d.arrow([[cx, 204], [cx, 236]], { start: id, end: bus });
  });
  const db = d.box(382, 236, 90, 42, { text: "数据库", size: 11 });
  d.arrow([[358, 257], [382, 257]], { start: bus, end: db });

  return d.els;
}

/** 数据架构图：数据源 → 集成 → 数仓分层 → 消费 */
export function archData(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.archdata", p);
  const srcs = [
    { text: "业务库", y: 0 },
    { text: "日志", y: 60 },
    { text: "第三方", y: 120 },
  ];
  const srcIds = srcs.map((s) => d.box(0, s.y, 100, 44, { fill: "head", text: s.text, size: 11 }));
  const ingest = d.box(136, 52, 104, 60, { fill: "accent", text: "数据集成\nCDC / ETL", size: 10.5 });
  srcs.forEach((s, i) => {
    d.arrow([[100, s.y + 22], [136, 82]], { start: srcIds[i], end: ingest });
  });

  const layers = [
    { text: "贴源层 ODS", y: 0 },
    { text: "明细层 DWD", y: 58 },
    { text: "汇总层 DWS", y: 116 },
    { text: "应用层 ADS", y: 174 },
  ];
  const layerIds = layers.map((l) => d.box(276, l.y, 150, 44, { fill: "head", text: l.text, size: 11 }));
  d.arrow([[240, 82], [258, 82], [258, 22], [276, 22]], { start: ingest, end: layerIds[0] });
  layers.forEach((l, i) => {
    if (i > 0) d.arrow([[351, l.y - 14], [351, l.y]], { start: layerIds[i - 1], end: layerIds[i] });
  });
  const consume = d.box(276, 240, 150, 44, { fill: "wash", text: "BI · 报表 · 算法", size: 11 });
  d.arrow([[351, 218], [351, 240]], { start: layerIds[3], end: consume });

  return d.els;
}

/** UML 对象图：对象两段框 + 链 + 多重性 */
export function objectDiagram(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.obj", p);
  d.unit(() => {
    d.box(0, 0, 150, 30, { fill: "head", text: "alice: Customer", size: 11 });
    d.box(0, 30, 150, 56, { text: "id = C001\nname = Alice", size: 10.5, font: "code", align: "left", valign: "top" });
  });
  d.unit(() => {
    d.box(240, 120, 160, 30, { fill: "head", text: "o1001: Order", size: 11 });
    d.box(240, 150, 160, 56, { text: "status = PAID\ntotal = 128", size: 10.5, font: "code", align: "left", valign: "top" });
  });

  d.line([[150, 58], [240, 150]], { stroke: "muted" });
  d.text(193, 96, "owns", { size: 10.5, color: "muted" });
  d.text(158, 72, "1", { size: 10, font: "code", color: "muted", align: "left" });
  d.text(226, 138, "0..*", { size: 10, font: "code", color: "muted", align: "right" });

  return d.els;
}

/** UML 包图：三个包（带页签）+ 依赖箭头 */
export function packageDiagram(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.pkg", p);
  d.box(0, 0, 74, 22, { fill: "head", text: "domain", size: 10.5 });
  d.box(0, 22, 164, 108, { text: "Order\nCustomer\nProduct", size: 11, font: "code" });
  d.box(210, 54, 74, 22, { fill: "head", text: "service", size: 10.5 });
  d.box(210, 76, 164, 96, { text: "OrderService\nPayService", size: 11, font: "code" });
  d.box(0, 206, 74, 22, { fill: "head", text: "infra", size: 10.5 });
  d.box(0, 228, 164, 82, { text: "OrderRepo\nPayClient", size: 11, font: "code" });

  d.arrow([[210, 110], [164, 76]], { dash: true, head: "arrow" });
  d.arrow([[210, 172], [164, 250]], { dash: true, head: "arrow" });

  return d.els;
}

/** UML 组件图：组件框（左侧两个小页签）+ 供接口圆 + 使用依赖 */
export function componentDiagram(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.comp", p);
  const node = (x: number, y: number, w: number, h: number, name: string, artifact: string) => {
    d.unit(() => {
      d.box(x, y, w, h, { fill: "head", text: name, size: 11.5 });
      d.box(x - 14, y + 18, 16, 12, { fill: "wash", stroke: "muted", sw: 1 });
      d.box(x - 14, y + 38, 16, 12, { fill: "wash", stroke: "muted", sw: 1 });
      d.box(x + 14, y + h - 34, w - 28, 24, { text: artifact, size: 10, font: "code" });
    });
  };
  node(34, 20, 160, 90, "订单组件", "order.war");
  node(34, 190, 160, 90, "支付组件", "pay.jar");

  d.ellipse(300, 52, 30, 30, { fill: "wash" });
  d.text(315, 96, "IOrder", { size: 10.5, font: "code", color: "muted" });
  d.line([[194, 65], [300, 67]], { stroke: "muted" });
  d.arrow([[194, 235], [285, 82]], { dash: true, head: "arrow", stroke: "muted" });
  d.text(250, 168, "«use»", { size: 10, color: "muted" });

  return d.els;
}

/** 通信图：对象 + 链 + 编号消息 */
export function communication(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.comm", p);
  const customer = d.box(0, 96, 92, 44, { fill: "head", text: "客户", size: 12 });
  const order = d.box(176, 0, 110, 44, { fill: "head", text: "订单", size: 12 });
  const stock = d.box(176, 192, 110, 44, { fill: "head", text: "库存", size: 12 });
  const pay = d.box(360, 96, 100, 44, { fill: "head", text: "支付", size: 12 });

  d.arrow([[92, 108], [176, 34]], { start: customer, end: order });
  d.text(120, 56, "1 创建", { size: 10.5, color: "muted" });
  d.arrow([[231, 44], [231, 192]], { start: order, end: stock });
  d.text(239, 110, "2 扣减", { size: 10.5, color: "muted", align: "left" });
  d.arrow([[286, 34], [360, 104]], { start: order, end: pay });
  d.text(305, 58, "3 支付", { size: 10.5, color: "muted" });
  d.arrow([[360, 126], [286, 44]], { start: pay, end: order, dash: true });
  d.text(310, 128, "4 结果", { size: 10.5, color: "muted" });

  return d.els;
}

/** UML 活动图：初态 → 动作 → 判定 → 两条分支 → 终态 */
export function activity(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.activity", p);
  const init = d.ellipse(171, 0, 18, 18, { fill: "ink", stroke: "ink" });
  const a1 = d.box(130, 42, 100, 44, { round: true, fill: "head", text: "接收订单", size: 11.5 });
  const dec = d.diamond(140, 112, 80, 62, { text: "库存\n充足？", size: 10.5 });
  const a2 = d.box(288, 121, 122, 44, { round: true, fill: "head", text: "锁定库存", size: 11.5 });
  const a3 = d.box(130, 214, 100, 42, { round: true, fill: "wash", text: "通知补货", size: 11.5 });
  const endOuter = d.ellipse(180, 300, 30, 30);
  d.ellipse(189, 309, 12, 12, { fill: "ink", stroke: "ink" });

  d.arrow([[180, 18], [180, 42]], { start: init, end: a1 });
  d.arrow([[180, 86], [180, 112]], { start: a1, end: dec });
  d.arrow([[220, 143], [288, 143]], { start: dec, end: a2 });
  d.text(248, 129, "是", { size: 10, color: "muted" });
  d.arrow([[180, 174], [180, 214]], { start: dec, end: a3 });
  d.text(190, 192, "否", { size: 10, color: "muted", align: "left" });
  d.arrow([[349, 165], [349, 315], [210, 315]], { start: a2, end: endOuter });
  d.arrow([[180, 256], [180, 300]], { start: a3, end: endOuter });

  return d.els;
}

/** UML 部署图：客户端节点 + 应用服务器节点 + 数据库节点 */
export function deployment(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.deploy", p);
  d.unit(() => {
    d.box(0, 30, 110, 116, { fill: "wash" });
    d.box(14, 58, 82, 46, { fill: "head", text: "浏览器", size: 10.5 });
  });
  d.text(55, 42, "«device» 客户端", { size: 10.5, color: "muted" });

  d.unit(() => {
    d.box(150, 0, 180, 168, { fill: "wash" });
    d.box(166, 40, 148, 40, { fill: "head", text: "app.war", size: 10.5, font: "code" });
    d.box(166, 90, 148, 40, { fill: "head", text: "api.jar", size: 10.5, font: "code" });
  });
  d.text(240, 12, "«server» 应用服务器", { size: 10.5, color: "muted" });

  d.unit(() => {
    d.box(370, 60, 120, 110, { fill: "wash" });
    d.box(384, 96, 92, 46, { fill: "head", text: "MySQL", size: 10.5, font: "code" });
  });
  d.text(430, 72, "«server» 数据库", { size: 10.5, color: "muted" });

  d.arrow([[110, 82], [150, 82]], { head: "arrow" });
  d.text(130, 68, "HTTPS", { size: 9.5, color: "muted" });
  d.arrow([[330, 110], [370, 118]], { head: "arrow" });
  d.text(350, 96, "JDBC", { size: 9.5, color: "muted" });

  return d.els;
}

/** N-S 图：顺序 / 选择 / 循环三种结构嵌套 */
export function nsChart(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.ns", p);
  d.box(0, 0, 320, 330, { sw: 2 });
  d.box(0, 0, 320, 58, { text: "输入数据", size: 12 });
  d.box(0, 58, 320, 32, { fill: "wash", text: "条件成立？", size: 11 });
  d.box(0, 90, 160, 116, { text: "处理 A", size: 12 });
  d.box(160, 90, 160, 116, { text: "处理 B", size: 12 });
  d.text(150, 104, "T", { size: 10, color: "muted" });
  d.text(170, 104, "F", { size: 10, color: "muted" });
  d.box(0, 206, 320, 64, {});
  d.line([[0, 228], [320, 228]], { sw: 1, stroke: "muted" });
  d.text(160, 217, "WHILE 未结束", { size: 10.5, color: "muted" });
  d.text(160, 247, "循环体", { size: 12 });
  d.box(0, 270, 320, 60, { text: "输出结果", size: 12 });

  return d.els;
}

/** PAD 图：主程序竖线 + 每个步骤横向挂接 */
export function padChart(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.pad", p);
  d.line([[46, 44], [46, 342]], { stroke: "muted", sw: 1.5 });
  d.box(0, 0, 140, 44, { fill: "head", text: "主程序", size: 12 });

  const rows = [
    { text: "输入数据", y: 64 },
    { text: "循环：未结束", y: 124 },
    { text: "处理数据", y: 184 },
    { text: "结束条件", y: 244 },
    { text: "输出结果", y: 304 },
  ];
  rows.forEach((row) => {
    d.box(100, row.y, 140, 38, { text: row.text, size: 11 });
    d.line([[46, row.y + 19], [100, row.y + 19]], { stroke: "muted", sw: 1 });
  });

  return d.els;
}

/** 判定表：条件 / 动作 × 规则网格 */
export function decisionTable(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.dtable", p);
  const X = [0, 130, 194, 258, 322, 388];
  const Y = [0, 40, 80, 120, 160, 200];
  X.forEach((x) => d.line([[x, 0], [x, 200]], { sw: 1 }));
  Y.forEach((y) => d.line([[0, y], [388, y]], { sw: 1 }));

  d.text(65, 20, "条件 / 动作", { size: 10.5 });
  ["规则 1", "规则 2", "规则 3", "规则 4"].forEach((label, i) => {
    d.text((X[i + 1] + X[i + 2]) / 2, 20, label, { size: 10.5 });
  });
  d.text(65, 60, "是否会员", { size: 10.5 });
  d.text(65, 100, "金额 > 100", { size: 10.5 });
  d.text(65, 140, "折扣", { size: 10.5 });
  d.text(65, 180, "赠品", { size: 10.5 });

  const values = [
    ["Y", "Y", "N", "N"],
    ["Y", "N", "—", "—"],
    ["9 折", "95 折", "8 折", "原价"],
    ["有", "无", "无", "无"],
  ];
  values.forEach((row, r) => {
    row.forEach((value, c) => {
      d.text((X[c + 1] + X[c + 2]) / 2, Y[r + 1] + 20, value, { size: 10.5 });
    });
  });
  d.text(192, 218, "Y = 是　N = 否　— = 无关", { size: 9.5, color: "muted" });

  return d.els;
}

/** 判定树：会员 → 金额 → 折扣叶子 */
export function decisionTree(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.dtree", p);
  const root = d.diamond(150, 0, 116, 62, { fill: "head", text: "是否会员？", size: 10.5 });
  const left = d.diamond(18, 102, 116, 62, { fill: "head", text: "金额 > 100？", size: 10.5 });
  const right = d.box(304, 112, 108, 42, { fill: "wash", text: "原价", size: 11.5 });
  const l1 = d.box(0, 212, 96, 42, { fill: "head", text: "9 折", size: 11.5 });
  const l2 = d.box(116, 212, 96, 42, { fill: "head", text: "95 折", size: 11.5 });

  d.arrow([[208, 31], [76, 102]], { start: root, end: left });
  d.text(120, 58, "是", { size: 10, color: "muted" });
  d.arrow([[266, 31], [304, 133]], { start: root, end: right });
  d.text(294, 44, "否", { size: 10, color: "muted" });
  d.arrow([[76, 164], [48, 212]], { start: left, end: l1 });
  d.text(50, 182, "是", { size: 10, color: "muted" });
  d.arrow([[76, 164], [164, 212]], { start: left, end: l2 });
  d.text(118, 182, "否", { size: 10, color: "muted" });

  return d.els;
}

/** 界面原型图：浏览器框架 + 顶栏 / 侧栏 / 卡片列表 / 主按钮 */
export function prototype(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.prototype", p);
  d.box(0, 0, 430, 300, { stroke: "muted", sw: 1.5 });
  d.box(0, 0, 430, 26, { fill: "wash" });
  d.text(12, 13, "浏览器", { size: 9.5, color: "muted", align: "left" });
  d.box(14, 36, 60, 16, { fill: "accent" });
  d.text(76, 44, "Logo", { size: 9.5, color: "muted", align: "left" });
  d.box(250, 36, 160, 16, { fill: "wash", text: "搜索…", size: 9, color: "muted" });
  d.text(398, 44, "用户", { size: 9.5, align: "left", color: "muted" });
  d.line([[0, 62], [430, 62]], { sw: 1, stroke: "faint" });

  d.box(0, 62, 110, 238, { fill: "wash", stroke: "faint" });
  ["首页", "订单", "设置"].forEach((label, i) =>
    d.text(16, 88 + i * 30, label, { size: 10.5, align: "left" }),
  );

  [80, 142, 204].forEach((y, i) => {
    d.box(128, y, 282, 50, { fill: "head" });
    d.text(140, y + 18, `卡片标题 ${i + 1}`, { size: 10, align: "left" });
    d.text(140, y + 36, "摘要文字占位…", { size: 9, color: "muted", align: "left" });
  });
  d.box(128, 266, 96, 32, { fill: "accent", text: "提交", size: 10.5 });

  return d.els;
}

/** 关系模式图：关系模式框 + 主外键 + 鸦爪连线 */
export function relationSchema(p: Palette): Skeleton[] {
  const d = new Pen("sakura.se.relschema", p);
  const rel = (x: number, y: number, w: number, title: string, fields: string[]) => {
    d.unit(() => {
      d.box(x, y, w, 32, { fill: "head", text: title, size: 12 });
      d.box(x, y + 32, w, fields.length * 22 + 12, {
        text: fields.join("\n"),
        size: 10.5,
        font: "code",
        align: "left",
        valign: "top",
      });
    });
  };
  rel(0, 0, 180, "学生", ["PK 学号", "姓名", "班级"]);
  rel(280, 0, 160, "课程", ["PK 课程号", "课程名", "学分"]);
  rel(100, 180, 200, "选课", ["PK,FK 学号", "PK,FK 课程号", "成绩"]);

  d.arrow([[190, 180], [110, 110]], { startHead: "crowfoot_many", head: "crowfoot_one", stroke: "muted" });
  d.text(196, 148, "N", { size: 10, font: "code", color: "muted", align: "left" });
  d.text(118, 94, "1", { size: 10, font: "code", color: "muted", align: "left" });
  d.arrow([[250, 180], [350, 110]], { startHead: "crowfoot_many", head: "crowfoot_one", stroke: "muted" });
  d.text(256, 158, "N", { size: 10, font: "code", color: "muted", align: "left" });
  d.text(356, 94, "1", { size: 10, font: "code", color: "muted", align: "left" });

  return d.els;
}
