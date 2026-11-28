/** 数据与 AI：数据管道 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 数据管道：数据源 → 采集 → 清洗 → 转换 → 数仓 → BI，下方标注批/流两条链路 */
export function pipeline(p: Palette): Skeleton[] {
  const d = new Pen("sakura.data.pipeline", p);
  const NW = 96;
  const GAP = 36;
  const STEP = NW + GAP;
  const X0 = 14;
  const Y = 24;
  const H = 72;

  const nodes = [
    { text: "数据源\n业务库·日志", fill: "head" as const },
    { text: "采集\nCDC / 埋点", fill: "head" as const },
    { text: "清洗\n去重·补全", fill: "head" as const },
    { text: "转换\n维度建模", fill: "head" as const },
    { text: "数仓\nODS / DWD", fill: "wash" as const },
    { text: "BI\n报表·看板", fill: "accent" as const },
  ];

  const boxes = nodes.map((node, i) =>
    d.box(X0 + i * STEP, Y, NW, H, { round: true, fill: node.fill, text: node.text, size: 10.5 }),
  );

  for (let i = 0; i < nodes.length - 1; i += 1) {
    d.arrow(
      [[X0 + i * STEP + NW, Y + H / 2], [X0 + (i + 1) * STEP, Y + H / 2]],
      { start: boxes[i], end: boxes[i + 1], head: "arrow" },
    );
  }

  d.box(146, 136, 300, 42, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "批处理 · 每日 02:00",
    size: 10,
    color: "muted",
  });
  d.box(146, 194, 300, 42, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "实时流 · 秒级",
    size: 10,
    color: "muted",
  });
  d.arrow([[194, 136], [194, Y + H]], { dash: true, sw: 1 });
  d.arrow([[326, 194], [326, Y + H]], { dash: true, sw: 1 });
  d.box(500, 136, 246, 100, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "质量校验 · 血缘 · 调度",
    size: 10.5,
    color: "muted",
  });

  return d.els;
}

/** 数仓分层：ODS → DWD → DWS → ADS 四层，右侧挂主题域 */
export function dwh(p: Palette): Skeleton[] {
  const d = new Pen("sakura.data.dwh", p);
  const layers = [
    { name: "ADS", sub: "应用数据 · 报表", fill: "accent" as const },
    { name: "DWS", sub: "汇总宽表 · 主题", fill: "wash" as const },
    { name: "DWD", sub: "明细事实 · 维度", fill: "head" as const },
    { name: "ODS", sub: "贴源 · 增量同步", fill: "head" as const },
  ];
  const domains = ["交易域", "用户域", "商品域", "营销域"];

  const bars = layers.map((layer, i) => {
    const y = 24 + i * 68;
    const id = d.box(120, y, 250, 48, {
      fill: layer.fill,
      text: `${layer.name}　${layer.sub}`,
      size: 10.5,
      align: "left",
    });
    d.text(96, y + 24, `L${4 - i}`, { size: 9.5, color: "faint", align: "right" });
    return id;
  });

  for (let i = 0; i < bars.length - 1; i += 1) {
    d.arrow([[245, 24 + i * 68], [245, 24 + (i + 1) * 68]], { start: bars[i], end: bars[i + 1], head: "arrow" });
  }

  domains.forEach((domain, i) => {
    const y = 24 + i * 68;
    d.box(430, y, 140, 48, { dash: true, sw: 1, stroke: "faint", text: domain, size: 10.5, color: "muted" });
    d.arrow([[370, y + 24], [430, y + 24]], { dash: true, sw: 1, head: "arrow", stroke: "muted" });
  });

  d.text(120, 312, "分层职责：贴源不改写 → 明细做清洗 → 汇总做聚合 → 应用面向场景。", {
    size: 9.5,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 机器学习生命周期：数据 → 特征 → 训练 → 评估 → 部署，底部回环到数据准备 */
export function mllifecycle(p: Palette): Skeleton[] {
  const d = new Pen("sakura.data.mllifecycle", p);
  const stages = ["数据准备", "特征工程", "模型训练", "离线评估", "上线部署"];
  const W = 104;
  const GAP = 16;
  const Y = 26;
  const H = 56;
  const X0 = 12;

  const ids = stages.map((stage, i) =>
    d.box(X0 + i * (W + GAP), Y, W, H, {
      round: true,
      fill: i === 2 ? "accent" : "head",
      text: stage,
      size: 10.5,
    }),
  );

  for (let i = 0; i < ids.length - 1; i += 1) {
    d.arrow(
      [[X0 + i * (W + GAP) + W, Y + H / 2], [X0 + (i + 1) * (W + GAP), Y + H / 2]],
      { start: ids[i], end: ids[i + 1], head: "arrow" },
    );
  }

  d.box(236, 130, 150, 62, { round: true, fill: "wash", text: "模型卡\nv1.4 · AUC 0.87", size: 10 });
  d.arrow([[311, 82], [311, 130]], { start: ids[2], end: undefined, head: "arrow", dash: true, sw: 1 });

  // 回环：部署 → 数据准备，标注「监控 / 回流」
  d.arrow(
    [
      [X0 + 4 * (W + GAP) + W / 2, Y + H],
      [X0 + 4 * (W + GAP) + W / 2, 280],
      [X0 + W / 2, 280],
      [X0 + W / 2, Y + H],
    ],
    { head: "arrow", stroke: "accent", dash: true, sw: 1.5 },
  );
  d.text(320, 292, "监控漂移 → 重训回流", { size: 9.5, color: "accent" });

  d.text(12, 322, "每个阶段都要有可回滚的产物版本；上线后以监控指标驱动下一轮。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 指标体系树：北极星指标 → 三个一级指标 → 六个过程指标 */
export function metrics(p: Palette): Skeleton[] {
  const d = new Pen("sakura.data.metrics", p);
  d.box(250, 8, 142, 62, { fill: "accent" });
  d.text(321, 28, "北极星", { size: 9, color: "muted" });
  d.text(321, 48, "GMV 1.2 亿", { size: 13 });

  const parents = [
    { x: 30, name: "用户规模" },
    { x: 250, name: "转化效率" },
    { x: 470, name: "客单价值" },
  ];
  const leaves = [
    ["DAU", "新客数"],
    ["下单率", "支付率"],
    ["客单价", "复购率"],
  ];

  parents.forEach((parent, i) => {
    d.line([[321, 70], [321, 96], [parent.x + 50, 96], [parent.x + 50, 118]], { sw: 1.5, stroke: "muted" });
    d.box(parent.x, 118, 100, 46, { fill: "head", text: parent.name, size: 10 });

    leaves[i].forEach((leaf, j) => {
      const x = parent.x - 10 + j * 112;
      const y = 220;
      d.line([[parent.x + 50, 164], [parent.x + 50, 190], [x + 55, 190], [x + 55, y]], {
        sw: 1.5,
        stroke: "muted",
      });
      d.box(x, y, 110, 56, { fill: "wash" });
      d.text(x + 10, y + 18, leaf, { size: 9, color: "muted", align: "left" });
      d.text(x + 10, y + 38, "—", { size: 12, align: "left" });
    });
  });

  d.text(30, 316, "指标定义必须含口径、维度与刷新频率；一个过程指标只服务一个一级指标。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
