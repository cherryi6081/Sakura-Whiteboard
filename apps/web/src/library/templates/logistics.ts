/** 交通与物流：仓储作业流程 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 仓储作业：收货 → 存储 → 拣货 → 打包 → 发运 五个库区与内部作业元素 */
export function warehouseops(p: Palette): Skeleton[] {
  const d = new Pen("sakura.trans.warehouseops", p);
  const W = 132;
  const H = 180;
  const GAP = 20;
  const Y = 40;
  const zones = ["收货区", "存储区", "拣货区", "打包区", "发运区"];

  zones.forEach((zone, i) => {
    const x = 10 + i * (W + GAP);
    d.box(x, Y, W, H);
    d.box(x, Y, W, 30, { fill: "wash", text: `${i + 1} ${zone}`, size: 11 });
  });

  const zoneX = (i: number) => 10 + i * (W + GAP);

  // 收货区：两垛到货
  d.box(zoneX(0) + 20, 86, 92, 38, { fill: "head" });
  d.box(zoneX(0) + 20, 130, 92, 38, { fill: "head" });
  d.text(zoneX(0) + 66, 104, "到货", { size: 10, color: "muted" });
  d.text(zoneX(0) + 66, 148, "待检", { size: 10, color: "muted" });

  // 存储区：四组货架
  [
    [14, 48],
    [68, 48],
    [14, 96],
    [68, 96],
  ].forEach(([dx, dy]) => {
    const x = zoneX(1) + dx;
    const y = Y + dy;
    d.unit(() => {
      d.box(x, y, 50, 32, { fill: "head", sw: 1 });
      d.line([[x, y + 11], [x + 50, y + 11]], { sw: 1 });
      d.line([[x, y + 22], [x + 50, y + 22]], { sw: 1 });
    });
  });
  d.text(zoneX(1) + 66, 176, "货架 / 库位", { size: 9.5, color: "muted" });

  // 拣货区：拣货车 + 料箱
  d.unit(() => {
    d.box(zoneX(2) + 30, 96, 60, 40, { fill: "wash" });
    d.ellipse(zoneX(2) + 36, 142, 10, 10, { fill: "ink", stroke: "ink" });
    d.ellipse(zoneX(2) + 74, 142, 10, 10, { fill: "ink", stroke: "ink" });
    d.line([[zoneX(2) + 90, 104], [zoneX(2) + 104, 92]], { sw: 2 });
  });
  d.box(zoneX(2) + 42, 66, 36, 22, { fill: "head", sw: 1 });

  // 打包区：包裹 + 胶带
  d.unit(() => {
    d.box(zoneX(3) + 30, 78, 66, 52, { fill: "head" });
    d.line([[zoneX(3) + 63, 78], [zoneX(3) + 63, 130]], { sw: 2, stroke: "muted" });
  });
  d.box(zoneX(3) + 38, 148, 50, 26, { fill: "wash", sw: 1 });

  // 发运区：货车 + 月台
  d.unit(() => {
    d.box(zoneX(4) + 24, 92, 64, 40, { fill: "head" });
    d.box(zoneX(4) + 88, 102, 26, 30, { fill: "head" });
    d.ellipse(zoneX(4) + 36, 136, 14, 14, { fill: "ink", stroke: "ink" });
    d.ellipse(zoneX(4) + 86, 136, 14, 14, { fill: "ink", stroke: "ink" });
  });
  d.line([[zoneX(4) + 14, 150], [zoneX(4) + 118, 150]], { dash: true, sw: 1, stroke: "faint" });
  d.text(zoneX(4) + 66, 172, "月台", { size: 9.5, color: "muted" });

  // 库区之间的作业动线
  for (let i = 0; i < zones.length - 1; i += 1) {
    const x = zoneX(i) + W;
    d.arrow([[x + 3, Y + 110], [x + GAP - 3, Y + 110]], { head: "arrow" });
  }

  return d.els;
}
