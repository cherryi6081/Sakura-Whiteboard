/** 产品与增长：用户旅程图 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/**
 * 用户旅程图：阶段表头 + 行为 / 触点 / 情绪曲线 / 痛点四行。
 *
 * 情绪折线与圆点是 line/ellipse（不能绑定文本），整段放在一个 unit 里：
 * 拖动折线时圆点跟随，文字不挂在线上。
 */
export function journey(p: Palette): Skeleton[] {
  const d = new Pen("sakura.prod.journey", p);
  const LX = 96;
  const CW = 130;
  const SW = 126;
  const stages = ["认知", "考虑", "购买", "使用", "推荐"];
  const behaviors = ["刷到内容\n搜索攻略", "对比价格\n咨询客服", "下单支付\n等待发货", "开箱上手\n首次配置", "晒单分享\n复购推荐"];
  const touches = ["信息流广告", "商品详情页", "支付收银台", "App 首页", "社区 / 评价"];
  const pains = ["信息分散", "比价困难", "支付卡顿", "上手成本", "分享不便"];
  const mood = [246, 214, 262, 232, 204];
  const rowY = [0, 36, 116, 186, 296];
  const rowH = [36, 80, 70, 110, 70];
  const labels = ["阶段", "关键行为", "触点", "情绪", "痛点"];

  labels.forEach((label, i) => {
    d.box(0, rowY[i], LX, rowH[i], { fill: "wash", text: label, size: 11, color: "muted" });
  });

  stages.forEach((stage, i) => {
    const x = LX + i * CW;
    d.box(x, 0, SW, 36, { fill: "wash", text: stage, size: 12 });
    d.text(x + 63, 76, behaviors[i], { size: 10.5, color: "muted" });
    d.box(x + 9, 126, 108, 44, { round: true, text: touches[i], size: 10.5 });
    d.text(x + 63, 331, pains[i], { size: 10.5, color: "muted" });
  });

  d.line([[LX, 250], [LX + stages.length * CW, 250]], { dash: true, sw: 1, stroke: "faint" });
  d.unit(() => {
    const points = stages.map((_, i) => [LX + i * CW + 63, mood[i]] as [number, number]);
    d.line(points, { stroke: "accent", sw: 2.5 });
    points.forEach(([cx, cy]) => d.ellipse(cx - 5, cy - 5, 10, 10, { fill: "accent", stroke: "accent" }));
  });

  d.text(LX + 4, 202, "高", { size: 9.5, color: "faint", align: "left" });
  d.text(LX + 4, 288, "低", { size: 9.5, color: "faint", align: "left" });

  return d.els;
}
