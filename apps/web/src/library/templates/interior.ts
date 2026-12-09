/** 建筑室内家具与洁具：8 张平面 + 88 个家具/洁具元件 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, type GlyphSpec } from "./kit";

function room(d: Pen, x: number, y: number, w: number, h: number, name: string) {
  d.box(x, y, w, h, { stroke: "ink", sw: 2 });
  d.text(x + w / 2, y + 12, name, { size: 9, color: "muted" });
}

function label(d: Pen, x: number, y: number, text: string) {
  d.text(x, y, text, { size: 8, color: "faint" });
}

function livingRoom(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.living", p);
  room(d, 20, 20, 560, 320, "客厅");
  d.box(70, 70, 190, 70, { round: true, fill: "head" });
  d.box(70, 70, 190, 30, { fill: "wash", sw: 1 });
  d.text(165, 112, "三人沙发", { size: 8 });
  d.box(120, 190, 120, 54, { fill: "head", round: true });
  d.text(180, 217, "茶几", { size: 8 });
  d.box(90, 265, 180, 26, { fill: "wash", sw: 1 });
  d.text(180, 278, "电视柜", { size: 8 });
  d.box(400, 80, 90, 90, { fill: "head" });
  d.text(445, 126, "单椅", { size: 8 });
  d.box(410, 220, 140, 80, { fill: "head", round: true });
  d.text(480, 260, "地毯", { size: 8 });
  d.ellipse(500, 60, 40, 40, { fill: "wash", sw: 1 });
  label(d, 520, 90, "绿植");
  d.line([[300, 20], [300, 60]], { sw: 1, stroke: "muted" });
  label(d, 300, 70, "窗");
  d.line([[20, 260], [60, 260]], { sw: 1, stroke: "muted" });
  label(d, 40, 280, "门");
  return d.els;
}

function bedroom(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.bedroom", p);
  room(d, 20, 20, 520, 300, "卧室");
  d.box(90, 60, 220, 150, { fill: "head", round: true });
  d.box(100, 68, 90, 34, { round: true, fill: "wash", sw: 1 });
  d.box(200, 68, 90, 34, { round: true, fill: "wash", sw: 1 });
  d.box(90, 60, 220, 16, { fill: "wash", stroke: "muted", sw: 1 });
  d.text(200, 230, "双人床 1.8m", { size: 8 });
  d.box(320, 60, 44, 44, { fill: "head", sw: 1 });
  d.box(320, 114, 44, 44, { fill: "head", sw: 1 });
  label(d, 342, 170, "床头柜");
  d.box(420, 80, 180, 60, { fill: "head" });
  d.text(510, 110, "衣柜", { size: 8 });
  d.box(80, 250, 110, 40, { fill: "head" });
  d.text(135, 270, "床尾凳", { size: 8 });
  d.ellipse(460, 240, 40, 40, { fill: "wash", sw: 1 });
  label(d, 480, 270, "绿植");
  d.line([[20, 190], [60, 190]], { sw: 1, stroke: "muted" });
  label(d, 40, 210, "门");
  return d.els;
}

function kitchen(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.kitchen", p);
  room(d, 20, 20, 520, 300, "厨房");
  d.box(40, 40, 460, 60, { fill: "head" });
  d.box(70, 48, 70, 44, { fill: "wash", sw: 1 });
  d.text(105, 70, "灶台", { size: 8 });
  d.box(170, 48, 70, 44, { fill: "wash", sw: 1 });
  d.text(205, 70, "水槽", { size: 8 });
  d.box(290, 48, 70, 44, { fill: "wash", sw: 1 });
  d.text(325, 70, "备餐", { size: 8 });
  d.box(400, 48, 60, 44, { fill: "wash", sw: 1 });
  d.text(430, 70, "冰箱", { size: 8 });
  d.box(40, 140, 170, 100, { fill: "head", round: true });
  d.text(125, 190, "中岛 / 早餐台", { size: 8 });
  d.box(250, 40, 60, 200, { fill: "head" });
  d.text(280, 140, "高柜", { size: 8 });
  d.box(340, 170, 160, 100, { fill: "head" });
  d.text(420, 220, "餐桌", { size: 8 });
  d.line([[20, 250], [60, 250]], { sw: 1, stroke: "muted" });
  label(d, 40, 270, "门");
  return d.els;
}

function bathroom(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.bath", p);
  room(d, 20, 20, 500, 300, "卫生间");
  d.box(40, 40, 80, 120, { fill: "head", round: true });
  d.ellipse(55, 55, 50, 90, { fill: "wash", sw: 1 });
  label(d, 80, 180, "淋浴");
  d.box(150, 40, 70, 100, { fill: "head", round: true });
  d.ellipse(160, 55, 50, 70, { fill: "wash", sw: 1 });
  label(d, 185, 160, "马桶");
  d.box(250, 40, 110, 60, { fill: "head", round: true });
  d.ellipse(265, 50, 80, 40, { fill: "wash", sw: 1 });
  label(d, 305, 120, "台盆");
  d.box(390, 40, 100, 180, { fill: "head", round: true });
  d.ellipse(405, 55, 70, 150, { fill: "wash", sw: 1 });
  label(d, 440, 240, "浴缸");
  d.box(40, 200, 110, 80, { fill: "head" });
  d.text(95, 240, "洗衣机", { size: 8 });
  d.ellipse(220, 220, 50, 50, { fill: "wash", sw: 1 });
  label(d, 245, 285, "绿植");
  d.line([[20, 150], [60, 150]], { sw: 1, stroke: "muted" });
  label(d, 40, 170, "门");
  return d.els;
}

function office(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.office", p);
  room(d, 20, 20, 600, 320, "开放办公");
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      const x = 60 + i * 170;
      const y = 60 + j * 120;
      d.box(x, y, 120, 60, { fill: "head", round: true });
      d.text(x + 60, y + 30, "工位", { size: 8 });
      d.ellipse(x + 45, y + 68, 30, 8, { fill: "wash", sw: 1 });
    }
  }
  d.box(480, 40, 110, 120, { fill: "head" });
  d.text(535, 100, "会议桌", { size: 8 });
  d.box(40, 280, 540, 20, { fill: "wash", sw: 1 });
  d.text(310, 292, "打印机 / 储物区", { size: 8 });
  d.ellipse(520, 250, 40, 40, { fill: "wash", sw: 1 });
  label(d, 540, 310, "绿植");
  return d.els;
}

function restaurant(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.restaurant", p);
  room(d, 20, 20, 600, 320, "餐厅");
  const tables = [[90, 80], [250, 80], [410, 80], [90, 210], [250, 210], [410, 210]];
  tables.forEach(([x, y], i) => {
    d.box(x, y, 90, 50, { fill: "head", round: true });
    d.text(x + 45, y + 25, `T${i + 1}`, { size: 8 });
    d.ellipse(x + 16, y + 56, 18, 14, { fill: "wash", sw: 1 });
    d.ellipse(x + 56, y + 56, 18, 14, { fill: "wash", sw: 1 });
  });
  d.box(530, 100, 80, 150, { fill: "head" });
  d.text(570, 175, "吧台", { size: 8 });
  d.box(30, 30, 120, 34, { fill: "wash", sw: 1 });
  d.text(90, 47, "入口接待", { size: 8 });
  return d.els;
}

function hotelRoom(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.hotelroom", p);
  room(d, 20, 20, 560, 320, "酒店客房");
  d.box(60, 60, 200, 160, { fill: "head", round: true });
  d.box(70, 70, 80, 34, { round: true, fill: "wash", sw: 1 });
  d.box(160, 70, 80, 34, { round: true, fill: "wash", sw: 1 });
  d.text(160, 240, "大床", { size: 8 });
  d.box(280, 60, 40, 40, { fill: "head", sw: 1 });
  d.box(280, 110, 40, 40, { fill: "head", sw: 1 });
  label(d, 300, 170, "床头柜");
  d.box(360, 60, 70, 70, { fill: "head" });
  d.text(395, 100, "行李", { size: 8 });
  d.box(460, 60, 90, 120, { fill: "head" });
  d.text(505, 120, "衣柜", { size: 8 });
  d.box(360, 180, 190, 120, { fill: "head", round: true });
  d.text(455, 240, "休闲区", { size: 8 });
  d.box(60, 260, 120, 50, { fill: "wash", sw: 1 });
  d.text(120, 285, "卫浴入口", { size: 8 });
  return d.els;
}

function retail(p: Palette): Skeleton[] {
  const d = new Pen("sakura.build.retail", p);
  room(d, 20, 20, 600, 320, "零售店铺");
  for (let i = 0; i < 3; i += 1) {
    d.box(60 + i * 130, 70, 90, 160, { fill: "head" });
    for (let y = 80; y < 210; y += 30) d.line([[70, y], [140, y]], { sw: 1, stroke: "muted" });
    d.text(105 + i * 130, 245, `货架 ${i + 1}`, { size: 8 });
  }
  d.box(470, 60, 120, 60, { fill: "accent", stroke: "accent", text: "收银台", size: 8 });
  d.box(470, 150, 120, 80, { fill: "wash", sw: 1 });
  d.text(530, 190, "试衣间", { size: 8 });
  d.box(40, 30, 100, 26, { fill: "wash", sw: 1 });
  d.text(90, 43, "入口", { size: 8 });
  d.ellipse(300, 280, 40, 40, { fill: "wash", sw: 1 });
  label(d, 320, 330, "绿植");
  return d.els;
}

export const INTERIOR_TEMPLATES: Template[] = [
  { slug: "living-room", cat: "build", prio: "P0", name: "客厅家具布置", build: livingRoom },
  { slug: "bedroom", cat: "build", prio: "P0", name: "卧室家具布置", build: bedroom },
  { slug: "kitchen", cat: "build", prio: "P0", name: "厨房橱柜布置", build: kitchen },
  { slug: "bathroom", cat: "build", prio: "P0", name: "卫生间洁具布置", build: bathroom },
  { slug: "office-space", cat: "build", prio: "P0", name: "开放办公布置", build: office },
  { slug: "restaurant-space", cat: "build", prio: "P0", name: "餐饮空间布置", build: restaurant },
  { slug: "hotel-room", cat: "build", prio: "P0", name: "酒店客房布置", build: hotelRoom },
  { slug: "retail-space", cat: "build", prio: "P0", name: "零售店铺布置", build: retail },
];

/* ---------------- 元件 ---------------- */

const SPECS: GlyphSpec[] = [
  { slug: "armchair", name: "单人沙发", kind: "sofa", w: 76 },
  { slug: "loveseat", name: "双人沙发", kind: "sofa", w: 100 },
  { slug: "sofa3", name: "三人沙发", kind: "sofa", w: 124 },
  { slug: "sofa-l", name: "L 型沙发", kind: "sofa", w: 130, h: 78 },
  { slug: "sofa-bench", name: "沙发凳", kind: "sofa", w: 86, h: 44 },
  { slug: "chaise", name: "贵妃榻", kind: "sofa", w: 128, h: 50 },
  { slug: "sofa-corner", name: "转角沙发", kind: "sofa", w: 128, h: 86 },
  { slug: "sofa-outdoor", name: "户外沙发", kind: "sofa", w: 110 },
  { slug: "bed-single", name: "单人床", kind: "bed", w: 90, h: 120 },
  { slug: "bed-double", name: "双人床", kind: "bed", w: 120, h: 130 },
  { slug: "bed-king", name: "大床", kind: "bed", w: 136, h: 140 },
  { slug: "bed-kids", name: "儿童床", kind: "bed", w: 90, h: 120 },
  { slug: "bunk-bed", name: "上下铺", kind: "bed", w: 104, h: 138 },
  { slug: "nightstand", name: "床头柜", kind: "cabinet", w: 52, h: 52 },
  { slug: "bed-bench", name: "床尾凳", kind: "sofa", w: 100, h: 40 },
  { slug: "crib", name: "婴儿床", kind: "bed", w: 80, h: 110 },
  { slug: "dining-table", name: "餐桌", kind: "table", w: 120, h: 70 },
  { slug: "round-table", name: "圆餐桌", kind: "table", w: 100, h: 80 },
  { slug: "desk", name: "书桌", kind: "table", w: 120, h: 60 },
  { slug: "office-desk", name: "办公桌", kind: "table", w: 130, h: 64 },
  { slug: "meeting-table", name: "会议桌", kind: "table", w: 160, h: 76 },
  { slug: "dining-chair", name: "餐椅", kind: "chair", w: 46, h: 50 },
  { slug: "office-chair", name: "办公椅", kind: "chair", w: 50, h: 54 },
  { slug: "bar-chair", name: "吧椅", kind: "chair", w: 42, h: 58 },
  { slug: "wardrobe", name: "衣柜", kind: "cabinet", w: 130, h: 60 },
  { slug: "bookshelf", name: "书柜", kind: "cabinet", w: 110, h: 44 },
  { slug: "tv-stand", name: "电视柜", kind: "cabinet", w: 140, h: 42 },
  { slug: "sideboard", name: "餐边柜", kind: "cabinet", w: 120, h: 46 },
  { slug: "shoe-cabinet", name: "鞋柜", kind: "cabinet", w: 90, h: 38 },
  { slug: "kitchen-cabinet", name: "橱柜", kind: "cabinet", w: 150, h: 60 },
  { slug: "storage-cabinet", name: "储物柜", kind: "cabinet", w: 90, h: 80 },
  { slug: "display-cabinet", name: "展示柜", kind: "cabinet", w: 100, h: 46 },
  { slug: "cooktop", name: "灶台", kind: "kitchen", w: 90 },
  { slug: "kitchen-sink", name: "水槽", kind: "kitchen", w: 90 },
  { slug: "fridge", name: "冰箱", kind: "appliance", w: 60, h: 100 },
  { slug: "oven", name: "烤箱", kind: "appliance", w: 60, h: 60 },
  { slug: "dishwasher", name: "洗碗机", kind: "appliance", w: 60, h: 60 },
  { slug: "range-hood", name: "油烟机", kind: "appliance", w: 90, h: 44 },
  { slug: "island", name: "厨房岛台", kind: "table", w: 140, h: 70 },
  { slug: "prep-table", name: "备餐台", kind: "table", w: 120, h: 60 },
  { slug: "toilet", name: "马桶", kind: "bath", w: 60, h: 76 },
  { slug: "squat-toilet", name: "蹲便器", kind: "bath", w: 64, h: 52 },
  { slug: "basin", name: "洗手盆", kind: "bath", w: 64, h: 48 },
  { slug: "vanity", name: "台盆柜", kind: "cabinet", w: 100, h: 52 },
  { slug: "shower", name: "淋浴间", kind: "bath", w: 90, h: 90 },
  { slug: "bathtub", name: "浴缸", kind: "bath", w: 120, h: 70 },
  { slug: "urinal", name: "小便器", kind: "bath", w: 44, h: 64 },
  { slug: "mop-sink", name: "拖把池", kind: "bath", w: 54, h: 54 },
  { slug: "stair-straight", name: "直跑楼梯", kind: "stair", w: 100, h: 120 },
  { slug: "stair-double", name: "双跑楼梯", kind: "stair", w: 110, h: 130 },
  { slug: "stair-spiral", name: "旋转楼梯", kind: "stair", w: 110, h: 110 },
  { slug: "elevator", name: "电梯", kind: "elevator", w: 84, h: 100 },
  { slug: "escalator", name: "自动扶梯", kind: "stair", w: 140, h: 60 },
  { slug: "ramp", name: "坡道", kind: "stair", w: 140, h: 64 },
  { slug: "steps", name: "台阶", kind: "stair", w: 120, h: 54 },
  { slug: "railing", name: "栏杆", kind: "window", w: 140, h: 40 },
  { slug: "door-single", name: "单开门", kind: "door", w: 90, h: 90 },
  { slug: "door-double", name: "双开门", kind: "door", w: 130, h: 90 },
  { slug: "door-sliding", name: "推拉门", kind: "door", w: 130, h: 70 },
  { slug: "door-revolving", name: "旋转门", kind: "door", w: 110, h: 110 },
  { slug: "window-casement", name: "平开窗", kind: "window", w: 120, h: 34 },
  { slug: "window-sliding", name: "推拉窗", kind: "window", w: 130, h: 34 },
  { slug: "window-floor", name: "落地窗", kind: "window", w: 150, h: 44 },
  { slug: "window-louver", name: "百叶窗", kind: "window", w: 120, h: 40 },
  { slug: "tv", name: "电视", kind: "appliance", w: 110, h: 66 },
  { slug: "washer", name: "洗衣机", kind: "appliance", w: 64, h: 66 },
  { slug: "dryer", name: "烘干机", kind: "appliance", w: 64, h: 66 },
  { slug: "ac", name: "空调", kind: "appliance", w: 96, h: 40 },
  { slug: "water-heater", name: "热水器", kind: "appliance", w: 54, h: 84 },
  { slug: "microwave", name: "微波炉", kind: "appliance", w: 60, h: 42 },
  { slug: "water-cooler", name: "饮水机", kind: "appliance", w: 44, h: 84 },
  { slug: "robot-vacuum", name: "扫地机器人", kind: "appliance", w: 48, h: 48 },
  { slug: "plant-large", name: "大型绿植", kind: "plant", w: 80, h: 100 },
  { slug: "plant-medium", name: "中型绿植", kind: "plant", w: 66, h: 84 },
  { slug: "plant-small", name: "小型盆栽", kind: "plant", w: 50, h: 60 },
  { slug: "plant-wall", name: "绿植墙", kind: "plant", w: 140, h: 80 },
  { slug: "planter", name: "花器", kind: "plant", w: 46, h: 56 },
  { slug: "tree-pit", name: "树池", kind: "plant", w: 94, h: 94 },
  { slug: "bonsai", name: "盆景", kind: "plant", w: 66, h: 60 },
  { slug: "plant-fake", name: "仿真绿植", kind: "plant", w: 70, h: 86 },
  { slug: "rug-square", name: "方形地毯", kind: "rug", w: 140, h: 90 },
  { slug: "rug-round", name: "圆形地毯", kind: "rug", w: 120, h: 100 },
  { slug: "rug-runner", name: "长条地毯", kind: "rug", w: 170, h: 44 },
  { slug: "rug-patch", name: "拼接地毯", kind: "rug", w: 130, h: 90 },
  { slug: "curtain", name: "窗帘", kind: "window", w: 140, h: 30 },
  { slug: "cushion", name: "抱枕", kind: "rug", w: 44, h: 44 },
  { slug: "art-frame", name: "挂画", kind: "doc", w: 70, h: 54 },
  { slug: "screen", name: "屏风", kind: "cabinet", w: 130, h: 44 },
];

export const INTERIOR_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-build-${spec.slug}`,
  cat: "build",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.build.el-build-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-build-${slug}`;

export const INTERIOR_MAP = ensureCoverage({
  "living-room": [s("sofa3"), s("armchair"), s("sideboard"), s("rug-square"), s("plant-large"), s("tv")],
  bedroom: [s("bed-double"), s("nightstand"), s("wardrobe"), s("bed-bench"), s("plant-medium"), s("curtain")],
  kitchen: [s("kitchen-cabinet"), s("cooktop"), s("kitchen-sink"), s("fridge"), s("island"), s("range-hood")],
  bathroom: [s("toilet"), s("basin"), s("shower"), s("bathtub"), s("washer"), s("plant-small")],
  "office-space": [s("office-desk"), s("office-chair"), s("meeting-table"), s("storage-cabinet"), s("plant-large")],
  "restaurant-space": [s("dining-table"), s("dining-chair"), s("bar-chair"), s("plant-medium"), s("screen")],
  "hotel-room": [s("bed-king"), s("nightstand"), s("wardrobe"), s("sofa-bench"), s("tv"), s("cushion")],
  "retail-space": [s("display-cabinet"), s("sideboard"), s("plant-large"), s("screen"), s("rug-runner")],
}, INTERIOR_TEMPLATES.map((template) => template.slug), INTERIOR_COMPONENTS.map((component) => component.slug));
