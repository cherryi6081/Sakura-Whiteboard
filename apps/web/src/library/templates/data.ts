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
