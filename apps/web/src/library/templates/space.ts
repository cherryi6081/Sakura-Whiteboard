/** 建筑与空间：户型平面图 */
import { Pen, type Pt, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 四分之一圆弧（门扇轨迹）；角度用度，y 轴向下 */
function arcPoints(cx: number, cy: number, r: number, from: number, to: number): Pt[] {
  const steps = 6;
  const points: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return points;
}

/** 门：门扇直线 + 四分之一圆弧（铰链在 hx/hy） */
function door(d: Pen, hx: number, hy: number, r: number, from: number, to: number) {
  d.unit(() => {
    const arc = arcPoints(hx, hy, r, from, to);
    d.line([[hx, hy], arc[0]], { sw: 1.5 });
    d.line(arc, { sw: 1 });
  });
}

/** 窗：用画布同色块压掉墙体，再画窗框与中缝 */
function windowBox(d: Pen, x: number, y: number, w: number, h: number, horizontal: boolean) {
  d.unit(() => {
    d.box(x, y, w, h, { fill: "head", stroke: "muted", sw: 1 });
    if (horizontal) d.line([[x, y + h / 2], [x + w, y + h / 2]], { sw: 1, stroke: "muted" });
    else d.line([[x + w / 2, y], [x + w / 2, y + h]], { sw: 1, stroke: "muted" });
  });
}

/**
 * 户型平面图：外墙 + 内墙 + 门窗 + 家具 + 房间标签。
 *
 * 墙体是实心矩形（粗线在缩略图里会糊成一条），门窗用「盖掉墙体再画符号」的方式，
 * 不切墙段，坐标更好维护；标签是独立文本，移动房间时一起框选即可。
 */
export function floorplan(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.floorplan", p);
  const wall = { fill: "ink" as const, stroke: "ink" as const, sw: 1 };

  // 外墙：下墙留入户门洞（300–360）
  d.box(10, 10, 640, 10, wall);
  d.box(10, 400, 290, 10, wall);
  d.box(360, 400, 290, 10, wall);
  d.box(10, 10, 10, 400, wall);
  d.box(640, 10, 10, 400, wall);

  // 内墙：横向 y=200，留三个门洞（70–130 / 300–350 / 470–520）
  d.box(10, 200, 60, 10, wall);
  d.box(130, 200, 170, 10, wall);
  d.box(350, 200, 120, 10, wall);
  d.box(520, 200, 130, 10, wall);
  // 纵向 x=250 / x=430；x=520 留卫生间门洞（240–290）
  d.box(245, 10, 10, 190, wall);
  d.box(425, 10, 10, 190, wall);
  d.box(515, 200, 10, 40, wall);
  d.box(515, 290, 10, 120, wall);

  // 窗：主卧 / 次卧 / 厨房（上墙）+ 客厅（左墙）
  windowBox(d, 80, 10, 100, 10, true);
  windowBox(d, 300, 10, 80, 10, true);
  windowBox(d, 500, 10, 100, 10, true);
  windowBox(d, 10, 260, 10, 90, false);

  // 门：入户 / 主卧 / 次卧 / 厨房 / 卫生间
  door(d, 300, 400, 58, -90, 0);
  d.text(250, 386, "入户", { size: 9, color: "muted", align: "left" });
  door(d, 70, 200, 58, -90, 0);
  door(d, 300, 200, 50, -90, 0);
  door(d, 520, 200, 50, -90, -180);
  door(d, 520, 240, 50, 0, 90);

  // 主卧：床 + 枕头
  d.unit(() => {
    d.box(40, 50, 120, 150, { fill: "head" });
    d.box(52, 62, 96, 34, { fill: "wash", stroke: "muted", sw: 1 });
    d.line([[40, 112], [160, 112]], { sw: 1, stroke: "muted" });
  });
  // 次卧：床
  d.unit(() => {
    d.box(280, 50, 110, 130, { fill: "head" });
    d.box(292, 62, 86, 30, { fill: "wash", stroke: "muted", sw: 1 });
    d.line([[280, 108], [390, 108]], { sw: 1, stroke: "muted" });
  });
  // 客厅：沙发 + 茶几
  d.unit(() => {
    d.box(50, 290, 170, 50, { round: true, fill: "wash" });
    d.line([[50, 302], [220, 302]], { sw: 1, stroke: "muted" });
    d.line([[107, 302], [107, 340]], { sw: 1, stroke: "muted" });
    d.line([[163, 302], [163, 340]], { sw: 1, stroke: "muted" });
  });
  d.box(120, 360, 90, 46, { round: true, fill: "head" });
  // 厨房：操作台 + 水槽 + 餐桌
  d.unit(() => {
    d.box(450, 40, 170, 46, { fill: "wash" });
    d.ellipse(500, 52, 40, 22, { fill: "head", stroke: "muted", sw: 1 });
  });
  d.box(470, 104, 100, 68, { round: true, fill: "head" });
  // 卫生间：马桶
  d.unit(() => {
    d.box(560, 226, 40, 18, { fill: "head", stroke: "muted", sw: 1 });
    d.ellipse(562, 244, 36, 30, { fill: "head", stroke: "muted", sw: 1 });
  });
  // 阳台：洗衣机 + 绿植
  d.box(540, 330, 50, 50, { fill: "head" });
  d.ellipse(610, 340, 28, 28, { fill: "wash", stroke: "muted", sw: 1 });

  // 房间标签
  d.text(200, 100, "主卧\n12.0 m²", { size: 10.5, color: "muted" });
  d.text(405, 100, "次卧\n9.6 m²", { size: 10.5, color: "muted" });
  d.text(600, 130, "厨房\n8.4 m²", { size: 10.5, color: "muted" });
  d.text(270, 245, "客厅\n22.0 m²", { size: 10.5, color: "muted" });
  d.text(585, 218, "卫生间", { size: 10, color: "muted" });
  d.text(600, 392, "阳台", { size: 9.5, color: "muted" });

  return d.els;
}

/** 建筑功能分区：外轮廓 + 四个功能分区 + 流线 + 指北针 */
export function zones(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.zones", p);
  d.box(0, 0, 620, 330, { sw: 3 });

  const blocks = [
    { x: 18, y: 18, w: 268, h: 142, name: "公共区\n门厅 · 接待", fill: "wash" as const },
    { x: 300, y: 18, w: 302, h: 142, name: "办公区\n开放工位 · 会议", fill: "head" as const },
    { x: 18, y: 174, w: 180, h: 138, name: "设备区\n机房 · 配电", fill: "head" as const },
    { x: 212, y: 174, w: 390, h: 138, name: "后勤区\n仓储 · 员工", fill: "wash" as const },
  ];
  blocks.forEach((block) => {
    d.box(block.x, block.y, block.w, block.h, { fill: block.fill });
    d.text(block.x + block.w / 2, block.y + block.h / 2, block.name, { size: 11, color: "muted" });
  });

  d.arrow([[240, 90], [300, 90]], { head: "arrow", stroke: "accent", sw: 2 });
  d.arrow([[150, 160], [150, 174]], { head: "arrow", stroke: "accent", sw: 2 });
  d.arrow([[286, 242], [330, 242]], { head: "arrow", stroke: "accent", sw: 2 });

  // 指北针
  d.unit(() => {
    d.ellipse(548, 28, 44, 44);
    d.poly([[570, 36], [576, 58], [570, 53], [564, 58]], { fill: "ink" });
    d.text(570, 80, "N", { size: 9, color: "muted" });
  });

  d.text(18, 322, "分区边界与消防分区对齐；流线避免穿越设备区。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 施工现场平面：围挡 + 塔吊 + 材料堆场 + 临时道路 + 办公区 */
export function site(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.site", p);
  d.box(0, 0, 620, 330, { dash: true, sw: 1.5, stroke: "muted" });

  // 围挡
  d.line([[0, 14], [620, 14]], { sw: 2 });
  for (let x = 0; x <= 620; x += 31) d.line([[x, 4], [x, 24]], { sw: 1, stroke: "muted" });
  d.text(310, 38, "围挡", { size: 9, color: "muted" });

  // 塔吊
  d.unit(() => {
    const cx = 96;
    d.line([[cx, 150], [cx, 54]], { sw: 2 });
    d.line([[cx - 50, 54], [cx + 58, 54]], { sw: 2 });
    d.box(cx - 50, 46, 22, 16, { fill: "wash", sw: 1 });
    d.line([[cx + 34, 54], [cx + 34, 84]], { sw: 1, stroke: "muted" });
    d.box(cx + 28, 84, 12, 10, { fill: "head", sw: 1 });
  });
  d.text(96, 162, "塔吊", { size: 9, color: "muted" });

  // 材料堆场
  d.box(36, 186, 112, 68, { dash: true, sw: 1, stroke: "faint", text: "材料堆场", size: 10, color: "muted" });
  // 加工棚
  d.box(190, 186, 120, 68, { fill: "wash", text: "钢筋加工棚", size: 9.5, color: "muted" });
  // 办公 / 生活区
  d.box(360, 182, 132, 76, { fill: "head" });
  d.text(426, 210, "办公 · 生活区", { size: 10, color: "muted" });
  d.text(426, 234, "2F 集装箱房", { size: 9, color: "faint" });

  // 临时道路（横贯场地）
  d.box(0, 276, 620, 28, { fill: "wash", stroke: "muted", sw: 1 });
  d.line([[0, 290], [620, 290]], { dash: true, sw: 1, stroke: "faint" });
  d.text(60, 290, "临时道路", { size: 9, color: "muted" });
  d.text(520, 290, "出入口 →", { size: 9, color: "muted" });

  // 塔吊覆盖半径
  d.line([[96, 84], [96, 186]], { dash: true, sw: 1, stroke: "faint" });
  d.text(120, 128, "作业半径 35 m", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 室内动线图：平面底图 + 房间 + 动线 + 节点 + 视线标记 */
export function circulation(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.circulation", p);
  d.box(0, 0, 620, 286, { fill: "head", stroke: "muted", sw: 1 });
  for (let x = 62; x < 620; x += 62) d.line([[x, 0], [x, 286]], { sw: 1, stroke: "faint" });
  for (let y = 57; y < 286; y += 57) d.line([[0, y], [620, y]], { sw: 1, stroke: "faint" });

  // 房间
  d.box(24, 24, 180, 150, { fill: "wash", text: "展厅", size: 11, color: "muted" });
  d.box(236, 24, 160, 150, { fill: "wash", text: "洽谈室", size: 11, color: "muted" });
  d.box(428, 24, 170, 150, { fill: "wash", text: "开放办公", size: 11, color: "muted" });
  d.box(24, 204, 574, 58, { fill: "wash", text: "走廊 / 休息区", size: 11, color: "muted" });

  // 主动线（展厅 → 洽谈 → 办公 → 走廊）
  d.arrow(
    [
      [114, 174],
      [114, 196],
      [316, 196],
      [316, 174],
    ],
    { head: "arrow", stroke: "accent", sw: 2 },
  );
  d.arrow([[396, 100], [428, 100]], { head: "arrow", stroke: "accent", sw: 2 });
  d.arrow([[513, 174], [513, 204]], { head: "arrow", stroke: "accent", sw: 2 });

  [
    [114, 196],
    [316, 196],
    [513, 190],
  ].forEach(([x, y]) => d.ellipse(x - 6, y - 6, 12, 12, { fill: "accent", stroke: "accent" }));

  // 视线标记
  d.arrow([[84, 60], [84, 24]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });
  d.text(96, 46, "视线", { size: 9, color: "faint", align: "left" });

  d.text(24, 306, "动线宽度按 1.2 m 净宽校核；节点为转折与停留点。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
