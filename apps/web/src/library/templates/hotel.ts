/** 酒店餐饮：前厅接待 / 客房清扫 SOP / 餐饮出品质控 / 宴会布场 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 前厅接待：问候 → 查询预订 → 有/无预订分支 → 房态与客史 */
export function frontdesk(p: Palette): Skeleton[] {
  const d = new Pen("sakura.hotel.frontdesk", p);
  const greet = d.box(16, 32, 120, 50, { round: true, fill: "head", text: "到店问候", size: 10 });
  const query = d.box(166, 32, 120, 50, { round: true, fill: "head", text: "查询预订", size: 10 });
  const judge = d.diamond(318, 18, 132, 80, { text: "有预订？", size: 10 });
  const checkin = d.box(482, 32, 120, 50, { round: true, fill: "accent", text: "办理入住", size: 10 });
  const assign = d.box(482, 158, 120, 50, { round: true, fill: "wash", text: "现场排房", size: 10 });

  d.arrow([[136, 57], [166, 57]], { start: greet, end: query, head: "arrow" });
  d.arrow([[286, 57], [318, 57]], { start: query, end: judge, head: "arrow" });
  d.arrow([[450, 44], [482, 48]], { start: judge, end: checkin, head: "arrow" });
  d.text(452, 28, "是", { size: 9, color: "muted" });
  d.arrow([[450, 72], [466, 72], [466, 183], [482, 183]], { start: judge, end: assign, head: "arrow" });
  d.text(452, 112, "否", { size: 9, color: "muted" });
  d.arrow([[542, 158], [542, 82]], { start: assign, end: checkin, head: "arrow", dash: true, sw: 1 });

  d.box(300, 196, 132, 48, { fill: "head", text: "房态：已清洁\n可售 12 间", size: 9 });
  d.arrow([[366, 196], [482, 110], [482, 82]], { head: "arrow", sw: 1.5 });
  d.box(468, 258, 138, 44, { dash: true, sw: 1, stroke: "muted", text: "客史：常客 · 高楼层", size: 9 });

  d.text(16, 292, "无预订先查当日房态与超额政策；入住登记须核验证件。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 客房清扫 SOP：服务员 / 领班两条泳道 + 检查项 + 时限 */
export function housekeeping(p: Palette): Skeleton[] {
  const d = new Pen("sakura.hotel.housekeeping", p);
  d.box(0, 0, 88, 140, { fill: "wash", text: "客房服务", size: 9.5, color: "muted" });
  d.box(0, 158, 88, 150, { fill: "wash", text: "领班检查", size: 9.5, color: "muted" });

  const steps = ["进房准备", "撤布草", "清洁消毒", "补充用品"];
  const ids = steps.map((step, i) =>
    d.box(106 + i * 128, 28, 112, 50, { round: true, fill: "head", text: step, size: 9.5 }),
  );
  for (let i = 0; i < ids.length - 1; i += 1) {
    d.arrow([[218 + i * 128, 53], [234 + i * 128, 53]], { start: ids[i], end: ids[i + 1], head: "arrow" });
  }

  const inspect = d.box(106, 196, 112, 50, { round: true, fill: "head", text: "领班验收", size: 9.5 });
  d.arrow([[570, 78], [570, 112], [162, 112], [162, 196]], { start: ids[3], end: inspect, head: "arrow", sw: 1.5 });

  const items = ["床品平整", "卫浴无水渍", "客用品齐全", "空调设 24 ℃"];
  items.forEach((item, i) => {
    d.unit(() => {
      const x = 256 + (i % 2) * 178;
      const y = 184 + Math.floor(i / 2) * 48;
      d.box(x, y, 168, 38, { sw: 1 });
      d.box(x + 8, y + 14, 10, 10, { fill: "wash", sw: 1 });
      d.text(x + 26, y + 19, item, { size: 9, align: "left" });
    });
  });

  d.box(106, 272, 74, 24, { round: true, fill: "wash", text: "≤30 min", size: 8.5, color: "muted" });
  d.text(106, 322, "一房一记录；发现客遗立即上报并登记。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 餐饮出品质控：粗加工 → 烹饪 → 装盘 → 出品，温控与记录 */
export function kitchenqc(p: Palette): Skeleton[] {
  const d = new Pen("sakura.hotel.kitchenqc", p);
  const stages = ["粗加工", "烹饪", "装盘", "出品"];
  const temps = ["0–4 ℃", "≥75 ℃", "≥60 ℃", "≤2 h"];

  const ids = stages.map((stage, i) =>
    d.box(20 + i * 148, 26, 120, 52, { round: true, fill: i === 3 ? "accent" : "head", text: stage, size: 10 }),
  );
  for (let i = 0; i < ids.length - 1; i += 1) {
    const x0 = 20 + i * 148 + 120;
    d.arrow([[x0, 52], [x0 + 28, 52]], { start: ids[i], end: ids[i + 1], head: "arrow" });
  }
  temps.forEach((temp, i) => {
    d.box(42 + i * 148, 92, 76, 24, { round: true, fill: "wash", text: temp, size: 8.5, color: "muted" });
  });

  d.box(20, 144, 300, 44, { fill: "head", text: "任务：留样 125 g · 冷藏 48 h", size: 9.5 });
  d.unit(() => {
    d.box(360, 136, 246, 110, { fill: "head" });
    d.box(360, 136, 246, 24, { fill: "wash", text: "出品记录", size: 9 });
    ["菜品 / 批次", "中心温度", "出餐时间", "质检人"].forEach((row, i) => {
      d.text(372, 178 + i * 20, row, { size: 9, color: "muted", align: "left" });
      d.line([[470, 184 + i * 20], [594, 184 + i * 20]], { sw: 1, stroke: "faint" });
    });
  });

  d.text(20, 268, "中心温度不合格直接废弃；记录按班次归档。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 宴会布场：分区 + 舞台 + 六桌 + 入场动线 */
export function banquet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.hotel.banquet", p);
  d.box(0, 0, 620, 300, { dash: true, sw: 1, stroke: "faint" });
  d.box(248, 20, 124, 42, { fill: "accent", text: "舞台", size: 10.5 });

  const tables = [
    [80, 120],
    [240, 120],
    [400, 120],
    [80, 220],
    [240, 220],
    [400, 220],
  ];
  tables.forEach(([x, y], i) => {
    d.unit(() => {
      d.ellipse(x, y, 44, 44, { fill: "head" });
      d.text(x + 22, y + 22, `${i + 1}`, { size: 9, color: "muted" });
      [
        [x + 16, y - 14],
        [x + 16, y + 46],
        [x - 14, y + 16],
        [x + 46, y + 16],
      ].forEach(([cx, cy]) => d.ellipse(cx, cy, 12, 12, { fill: "wash", sw: 1 }));
    });
  });

  d.box(500, 112, 100, 150, { dash: true, sw: 1, stroke: "faint", text: "备餐 / 缓冲", size: 9, color: "muted" });

  d.arrow([[310, 62], [310, 96]], { head: "arrow", stroke: "accent", sw: 2 });
  d.arrow([[310, 290], [310, 262]], { head: "arrow", stroke: "accent", sw: 2 });
  d.text(322, 280, "入场动线", { size: 9, color: "accent", align: "left" });

  d.text(12, 320, "桌距 ≥1.5 m；主桌靠近舞台，动线不穿越备餐区。", { size: 9, color: "faint", align: "left" });

  return d.els;
}
