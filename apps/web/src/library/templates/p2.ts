/** P2 补件：医疗 / 物流 / 酒店 / 农业元件，不新增整图，挂到现有模板 */
import { Pen } from "../draw";
import type { Component } from "../components";
import { ensureCoverage, glyph, type GlyphSpec } from "./kit";

const MED: GlyphSpec[] = [
  { slug: "clinic-desk", name: "门诊", kind: "building" }, { slug: "registration", name: "挂号", kind: "id" },
  { slug: "triage", name: "分诊", kind: "person" }, { slug: "consult-room", name: "诊室", kind: "door" },
  { slug: "examination", name: "检查", kind: "doc" }, { slug: "lab", name: "检验", kind: "cylinder" },
  { slug: "imaging", name: "影像", kind: "browser" }, { slug: "pharmacy", name: "药房", kind: "cabinet" },
  { slug: "inpatient", name: "住院", kind: "bed" }, { slug: "nurse-station", name: "护士站", kind: "cabinet" },
  { slug: "hospital-bed", name: "病床", kind: "bed" }, { slug: "operating-room", name: "手术室", kind: "door" },
  { slug: "ambulance", name: "急救车", kind: "box" }, { slug: "monitor", name: "监护仪", kind: "chart" },
  { slug: "infusion-pump", name: "输液泵", kind: "appliance" }, { slug: "wheelchair", name: "轮椅", kind: "chair" },
  { slug: "stretcher", name: "担架", kind: "bed" }, { slug: "sterile-supply", name: "消毒供应", kind: "filter" },
  { slug: "medical-waste", name: "医疗废物", kind: "alert" }, { slug: "pathology", name: "病理", kind: "filter" },
  { slug: "blood-bank", name: "血库", kind: "storage" }, { slug: "rehab", name: "康复", kind: "person" },
  { slug: "dental", name: "牙科", kind: "chair" }, { slug: "ophthalmology", name: "眼科", kind: "circle" },
  { slug: "pediatrics", name: "儿科", kind: "person" }, { slug: "maternity", name: "产科", kind: "bed" },
  { slug: "isolation-room", name: "隔离病房", kind: "door" }, { slug: "guide-desk", name: "导医台", kind: "cabinet" },
  { slug: "self-service", name: "自助机", kind: "browser" }, { slug: "medical-record", name: "病历", kind: "doc" },
];

const TRANS: GlyphSpec[] = [
  { slug: "warehouse", name: "仓库", kind: "building" }, { slug: "dock", name: "月台", kind: "box" },
  { slug: "rack", name: "货架", kind: "rack" }, { slug: "pallet", name: "托盘", kind: "box" },
  { slug: "forklift", name: "叉车", kind: "box" }, { slug: "pallet-jack", name: "地牛", kind: "box" },
  { slug: "conveyor", name: "输送线", kind: "pipe" }, { slug: "sorter", name: "分拣机", kind: "gear" },
  { slug: "packing-table", name: "打包台", kind: "table" }, { slug: "container", name: "集装箱", kind: "container" },
  { slug: "truck", name: "卡车", kind: "box" }, { slug: "van", name: "厢式货车", kind: "box" },
  { slug: "cold-truck", name: "冷链车", kind: "box" }, { slug: "rail", name: "铁路", kind: "pipe" },
  { slug: "port", name: "港口", kind: "building" }, { slug: "wharf", name: "码头", kind: "box" },
  { slug: "crane", name: "吊机", kind: "gear" }, { slug: "ship", name: "船舶", kind: "box" },
  { slug: "aircraft", name: "飞机", kind: "box" }, { slug: "locker", name: "快递柜", kind: "cabinet" },
  { slug: "parcel-station", name: "驿站", kind: "building" }, { slug: "waybill", name: "面单", kind: "doc" },
  { slug: "barcode", name: "条码", kind: "box" }, { slug: "weighing", name: "称重", kind: "chart" },
  { slug: "security-check", name: "安检", kind: "shield" }, { slug: "dispatch-center", name: "调度中心", kind: "browser" },
  { slug: "route", name: "路线", kind: "nodes" }, { slug: "gas-station", name: "加油站", kind: "pump" },
  { slug: "charging-pile", name: "充电桩", kind: "box" }, { slug: "parking", name: "停车位", kind: "box" },
];

const HOTEL: GlyphSpec[] = [
  { slug: "front-desk", name: "前台", kind: "cabinet" }, { slug: "lobby", name: "大堂", kind: "sofa" },
  { slug: "guest-room", name: "客房", kind: "bed" }, { slug: "single-room", name: "单人房", kind: "bed" },
  { slug: "double-room", name: "双人房", kind: "bed" }, { slug: "suite", name: "套房", kind: "sofa" },
  { slug: "restaurant", name: "餐厅", kind: "table" }, { slug: "ballroom", name: "宴会厅", kind: "table" },
  { slug: "meeting-room", name: "会议室", kind: "table" }, { slug: "hotel-kitchen", name: "厨房", kind: "kitchen" },
  { slug: "bar", name: "吧台", kind: "cabinet" }, { slug: "pool", name: "泳池", kind: "bath" },
  { slug: "gym", name: "健身房", kind: "appliance" }, { slug: "laundry", name: "洗衣房", kind: "appliance" },
  { slug: "linen-room", name: "布草间", kind: "cabinet" }, { slug: "luggage-room", name: "行李房", kind: "cabinet" },
  { slug: "hotel-elevator", name: "电梯", kind: "elevator" }, { slug: "corridor", name: "走廊", kind: "pipe" },
  { slug: "door-lock", name: "门锁", kind: "lock" }, { slug: "room-card", name: "房卡", kind: "id" },
  { slug: "minibar", name: "迷你吧", kind: "cabinet" }, { slug: "room-service", name: "客房服务", kind: "person" },
  { slug: "room-service-cart", name: "送餐车", kind: "box" }, { slug: "cleaning-cart", name: "清洁车", kind: "box" },
  { slug: "linen-cart", name: "布草车", kind: "box" }, { slug: "banquet-table", name: "宴会桌", kind: "table" },
  { slug: "stage", name: "舞台", kind: "box" }, { slug: "signage", name: "指示牌", kind: "doc" },
];

const AGRI: GlyphSpec[] = [
  { slug: "field", name: "农田", kind: "rug" }, { slug: "greenhouse", name: "温室", kind: "building" },
  { slug: "tunnel", name: "大棚", kind: "building" }, { slug: "seedling", name: "育苗", kind: "plant" },
  { slug: "irrigation", name: "灌溉", kind: "pipe" }, { slug: "drip", name: "滴灌", kind: "pipe" },
  { slug: "sprinkler", name: "喷灌", kind: "fan" }, { slug: "fertigation", name: "水肥一体", kind: "tank" },
  { slug: "tractor", name: "拖拉机", kind: "box" }, { slug: "harvester", name: "收割机", kind: "gear" },
  { slug: "seeder", name: "播种机", kind: "box" }, { slug: "drone", name: "植保无人机", kind: "wave" },
  { slug: "granary", name: "粮仓", kind: "tank" }, { slug: "cold-storage", name: "冷库", kind: "storage" },
  { slug: "sorting-line", name: "分选线", kind: "pipe" }, { slug: "packing", name: "包装", kind: "box" },
  { slug: "livestock-barn", name: "畜禽舍", kind: "building" }, { slug: "feed-silo", name: "饲料塔", kind: "tank" },
  { slug: "milking", name: "挤奶", kind: "pump" }, { slug: "fish-pond", name: "鱼塘", kind: "bath" },
  { slug: "orchard", name: "果园", kind: "plant" }, { slug: "tea-garden", name: "茶园", kind: "plant" },
  { slug: "beehive", name: "蜂箱", kind: "box" }, { slug: "compost", name: "堆肥", kind: "filter" },
  { slug: "biogas", name: "沼气池", kind: "tank" }, { slug: "weather-station", name: "气象站", kind: "wave" },
  { slug: "soil-sensor", name: "土壤监测", kind: "wave" }, { slug: "trace-tag", name: "溯源标签", kind: "id" },
];

function build(prefix: string, cat: Component["cat"], specs: GlyphSpec[]): Component[] {
  return specs.map((spec) => ({
    slug: `el-${prefix}-${spec.slug}`,
    cat,
    name: spec.name,
    build: (p) => {
      const d = new Pen(`sakura.${prefix}.el-${prefix}-${spec.slug}`, p);
      glyph(d, spec.kind, spec.name, spec.w, spec.h);
      return d.els;
    },
  }));
}

export const P2_COMPONENTS: Component[] = [
  ...build("p2med", "med", MED),
  ...build("p2trans", "trans", TRANS),
  ...build("p2hotel", "hotel", HOTEL),
  ...build("p2agri", "agri", AGRI),
];

export const P2_MAP = {
  ...ensureCoverage({}, ["clinic", "handover", "emergency"], MED.map((spec) => `el-p2med-${spec.slug}`)),
  ...ensureCoverage({}, ["warehouseops", "transportnet", "port"], TRANS.map((spec) => `el-p2trans-${spec.slug}`)),
  ...ensureCoverage({}, ["frontdesk", "housekeeping", "kitchenqc", "banquet"], HOTEL.map((spec) => `el-p2hotel-${spec.slug}`)),
  ...ensureCoverage({}, ["farmops", "cropcycle", "livestock", "trace"], AGRI.map((spec) => `el-p2agri-${spec.slug}`)),
} satisfies Record<string, readonly string[]>;
