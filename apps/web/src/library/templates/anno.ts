/** 工程标注与图框：4 张整图 + 44 个标注元件（全部自绘，不复制标准符号库） */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Graphic, Template } from "./index";
import { drawingFrame, ensureCoverage, glyph, type GlyphSpec } from "./kit";

/* ---------------- 整图模板 ---------------- */

function frameSheet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.anno.frame", p);
  drawingFrame(d, p, "通用工程图框 A1", "A-000", { w: 720, h: 500 });
  d.text(360, 248, "A1 图框 · 留边 10 / 装订边 25", { size: 13, color: "muted" });
  d.text(360, 272, "可替换图名、图号、比例与会签信息", { size: 9, color: "faint" });
  d.unit(() => {
    d.box(10, 10, 720 - 20, 28, { fill: "head", sw: 1 });
    d.text(360, 24, "图 纸 名 称 / DRAWING TITLE", { size: 12 });
  });
  return d.els;
}

function dimensionSheet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.anno.dims", p);
  d.box(60, 90, 420, 160, { fill: "wash", stroke: "muted", sw: 1.5 });
  d.text(270, 170, "被标注构件", { size: 12, color: "muted" });
  // 总尺寸
  d.line([[60, 70], [480, 70]], { sw: 1 });
  d.arrow([[60, 70], [66, 70]], { head: "arrow", sw: 1 });
  d.arrow([[480, 70], [474, 70]], { head: "arrow", sw: 1 });
  d.text(270, 60, "4200", { size: 10 });
  // 分段尺寸
  [60, 200, 330, 480].forEach((x) => d.line([[x, 82], [x, 92]], { sw: 1, stroke: "muted" }));
  d.text(130, 100, "1400", { size: 9, color: "muted" });
  d.text(265, 100, "1300", { size: 9, color: "muted" });
  d.text(405, 100, "1500", { size: 9, color: "muted" });
  // 引出线 + 序号
  d.line([[300, 190], [420, 250], [500, 250]], { sw: 1 });
  d.ellipse(500, 240, 20, 20, { text: "1", size: 9 });
  d.text(540, 250, "梁底标高", { size: 9, align: "left", color: "muted" });
  d.text(60, 290, "尺寸线、尺寸界线、箭头与文字保持同一线宽与字号。", { size: 9, align: "left", color: "faint" });
  return d.els;
}

function sectionSheet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.anno.section", p);
  d.box(60, 60, 300, 220, { fill: "wash", stroke: "muted", sw: 1.5 });
  d.text(210, 170, "平面", { size: 12, color: "muted" });
  // 剖切符号
  d.unit(() => {
    d.line([[100, 40], [100, 130]], { sw: 3, stroke: "accent" });
    d.line([[100, 40], [120, 58]], { sw: 3, stroke: "accent" });
    d.line([[100, 40], [80, 58]], { sw: 3, stroke: "accent" });
    d.text(100, 20, "1", { size: 10, color: "accent" });
  });
  // 索引符号
  d.unit(() => {
    d.ellipse(420, 90, 62, 62, { sw: 1.5 });
    d.line([[451, 90], [451, 152]], { sw: 1 });
    d.text(451, 110, "5", { size: 13 });
    d.text(451, 137, "A-203", { size: 7 });
  });
  d.text(420, 170, "索引详图", { size: 10, color: "muted" });
  // 详图
  d.box(380, 200, 150, 110, { fill: "head" });
  d.text(455, 255, "详图 5", { size: 11 });
  d.line([[300, 140], [380, 240]], { sw: 1, dash: true, stroke: "muted" });
  return d.els;
}

function scheduleSheet(p: Palette): Skeleton[] {
  const d = new Pen("sakura.anno.schedule", p);
  d.box(20, 20, 560, 300, { fill: "head", sw: 1.5 });
  const cols = [20, 150, 260, 370, 480, 580];
  d.line([[20, 54], [580, 54]], { sw: 1.5 });
  ["序号", "名称", "规格", "单位", "数量"].forEach((t, i) =>
    d.text((cols[i] + cols[i + 1]) / 2, 37, t, { size: 10 }),
  );
  for (let i = 0; i < 5; i += 1) {
    const y = 54 + i * 48;
    d.line([[20, y + 48], [580, y + 48]], { sw: 1, stroke: "faint" });
    cols.slice(1).forEach((x) => d.line([[x, y], [x, y + 48]], { sw: 1, stroke: "faint" }));
    d.text((cols[0] + cols[1]) / 2, y + 24, String(i + 1), { size: 10 });
  }
  d.text(300, 345, "材料表 / 门窗表（可直接改字，行高统一 48）", { size: 9, color: "muted" });
  d.text(300, 365, "图例：▭ 通用构件　◇ 设备　○ 点位", { size: 9, color: "faint" });
  return d.els;
}

export const ANNO_TEMPLATES: Template[] = [
  { slug: "frame-a1", cat: "anno", prio: "P0", name: "A1 通用图框与标题栏", build: frameSheet },
  { slug: "dims", cat: "anno", prio: "P0", name: "尺寸与引出标注", build: dimensionSheet },
  { slug: "sections", cat: "anno", prio: "P0", name: "剖切与索引详图", build: sectionSheet },
  { slug: "schedule", cat: "anno", prio: "P0", name: "图例与材料表", build: scheduleSheet },
];

/* ---------------- 元件 ---------------- */

type AnnoSpec = GlyphSpec & { custom?: (d: Pen, p: Palette) => void };

function dimLine(d: Pen, text: string) {
  d.line([[0, 20], [110, 20]], { sw: 1 });
  d.arrow([[0, 20], [6, 20]], { head: "arrow", sw: 1 });
  d.arrow([[110, 20], [104, 20]], { head: "arrow", sw: 1 });
  d.line([[0, 10], [0, 30]], { sw: 1, stroke: "muted" });
  d.line([[110, 10], [110, 30]], { sw: 1, stroke: "muted" });
  d.text(55, 8, text, { size: 9 });
}

const SPECS: AnnoSpec[] = [
  { slug: "dim-linear", name: "线性尺寸", kind: "box", custom: (d) => dimLine(d, "2400") },
  { slug: "dim-chain", name: "连续尺寸", kind: "box", custom: (d) => { [0, 45, 90, 135].forEach((x) => d.line([[x, 12], [x, 28]], { sw: 1, stroke: "muted" })); d.line([[0, 20], [135, 20]], { sw: 1 }); d.text(22, 8, "600", { size: 8 }); d.text(67, 8, "600", { size: 8 }); d.text(112, 8, "600", { size: 8 }); } },
  { slug: "dim-baseline", name: "基线尺寸", kind: "box", custom: (d) => { d.line([[0, 10], [0, 50]], { sw: 1 }); d.arrow([[0, 18], [90, 18]], { head: "arrow", sw: 1 }); d.arrow([[0, 34], [70, 34]], { head: "arrow", sw: 1 }); d.text(50, 10, "1200", { size: 8 }); d.text(40, 26, "800", { size: 8 }); } },
  { slug: "dim-radius", name: "半径标注", kind: "box", custom: (d) => { d.line([[10, 50], [40, 30]], { sw: 1 }); d.arrow([[40, 30], [34, 35]], { head: "arrow", sw: 1 }); d.text(58, 30, "R120", { size: 10, align: "left" }); } },
  { slug: "dim-diameter", name: "直径标注", kind: "box", custom: (d) => { d.line([[5, 32], [95, 32]], { sw: 1 }); d.arrow([[5, 32], [12, 32]], { head: "arrow", sw: 1 }); d.arrow([[95, 32], [88, 32]], { head: "arrow", sw: 1 }); d.text(50, 20, "Φ80", { size: 9 }); } },
  { slug: "dim-angle", name: "角度标注", kind: "box", custom: (d) => { d.line([[10, 55], [95, 55]], { sw: 1 }); d.line([[10, 55], [80, 12]], { sw: 1 }); d.text(52, 40, "45°", { size: 9, color: "accent" }); } },
  { slug: "dim-arc", name: "弧长标注", kind: "box", custom: (d) => { d.line([[10, 50], [40, 18], [80, 18], [100, 45]], { sw: 1, stroke: "muted" }); d.text(60, 6, "⌒ 320", { size: 9 }); } },
  { slug: "dim-coordinate", name: "坐标标注", kind: "box", custom: (d) => { d.arrow([[10, 50], [90, 10]], { head: "arrow", sw: 1 }); d.text(28, 42, "X=12.50", { size: 8, align: "left" }); d.text(28, 56, "Y=8.20", { size: 8, align: "left" }); } },
  { slug: "leader", name: "引出线", kind: "box", custom: (d) => { d.line([[10, 50], [55, 20], [110, 20]], { sw: 1 }); d.text(112, 20, "说明文字", { size: 9, align: "left", color: "muted" }); } },
  { slug: "leader-multi", name: "多段引出线", kind: "box", custom: (d) => { d.line([[10, 52], [45, 32], [45, 16], [110, 16]], { sw: 1 }); d.line([[45, 32], [95, 44]], { sw: 1 }); d.text(112, 16, "A", { size: 9, align: "left" }); d.text(97, 44, "B", { size: 9, align: "left" }); } },
  { slug: "balloon", name: "零件序号", kind: "box", custom: (d) => { d.ellipse(30, 10, 36, 36, { text: "1", size: 11 }); d.line([[66, 28], [110, 28]], { sw: 1 }); } },
  { slug: "weld", name: "焊接符号", kind: "box", custom: (d) => { d.line([[10, 40], [120, 40]], { sw: 1 }); d.line([[40, 40], [58, 22]], { sw: 1 }); d.poly([[58, 22], [70, 22], [64, 30]], { fill: "head" }); d.text(80, 22, "a6", { size: 8 }); } },
  { slug: "roughness", name: "表面粗糙度", kind: "box", custom: (d) => { d.line([[20, 50], [50, 10], [80, 50]], { sw: 1 }); d.line([[50, 10], [50, 50]], { sw: 1 }); d.text(92, 30, "Ra 3.2", { size: 9, align: "left" }); } },
  { slug: "tolerance", name: "形位公差", kind: "box", custom: (d) => { d.box(4, 14, 104, 30, { sw: 1 }); d.line([[24, 14], [24, 44]], { sw: 1 }); d.line([[66, 14], [66, 44]], { sw: 1 }); d.text(14, 29, "⊥", { size: 11 }); d.text(45, 29, "0.05", { size: 8 }); } },
  { slug: "datum", name: "基准符号", kind: "box", custom: (d) => { d.box(34, 26, 32, 32, { text: "A", size: 11 }); d.line([[50, 16], [50, 26]], { sw: 1 }); d.line([[38, 10], [62, 10]], { sw: 2 }); } },
  { slug: "section-mark", name: "剖切符号", kind: "box", custom: (d) => { d.line([[40, 4], [40, 58]], { sw: 3, stroke: "accent" }); d.line([[40, 4], [58, 20]], { sw: 3, stroke: "accent" }); d.line([[40, 4], [22, 20]], { sw: 3, stroke: "accent" }); d.text(70, 20, "1-1", { size: 9, color: "accent" }); } },
  { slug: "section-local", name: "局部剖切", kind: "box", custom: (d) => { d.box(6, 8, 96, 48, { fill: "wash", sw: 1 }); d.poly([[20, 56], [30, 20], [80, 20], [88, 56]], { dash: true, sw: 1, stroke: "accent" }); } },
  { slug: "detail-index", name: "索引详图", kind: "box", custom: (d) => { d.ellipse(24, 8, 56, 56, { sw: 1.5 }); d.line([[52, 37], [52, 64]], { sw: 1 }); d.text(52, 22, "5", { size: 12 }); d.text(52, 50, "A-203", { size: 7 }); } },
  { slug: "detail-callout", name: "详图索引", kind: "box", custom: (d) => { d.box(24, 8, 56, 56, { sw: 1.5 }); d.line([[24, 36], [80, 36]], { sw: 1 }); d.text(52, 22, "5", { size: 11 }); d.text(52, 50, "1:20", { size: 8 }); } },
  { slug: "elevation", name: "标高", kind: "box", custom: (d) => { d.poly([[20, 20], [90, 20], [55, 48]], { fill: "head" }); d.line([[20, 20], [90, 20]], { sw: 1 }); d.text(55, 34, "±0.000", { size: 9 }); } },
  { slug: "elevation-site", name: "室外地坪标高", kind: "box", custom: (d) => { d.poly([[12, 20], [98, 20], [55, 48]], { fill: "head" }); d.line([[0, 56], [110, 56]], { sw: 2, stroke: "muted" }); d.text(55, 33, "-0.450", { size: 8 }); } },
  { slug: "grid-bubble", name: "轴网编号", kind: "box", custom: (d) => { d.ellipse(36, 4, 38, 38, { text: "A", size: 12 }); d.line([[55, 42], [55, 62]], { dash: true, sw: 1, stroke: "muted" }); } },
  { slug: "grid-extra", name: "附加轴线", kind: "box", custom: (d) => { d.ellipse(30, 4, 38, 38, { text: "1/A", size: 9 }); d.line([[49, 42], [49, 62]], { dash: true, sw: 1, stroke: "muted" }); } },
  { slug: "north", name: "指北针", kind: "box", custom: (d) => { d.ellipse(16, 2, 56, 56, { sw: 1.5 }); d.poly([[44, 8], [56, 44], [44, 36], [32, 44]], { fill: "head" }); d.text(44, 50, "N", { size: 8 }); } },
  { slug: "scale-bar", name: "比例尺", kind: "box", custom: (d) => { for (let i = 0; i < 4; i += 1) d.box(i * 22, 22, 22, 8, { fill: i % 2 ? "ink" : "head", stroke: "ink", sw: 1 }); d.text(44, 10, "0    1    2 m", { size: 8 }); } },
  { slug: "legend", name: "图例", kind: "box", custom: (d) => { d.box(6, 8, 12, 12, { sw: 1 }); d.text(24, 14, "构件", { size: 8, align: "left" }); d.ellipse(6, 28, 12, 12, { sw: 1 }); d.text(24, 34, "设备", { size: 8, align: "left" }); d.line([[6, 52], [18, 52]], { sw: 1 }); d.text(24, 52, "管线", { size: 8, align: "left" }); } },
  { slug: "material-table", name: "材料表", kind: "box", custom: (d) => { d.box(2, 6, 104, 52, { sw: 1 }); d.line([[2, 20], [106, 20]], { sw: 1 }); d.line([[2, 37], [106, 37]], { sw: 1 }); d.text(18, 13, "编号", { size: 7 }); d.text(58, 13, "名称", { size: 7 }); d.text(58, 29, "C30", { size: 7 }); } },
  { slug: "door-window-table", name: "门窗表", kind: "box", custom: (d) => { d.box(2, 6, 104, 52, { sw: 1 }); d.line([[2, 20], [106, 20]], { sw: 1 }); d.line([[34, 6], [34, 58]], { sw: 1 }); d.line([[70, 6], [70, 58]], { sw: 1 }); d.text(18, 13, "编号", { size: 7 }); d.text(52, 13, "洞口", { size: 7 }); } },
  { slug: "title-block", name: "标题栏", kind: "box", custom: (d) => { d.box(0, 0, 110, 64, { sw: 1.5 }); d.line([[0, 22], [110, 22]], { sw: 1 }); d.line([[0, 44], [110, 44]], { sw: 1 }); d.line([[72, 44], [72, 64]], { sw: 1 }); d.text(8, 11, "图名", { size: 8, align: "left" }); d.text(8, 33, "图号 A-101", { size: 7, align: "left" }); d.text(8, 54, "Sakura", { size: 7, align: "left" }); } },
  { slug: "signature-block", name: "会签栏", kind: "box", custom: (d) => { d.box(0, 0, 110, 46, { sw: 1 }); for (let i = 1; i < 4; i += 1) d.line([[i * 27, 0], [i * 27, 46]], { sw: 1, stroke: "muted" }); ["建", "结", "水", "电"].forEach((t, i) => d.text(i * 27 + 13, 12, t, { size: 8 })); d.line([[0, 23], [110, 23]], { sw: 1, stroke: "muted" }); } },
  { slug: "revision-cloud", name: "修订云", kind: "box", custom: (d, p) => { void p; const pts: Array<[number, number]> = [[10, 34], [18, 20], [34, 16], [48, 24], [66, 14], [84, 22], [100, 34], [86, 50], [62, 54], [40, 50], [20, 50], [10, 34]]; d.line(pts, { sw: 1.5, stroke: "accent" }); } },
  { slug: "revision-tag", name: "修订标记", kind: "box", custom: (d) => { d.box(20, 10, 70, 34, { round: true, sw: 1.5, stroke: "accent" }); d.text(55, 27, "Rev.A", { size: 9, color: "accent" }); d.line([[55, 44], [55, 58]], { sw: 1, stroke: "muted" }); } },
  { slug: "break-line", name: "折断线", kind: "box", custom: (d) => { d.line([[4, 32], [28, 32], [34, 18], [44, 46], [54, 18], [62, 32], [106, 32]], { sw: 1.5 }); } },
  { slug: "wave-line", name: "波浪线", kind: "box", custom: (d) => { const pts: Array<[number, number]> = []; for (let x = 4; x <= 106; x += 6) pts.push([x, 32 + Math.sin(x / 7) * 9]); d.line(pts, { sw: 1, stroke: "muted" }); } },
  { slug: "center-line", name: "中心线", kind: "box", custom: (d) => { d.line([[0, 32], [110, 32]], { dash: true, sw: 1, stroke: "muted" }); d.line([[48, 16], [62, 48]], { sw: 1, stroke: "faint" }); } },
  { slug: "hidden-line", name: "隐藏线", kind: "box", custom: (d) => { d.line([[0, 24], [110, 24]], { dash: true, sw: 1, stroke: "muted" }); d.line([[0, 42], [110, 42]], { dash: true, sw: 1, stroke: "muted" }); } },
  { slug: "hatch", name: "剖面线", kind: "box", custom: (d) => { d.box(8, 8, 94, 48, { fill: "wash", sw: 1 }); for (let x = 0; x < 120; x += 10) d.line([[x, 56], [x + 48, 8]], { sw: 1, stroke: "muted" }); } },
  { slug: "pattern", name: "填充图案", kind: "box", custom: (d) => { for (let y = 10; y < 58; y += 10) for (let x = 6; x < 104; x += 14) d.ellipse(x, y, 4, 4, { fill: "wash", stroke: "faint", sw: 1 }); } },
  { slug: "level-symbol", name: "标高符号", kind: "box", custom: (d) => { d.poly([[22, 18], [88, 18], [55, 44]], { fill: "head" }); d.line([[55, 6], [55, 18]], { sw: 1 }); } },
  { slug: "slope", name: "坡度标注", kind: "box", custom: (d) => { d.line([[6, 44], [104, 20]], { sw: 1 }); d.arrow([[104, 20], [96, 24]], { head: "arrow", sw: 1 }); d.text(55, 18, "i=2%", { size: 9 }); } },
  { slug: "extension-line", name: "尺寸界线", kind: "box", custom: (d) => { d.line([[20, 8], [20, 56]], { sw: 1, stroke: "muted" }); d.line([[20, 32], [102, 32]], { sw: 1 }); d.text(60, 20, "1000", { size: 8 }); } },
  { slug: "arrow-head", name: "尺寸箭头", kind: "box", custom: (d) => { d.line([[12, 32], [92, 32]], { sw: 1 }); d.poly([[92, 32], [80, 25], [80, 39]], { fill: "ink", stroke: "ink", sw: 1 }); d.poly([[12, 32], [24, 25], [24, 39]], { fill: "ink", stroke: "ink", sw: 1 }); } },
  { slug: "note", name: "文字注释", kind: "box", custom: (d) => { d.text(2, 18, "注：本图尺寸", { size: 8, align: "left" }); d.text(2, 34, "以毫米计。", { size: 8, align: "left" }); d.text(2, 50, "未注详见图集。", { size: 8, align: "left", color: "muted" }); } },
  { slug: "frame-corner", name: "图框角标", kind: "box", custom: (d) => { d.line([[0, 0], [40, 0], [40, 4], [4, 4], [4, 40], [0, 40], [0, 0]], { sw: 2 }); d.text(20, 24, "A1", { size: 9, color: "muted" }); } },
];

export const ANNO_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-anno-${spec.slug}`,
  cat: "anno",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.anno.el-anno-${spec.slug}`, p);
    if (spec.custom) spec.custom(d, p);
    else glyph(d, spec.kind, spec.label ?? spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const byName = (name: string) => `el-anno-${SPECS.find((spec) => spec.name === name)?.slug ?? ""}`;

export const ANNO_MAP = ensureCoverage({
  "frame-a1": [
    "el-anno-title-block", "el-anno-signature-block", "el-anno-frame-corner",
    "el-anno-north", "el-anno-scale-bar", "el-anno-grid-bubble",
  ],
  dims: [
    byName("线性尺寸"), byName("连续尺寸"), byName("基线尺寸"), byName("半径标注"),
    byName("直径标注"), byName("角度标注"), byName("引出线"), byName("标高"),
    byName("尺寸界线"), byName("尺寸箭头"), byName("文字注释"),
  ],
  sections: [
    byName("剖切符号"), byName("局部剖切"), byName("索引详图"), byName("详图索引"),
    byName("折断线"), byName("波浪线"), byName("剖面线"), byName("中心线"),
  ],
  schedule: [
    byName("材料表"), byName("门窗表"), byName("图例"), byName("修订云"),
    byName("修订标记"), byName("轴网编号"), byName("附加轴线"), byName("坡度标注"),
  ],
}, ANNO_TEMPLATES.map((template) => template.slug), ANNO_COMPONENTS.map((component) => component.slug));
