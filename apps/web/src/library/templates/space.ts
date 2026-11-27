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
