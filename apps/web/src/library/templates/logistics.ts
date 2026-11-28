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

/** 运输网络图：五个枢纽 + 干线 + 时效标注 */
export function transportnet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.trans.transportnet", p);
  const hubs = [
    { x: 488, y: 20, name: "北京" },
    { x: 62, y: 48, name: "上海" },
    { x: 286, y: 136, name: "武汉" },
    { x: 42, y: 238, name: "成都" },
    { x: 470, y: 238, name: "广州" },
  ];

  const routes: Array<[number, number, string]> = [
    [0, 2, "3 h"],
    [1, 2, "2 h"],
    [2, 3, "1.5 h"],
    [2, 4, "2 h"],
    [3, 4, "4 h"],
  ];

  routes.forEach(([from, to, time]) => {
    const a = hubs[from];
    const b = hubs[to];
    d.line([[a.x + 17, a.y + 17], [b.x + 17, b.y + 17]], { sw: 2, stroke: "muted" });
    d.box((a.x + b.x) / 2 + 6, (a.y + b.y) / 2 - 24, 56, 22, {
      round: true,
      fill: "head",
      text: time,
      size: 8.5,
      color: "muted",
    });
  });

  hubs.forEach((hub) => {
    d.unit(() => {
      d.ellipse(hub.x, hub.y, 34, 34, { fill: "wash" });
      d.text(hub.x + 17, hub.y + 44, hub.name, { size: 9, color: "muted" });
    });
  });

  d.box(286, 262, 260, 46, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "干线：航空 + 高铁 + 公路\n时效为门到门参考值",
    size: 9,
    color: "muted",
  });
  d.text(42, 316, "枢纽之间不画重复线路；新增城市先挂到最近枢纽。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 港口装卸流程：船舶 → 岸桥 → 堆场 → 集卡 */
export function port(p: Palette): Skeleton[] {
  const d = new Pen("sakura.trans.port", p);
  d.line([[0, 56], [620, 56]], { sw: 2, stroke: "muted" });
  d.text(12, 42, "码头岸线", { size: 9, color: "muted", align: "left" });

  // 船舶
  d.unit(() => {
    d.poly([[24, 74], [150, 74], [128, 112], [46, 112]], { fill: "head" });
    d.box(52, 54, 62, 20, { fill: "wash", sw: 1 });
    d.text(87, 130, "船舶", { size: 9, color: "muted" });
  });

  // 岸桥
  d.unit(() => {
    d.line([[196, 196], [196, 44], [306, 44]], { sw: 2 });
    d.line([[196, 96], [250, 44]], { sw: 1 });
    d.line([[264, 44], [264, 92]], { sw: 1, stroke: "muted" });
    d.box(256, 92, 16, 14, { fill: "wash", sw: 1 });
    d.text(250, 212, "岸桥", { size: 9, color: "muted" });
  });

  // 堆场
  d.box(336, 88, 160, 100, { dash: true, sw: 1, stroke: "faint" });
  d.text(416, 76, "堆场", { size: 9, color: "muted" });
  for (let i = 0; i < 6; i += 1) {
    d.box(350 + (i % 3) * 46, 104 + Math.floor(i / 3) * 38, 38, 28, { fill: "head" });
  }

  // 集卡
  [120, 214].forEach((y, i) => {
    d.unit(() => {
      d.box(532, y, 58, 30, { fill: "head" });
      d.box(590, y + 6, 20, 24, { fill: "head" });
      d.ellipse(540, y + 28, 12, 12, { fill: "ink", stroke: "ink" });
      d.ellipse(584, y + 28, 12, 12, { fill: "ink", stroke: "ink" });
    });
    d.text(560, y + 52, i === 0 ? "集卡 1" : "集卡 2", { size: 8.5, color: "muted" });
  });

  d.arrow([[156, 94], [196, 94]], { head: "arrow", sw: 1.5 });
  d.arrow([[278, 60], [336, 60], [336, 100]], { head: "arrow", sw: 1.5 });
  d.arrow([[496, 138], [532, 138]], { head: "arrow", sw: 1.5 });

  d.text(24, 246, "装卸顺序：先卸后装；危险品箱单独堆存并设置隔离区。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
