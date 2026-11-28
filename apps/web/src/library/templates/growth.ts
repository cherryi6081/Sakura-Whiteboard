/** 产品与增长：服务蓝图 / 功能结构树 / 增长漏斗 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/**
 * 服务蓝图：阶段 × 触点 / 前台 / 后台三行，第三步前台标一个断点。
 *
 * 用「行标签 + 单元格」的表格化画法，和用户旅程图保持同一套视觉语言；
 * 断点用虚线框套在单元格上，不改变单元格本身，用户可单独删除。
 */
export function blueprint(p: Palette): Skeleton[] {
  const d = new Pen("sakura.prod.blueprint", p);
  const LX = 88;
  const CW = 138;
  const BW = 128;
  const stages = ["认知", "购买", "使用", "复购"];
  const touches = ["信息流 / 搜索", "商详 / 客服", "App 首页", "社区 / 会员"];
  const front = ["落地页浏览", "下单支付", "开箱配置", "评价晒单"];
  const back = ["内容投放", "库存锁定", "账号开通", "积分结算"];
  const rows = [
    { y: 0, h: 34, label: "阶段", fill: "wash" as const },
    { y: 42, h: 44, label: "触点", fill: "wash" as const },
    { y: 96, h: 54, label: "前台", fill: "head" as const },
    { y: 160, h: 54, label: "后台", fill: "wash" as const },
  ];

  rows.forEach((row) => d.box(0, row.y, LX, row.h, { fill: row.fill, text: row.label, size: 11, color: "muted" }));

  stages.forEach((stage, i) => {
    const x = LX + i * CW;
    d.box(x, 0, BW, 34, { fill: "wash", text: stage, size: 11.5 });
    d.box(x + 8, 50, BW - 16, 34, { round: true, text: touches[i], size: 9.5 });
    d.box(x + 8, 100, BW - 16, 44, { round: true, fill: "head", text: front[i], size: 10 });
    d.box(x + 8, 164, BW - 16, 44, { fill: "wash", text: back[i], size: 10 });
  });

  // 断点：第三步前台 + 后台同时断裂
  d.box(LX + 2 * CW + 2, 92, BW + 12, 126, {
    dash: true,
    sw: 1.5,
    stroke: "accent",
  });
  d.text(LX + 2 * CW + 8, 84, "断点：配置失败率高", { size: 9, color: "accent", align: "left" });

  d.line([[0, 232], [LX + stages.length * CW, 232]], { dash: true, sw: 1, stroke: "faint" });
  d.text(LX, 250, "后台支撑：账号 · 库存 · 结算 · 客服工单", { size: 9.5, color: "muted", align: "left" });
  d.text(LX, 274, "前台可见 ── 后台支撑以虚线分隔", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 功能结构树：根 → 三个一级域 → 六个二级模块，正交折线连接 */
export function featuretree(p: Palette): Skeleton[] {
  const d = new Pen("sakura.prod.featuretree", p);
  const root = d.box(250, 0, 140, 42, { fill: "accent", text: "产品功能", size: 12 });
  const domains = [
    { x: 26, name: "用户中心" },
    { x: 246, name: "交易" },
    { x: 466, name: "内容" },
  ];
  const leaves = [
    ["注册登录", "个人资料"],
    ["购物车", "订单支付"],
    ["内容发布", "互动消息"],
  ];

  domains.forEach((domain, i) => {
    d.line([[320, 42], [320, 74], [domain.x + 60, 74], [domain.x + 60, 100]], { sw: 1.5, stroke: "muted" });
    d.box(domain.x, 100, 120, 38, { fill: "head", text: domain.name, size: 11 });

    leaves[i].forEach((leaf, j) => {
      const x = domain.x - 12 + j * 148;
      const y = 200;
      d.line([[domain.x + 60, 138], [domain.x + 60, 166], [x + 62, 166], [x + 62, y]], {
        sw: 1.5,
        stroke: "muted",
      });
      d.box(x, y, 124, 36, { round: true, text: leaf, size: 10 });
    });
  });

  d.line([[312, 42], [312, 60], [366, 60]], { sw: 1.5, stroke: "muted" });
  d.text(12, 320, "一级域保持 3 个以内；二级模块按用户任务命名，不按部门命名。", {
    size: 9.5,
    color: "faint",
    align: "left",
  });

  return d.els;
}

/** 增长漏斗：五层收窄 + 右侧转化率 + 左侧渠道来源 */
export function funnel(p: Palette): Skeleton[] {
  const d = new Pen("sakura.prod.funnel", p);
  const layers = [
    { name: "曝光", w: 420, rate: "100%" },
    { name: "点击", w: 344, rate: "38%" },
    { name: "注册", w: 268, rate: "21%" },
    { name: "激活", w: 196, rate: "12%" },
    { name: "付费", w: 124, rate: "4.6%" },
  ];
  const CX = 300;
  const H = 44;
  const GAP = 14;
  const Y0 = 28;

  layers.forEach((layer, i) => {
    const y = Y0 + i * (H + GAP);
    const x = CX - layer.w / 2;
    const nextW = i < layers.length - 1 ? layers[i + 1].w : layer.w * 0.82;
    const nextY = y + H;
    d.unit(() => {
      d.poly(
        [
          [x, y],
          [x + layer.w, y],
          [CX + nextW / 2, nextY],
          [CX - nextW / 2, nextY],
        ],
        { fill: i === 4 ? "accent" : i % 2 ? "head" : "wash" },
      );
      d.text(CX, y + H / 2, `${layer.name}　${layer.rate}`, { size: 10.5 });
    });
    d.text(CX + layer.w / 2 + 14, y + H / 2, `转化 ${layer.rate}`, {
      size: 9,
      color: "muted",
      align: "left",
    });
  });

  d.box(16, 30, 76, 26, { round: true, fill: "head", text: "信息流", size: 9 });
  d.box(16, 74, 76, 26, { round: true, fill: "head", text: "搜索", size: 9 });
  d.box(16, 150, 76, 26, { round: true, fill: "head", text: "私域", size: 9 });
  d.text(16, 322, "渠道标签对齐到对应层级；转化率取最近 30 天滚动值。", {
    size: 9,
    color: "faint",
    align: "left",
  });

  return d.els;
}
