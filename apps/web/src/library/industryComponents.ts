/**
 * 行业扩充元件（设计稿 `expansion-industries.html` 剩余 40 条模板的配套零件）。
 *
 * 与 `components.ts` 里的首批 103 个元件同一规格：坐标以 (0,0) 为左上角，
 * 尺寸取自所属模板，插入后可直接拼回整图。复合零件用 `Pen.unit()` 成组。
 * 这里只放本轮新增的行业元件，原有元件不动。
 */
import { Pen, type Pt, type Skeleton } from "./draw";
import type { Palette } from "./spec";
import type { Component } from "./components";

/** 圆弧采样点；角度用度，y 轴向下 */
function arcPoints(cx: number, cy: number, r: number, from: number, to: number, steps = 10): Pt[] {
  const points: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return points;
}

/** 环形/闭环箭头（240° 圆弧，右上方留开口） */
function loopArrow(d: Pen, cx: number, cy: number, r: number, from = 130, to = 400) {
  d.arrow(arcPoints(cx, cy, r, from, to), { head: "arrow", stroke: "accent", sw: 2 });
}

export const INDUSTRY_COMPONENTS: Component[] = [
  /* ================= 产品与增长 ================= */
  {
    slug: "el-prod-frontback",
    cat: "prod",
    name: "前台/后台流程",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-frontback", p);
      d.unit(() => {
        d.box(0, 0, 240, 42, { round: true, fill: "wash", text: "前台流程（用户可见）", size: 10 });
        d.box(0, 50, 240, 42, { round: true, text: "后台流程（支撑）", size: 10 });
      });
      return d.els;
    },
  },
  {
    slug: "el-prod-breakpoint",
    cat: "prod",
    name: "断点标记",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-breakpoint", p);
      d.box(0, 0, 112, 36, { dash: true, sw: 1, stroke: "accent", text: "断点", size: 10, color: "accent" });
      return d.els;
    },
  },
  {
    slug: "el-prod-featurenode",
    cat: "prod",
    name: "功能节点",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-featurenode", p);
      d.box(0, 0, 112, 36, { round: true, fill: "head", text: "功能模块", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-prod-funnel",
    cat: "prod",
    name: "漏斗层",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-funnel", p);
      d.unit(() => {
        d.poly([[0, 0], [190, 0], [160, 32], [30, 32]], { fill: "wash" });
        d.text(95, 16, "访问", { size: 10 });
      });
      return d.els;
    },
  },
  {
    slug: "el-prod-conversion",
    cat: "prod",
    name: "转化标注",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-conversion", p);
      d.text(0, 10, "↓ 62%", { size: 10, color: "accent", align: "left" });
      return d.els;
    },
  },
  {
    slug: "el-prod-channel",
    cat: "prod",
    name: "渠道标签",
    build: (p) => {
      const d = new Pen("sakura.prod.el-prod-channel", p);
      d.box(0, 0, 86, 26, { round: true, fill: "head", text: "渠道", size: 9.5 });
      return d.els;
    },
  },

  /* ================= 数据与 AI ================= */
  {
    slug: "el-data-domain",
    cat: "data",
    name: "主题域框",
    build: (p) => {
      const d = new Pen("sakura.data.el-data-domain", p);
      d.box(0, 0, 170, 88, { dash: true, sw: 1, stroke: "faint", text: "主题域", size: 10, valign: "top", color: "muted" });
      return d.els;
    },
  },
  {
    slug: "el-data-model",
    cat: "data",
    name: "模型卡",
    build: (p) => {
      const d = new Pen("sakura.data.el-data-model", p);
      d.box(0, 0, 136, 58, { round: true, fill: "head", text: "模型 v1\nAUC 0.87", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-data-cycle",
    cat: "data",
    name: "环路箭头",
    build: (p) => {
      const d = new Pen("sakura.data.el-data-cycle", p);
      loopArrow(d, 55, 55, 48);
      return d.els;
    },
  },
  {
    slug: "el-data-metric",
    cat: "data",
    name: "指标卡",
    build: (p) => {
      const d = new Pen("sakura.data.el-data-metric", p);
      d.unit(() => {
        d.box(0, 0, 142, 64, { fill: "head" });
        d.text(10, 18, "GMV", { size: 10, color: "muted", align: "left" });
        d.text(10, 42, "¥ 1.2 亿", { size: 15, align: "left" });
      });
      return d.els;
    },
  },

  /* ================= 建筑与空间 ================= */
  {
    slug: "el-build-outline",
    cat: "build",
    name: "外轮廓",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-outline", p);
      d.box(0, 0, 260, 160, { sw: 3 });
      return d.els;
    },
  },
  {
    slug: "el-build-zone",
    cat: "build",
    name: "分区色块",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-zone", p);
      d.box(0, 0, 120, 78, { fill: "wash", text: "分区", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-build-flow",
    cat: "build",
    name: "流线箭头",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-flow", p);
      d.arrow([[0, 46], [46, 14], [96, 44], [148, 12]], { head: "arrow", stroke: "accent", sw: 2 });
      return d.els;
    },
  },
  {
    slug: "el-build-compass",
    cat: "build",
    name: "指北针",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-compass", p);
      d.unit(() => {
        d.ellipse(0, 0, 44, 44);
        d.poly([[22, 8], [28, 30], [22, 25], [16, 30]], { fill: "ink" });
        d.text(22, 54, "N", { size: 9.5, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-build-hoarding",
    cat: "build",
    name: "围挡",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-hoarding", p);
      d.unit(() => {
        d.line([[0, 18], [180, 18]], { sw: 2 });
        for (let x = 0; x <= 180; x += 30) d.line([[x, 4], [x, 32]], { sw: 1, stroke: "muted" });
        d.text(90, 44, "围挡", { size: 9.5, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-build-crane",
    cat: "build",
    name: "塔吊",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-crane", p);
      d.unit(() => {
        d.line([[24, 120], [24, 12]], { sw: 2 });
        d.line([[0, 12], [96, 12]], { sw: 2 });
        d.box(0, 4, 20, 16, { fill: "wash", sw: 1 });
        d.line([[70, 12], [70, 42]], { sw: 1, stroke: "muted" });
        d.box(64, 42, 12, 10, { fill: "head", sw: 1 });
      });
      return d.els;
    },
  },
  {
    slug: "el-build-yard",
    cat: "build",
    name: "材料堆场",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-yard", p);
      d.box(0, 0, 110, 68, { dash: true, sw: 1, stroke: "faint", text: "材料堆场", size: 10, color: "muted" });
      return d.els;
    },
  },
  {
    slug: "el-build-road",
    cat: "build",
    name: "临时道路",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-road", p);
      d.unit(() => {
        d.box(0, 0, 180, 30, { fill: "wash", stroke: "muted", sw: 1 });
        d.line([[8, 15], [172, 15]], { dash: true, sw: 1, stroke: "faint" });
        d.text(90, 15, "临时道路", { size: 9.5, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-build-baseplan",
    cat: "build",
    name: "平面底图",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-baseplan", p);
      d.unit(() => {
        d.box(0, 0, 240, 160, { fill: "head", stroke: "muted", sw: 1 });
        for (let x = 40; x < 240; x += 40) d.line([[x, 0], [x, 160]], { sw: 1, stroke: "faint" });
        for (let y = 40; y < 160; y += 40) d.line([[0, y], [240, y]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-build-path",
    cat: "build",
    name: "动线",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-path", p);
      d.arrow([[0, 60], [50, 20], [110, 54], [168, 16]], { head: "arrow", stroke: "accent", sw: 2 });
      return d.els;
    },
  },
  {
    slug: "el-build-node",
    cat: "build",
    name: "动线节点",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-node", p);
      d.ellipse(0, 0, 16, 16, { fill: "accent", stroke: "accent" });
      return d.els;
    },
  },
  {
    slug: "el-build-sight",
    cat: "build",
    name: "视线标记",
    build: (p) => {
      const d = new Pen("sakura.build.el-build-sight", p);
      d.unit(() => {
        d.arrow([[0, 10], [96, 10]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });
        d.text(0, 30, "视线", { size: 9, color: "faint", align: "left" });
      });
      return d.els;
    },
  },

  /* ================= 机电与制造 ================= */
  {
    slug: "el-mfg-symbol",
    cat: "mfg",
    name: "电气符号",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-symbol", p);
      d.ellipse(0, 0, 44, 44, { text: "M", size: 12 });
      return d.els;
    },
  },
  {
    slug: "el-mfg-busbar",
    cat: "mfg",
    name: "母线",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-busbar", p);
      d.box(0, 0, 220, 10, { fill: "ink", stroke: "ink", sw: 1 });
      return d.els;
    },
  },
  {
    slug: "el-mfg-cabinet",
    cat: "mfg",
    name: "设备柜",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-cabinet", p);
      d.unit(() => {
        d.box(0, 0, 70, 92, { fill: "head" });
        d.line([[8, 28], [62, 28]], { sw: 1, stroke: "muted" });
        d.line([[8, 52], [62, 52]], { sw: 1, stroke: "muted" });
        d.line([[8, 76], [62, 76]], { sw: 1, stroke: "muted" });
        d.text(35, 40, "配电柜", { size: 9 });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-rack",
    cat: "mfg",
    name: "机柜",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-rack", p);
      d.unit(() => {
        d.box(0, 0, 64, 100, { fill: "head" });
        for (let y = 20; y < 100; y += 20) {
          d.line([[6, y], [58, y]], { sw: 1, stroke: "muted" });
          d.ellipse(50, y - 12, 6, 6, { fill: "accent", stroke: "accent" });
        }
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-switch",
    cat: "mfg",
    name: "交换机",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-switch", p);
      d.unit(() => {
        d.box(0, 0, 104, 44, { fill: "wash" });
        for (let i = 0; i < 6; i += 1) d.box(10 + i * 14, 28, 8, 8, { fill: "head", sw: 1 });
        d.text(52, 14, "交换机", { size: 9.5 });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-terminal",
    cat: "mfg",
    name: "终端设备",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-terminal", p);
      d.unit(() => {
        d.box(0, 0, 90, 32, { fill: "head" });
        d.line([[36, 32], [54, 32]], { sw: 1 });
        d.line([[28, 40], [62, 40]], { sw: 2 });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-conveyor",
    cat: "mfg",
    name: "传送带",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-conveyor", p);
      d.unit(() => {
        d.box(0, 0, 220, 28, { fill: "wash", stroke: "muted", sw: 1 });
        for (let x = 14; x < 220; x += 26) d.ellipse(x, 9, 10, 10, { fill: "head", sw: 1 });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-station",
    cat: "mfg",
    name: "工位",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-station", p);
      d.box(0, 0, 92, 56, { round: true, fill: "head", text: "工位", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-mfg-equipment",
    cat: "mfg",
    name: "设备块",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-equipment", p);
      d.box(0, 0, 82, 64, { fill: "wash", text: "设备", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-mfg-materialarea",
    cat: "mfg",
    name: "物料区",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-materialarea", p);
      d.box(0, 0, 100, 68, { dash: true, sw: 1, stroke: "faint", text: "物料区", size: 10, color: "muted" });
      return d.els;
    },
  },
  {
    slug: "el-mfg-pfdsym",
    cat: "mfg",
    name: "PFD 符号",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-pfdsym", p);
      d.unit(() => {
        d.box(0, 0, 84, 46, { round: true, text: "反应器", size: 9.5 });
        d.line([[0, 23], [-12, 23]], { sw: 1, stroke: "muted" });
        d.line([[84, 23], [96, 23]], { sw: 1, stroke: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-pipeline",
    cat: "mfg",
    name: "管线",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-pipeline", p);
      d.unit(() => {
        d.arrow([[0, 0], [150, 0]], { head: "arrow", sw: 2 });
        d.line([[30, -8], [30, 8]], { sw: 1, stroke: "muted" });
        d.line([[104, -8], [104, 8]], { sw: 1, stroke: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-mfg-materiallabel",
    cat: "mfg",
    name: "物料标注",
    build: (p) => {
      const d = new Pen("sakura.mfg.el-mfg-materiallabel", p);
      d.text(0, 8, "物料：蒸汽 3.2 t/h", { size: 9, color: "muted", align: "left" });
      return d.els;
    },
  },

  /* ================= 医疗健康 ================= */
  {
    slug: "el-med-patientcard",
    cat: "med",
    name: "患者卡",
    build: (p) => {
      const d = new Pen("sakura.med.el-med-patientcard", p);
      d.unit(() => {
        d.box(0, 0, 140, 52, { round: true, fill: "head" });
        d.text(10, 16, "床号 12 · 王××", { size: 9.5, align: "left" });
        d.text(10, 36, "术后第 2 天", { size: 9, color: "muted", align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-med-handoveritem",
    cat: "med",
    name: "交接项",
    build: (p) => {
      const d = new Pen("sakura.med.el-med-handoveritem", p);
      d.unit(() => {
        d.box(0, 0, 160, 28, { sw: 1 });
        d.box(8, 9, 10, 10, { fill: "wash", sw: 1 });
        d.text(26, 14, "交接项", { size: 9.5, align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-med-signature",
    cat: "med",
    name: "签名位",
    build: (p) => {
      const d = new Pen("sakura.med.el-med-signature", p);
      d.unit(() => {
        d.text(0, 8, "签名", { size: 9, color: "muted", align: "left" });
        d.line([[0, 24], [120, 24]], { sw: 1, stroke: "muted" });
      });
      return d.els;
    },
  },

  /* ================= 流程与体验（通用时限） ================= */
  {
    slug: "el-flowx-timelimit",
    cat: "flowx",
    name: "时限标",
    build: (p) => {
      const d = new Pen("sakura.flowx.el-flowx-timelimit", p);
      d.box(0, 0, 74, 24, { round: true, fill: "accent", text: "≤30 min", size: 9.5 });
      return d.els;
    },
  },

  /* ================= 金融与商务 ================= */
  {
    slug: "el-fin-roleswimlane",
    cat: "fin",
    name: "角色泳道",
    build: (p) => {
      const d = new Pen("sakura.fin.el-fin-roleswimlane", p);
      d.box(0, 0, 86, 140, { fill: "wash", text: "审批角色", size: 9.5 });
      return d.els;
    },
  },
  {
    slug: "el-fin-form",
    cat: "fin",
    name: "表单卡",
    build: (p) => {
      const d = new Pen("sakura.fin.el-fin-form", p);
      d.unit(() => {
        d.box(0, 0, 132, 70, { fill: "head" });
        d.box(0, 0, 132, 22, { fill: "wash", text: "申请表", size: 9.5 });
        d.line([[8, 38], [124, 38]], { sw: 1, stroke: "faint" });
        d.line([[8, 54], [100, 54]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-fin-report",
    cat: "fin",
    name: "报表块",
    build: (p) => {
      const d = new Pen("sakura.fin.el-fin-report", p);
      d.unit(() => {
        d.box(0, 0, 146, 92, { fill: "head" });
        d.box(0, 0, 146, 24, { fill: "wash", text: "报表", size: 9.5 });
        for (let y = 40; y <= 76; y += 18) d.line([[10, y], [136, y]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-fin-reconcile",
    cat: "fin",
    name: "勾稽箭头",
    build: (p) => {
      const d = new Pen("sakura.fin.el-fin-reconcile", p);
      d.unit(() => {
        d.arrow([[0, 10], [120, 10]], { dash: true, sw: 1.5, head: "arrow" });
        d.text(0, 28, "勾稽", { size: 9, color: "muted", align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-fin-payer",
    cat: "fin",
    name: "支付参与方",
    build: (p) => {
      const d = new Pen("sakura.fin.el-fin-payer", p);
      d.box(0, 0, 112, 42, { round: true, fill: "head", text: "清算所", size: 10 });
      return d.els;
    },
  },

  /* ================= 组织与运营 ================= */
  {
    slug: "el-org-post",
    cat: "org",
    name: "岗位卡",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-post", p);
      d.box(0, 0, 112, 44, { round: true, fill: "head", text: "岗位", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-org-dept",
    cat: "org",
    name: "部门框",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-dept", p);
      d.box(0, 0, 132, 38, { fill: "wash", text: "部门", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-org-candidate",
    cat: "org",
    name: "候选人卡",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-candidate", p);
      d.unit(() => {
        d.box(0, 0, 142, 52, { round: true, fill: "head" });
        d.ellipse(10, 10, 28, 28, { fill: "wash", stroke: "muted", sw: 1 });
        d.text(48, 18, "候选人", { size: 9.5, align: "left" });
        d.text(48, 36, "前端 · 5 年", { size: 9, color: "muted", align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-org-loop",
    cat: "org",
    name: "闭环箭头",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-loop", p);
      loopArrow(d, 55, 55, 48);
      return d.els;
    },
  },
  {
    slug: "el-org-supplynode",
    cat: "org",
    name: "供应链节点",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-supplynode", p);
      d.unit(() => {
        d.box(0, 0, 88, 50, { round: true, fill: "head" });
        d.text(44, 18, "供应商", { size: 9.5 });
        d.text(44, 36, "华东仓", { size: 9, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-org-stock",
    cat: "org",
    name: "库存标注",
    build: (p) => {
      const d = new Pen("sakura.org.el-org-stock", p);
      d.box(0, 0, 84, 24, { round: true, fill: "wash", text: "库存 120", size: 9 });
      return d.els;
    },
  },

  /* ================= 教育与公共 ================= */
  {
    slug: "el-edu-term",
    cat: "edu",
    name: "学期条",
    build: (p) => {
      const d = new Pen("sakura.edu.el-edu-term", p);
      d.box(0, 0, 112, 30, { fill: "wash", text: "第一学期", size: 9.5 });
      return d.els;
    },
  },
  {
    slug: "el-edu-course",
    cat: "edu",
    name: "课程卡",
    build: (p) => {
      const d = new Pen("sakura.edu.el-edu-course", p);
      d.box(0, 0, 112, 48, { round: true, fill: "head", text: "课程\n32 学时", size: 9.5 });
      return d.els;
    },
  },
  {
    slug: "el-edu-output",
    cat: "edu",
    name: "产出物卡",
    build: (p) => {
      const d = new Pen("sakura.edu.el-edu-output", p);
      d.box(0, 0, 122, 46, { dash: true, sw: 1, stroke: "muted", text: "产出物", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-edu-window",
    cat: "edu",
    name: "窗口卡",
    build: (p) => {
      const d = new Pen("sakura.edu.el-edu-window", p);
      d.unit(() => {
        d.box(0, 0, 96, 52, { fill: "head" });
        d.box(0, 0, 96, 20, { fill: "wash", text: "窗口", size: 9.5 });
        d.text(48, 36, "综合窗口", { size: 9 });
      });
      return d.els;
    },
  },

  /* ================= 法律与合规 ================= */
  {
    slug: "el-law-clause",
    cat: "law",
    name: "条款卡",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-clause", p);
      d.unit(() => {
        d.box(0, 0, 132, 62, { fill: "head" });
        d.box(0, 0, 132, 20, { fill: "wash", text: "条款", size: 9.5 });
        d.line([[10, 34], [122, 34]], { sw: 1, stroke: "faint" });
        d.line([[10, 48], [96, 48]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-law-matrix",
    cat: "law",
    name: "矩阵网格",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-matrix", p);
      d.unit(() => {
        d.box(0, 0, 200, 160, { sw: 1 });
        for (let x = 40; x < 200; x += 40) d.line([[x, 0], [x, 160]], { sw: 1, stroke: "faint" });
        for (let y = 32; y < 160; y += 32) d.line([[0, y], [200, y]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-law-risk",
    cat: "law",
    name: "风险点",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-risk", p);
      d.ellipse(0, 0, 16, 16, { fill: "accent", stroke: "accent" });
      return d.els;
    },
  },
  {
    slug: "el-law-legend",
    cat: "law",
    name: "等级图例",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-legend", p);
      d.unit(() => {
        d.box(0, 0, 128, 58, { sw: 1 });
        const labels = ["高", "中", "低"];
        labels.forEach((label, i) => {
          d.ellipse(8, 9 + i * 16, 8, 8, { fill: i === 0 ? "accent" : i === 1 ? "wash" : "head", sw: 1 });
          d.text(26, 13 + i * 16, `${label}风险`, { size: 8.5, color: "muted", align: "left" });
        });
      });
      return d.els;
    },
  },
  {
    slug: "el-law-deadline",
    cat: "law",
    name: "期限标",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-deadline", p);
      d.box(0, 0, 80, 24, { round: true, dash: true, sw: 1, stroke: "muted", text: "D-15", size: 9 });
      return d.els;
    },
  },
  {
    slug: "el-law-compliance",
    cat: "law",
    name: "合规标记",
    build: (p) => {
      const d = new Pen("sakura.law.el-law-compliance", p);
      d.box(0, 0, 78, 24, { round: true, fill: "accent", text: "合规", size: 9 });
      return d.els;
    },
  },

  /* ================= 交通与物流 ================= */
  {
    slug: "el-trans-hub",
    cat: "trans",
    name: "枢纽节点",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-hub", p);
      d.unit(() => {
        d.ellipse(0, 0, 34, 34, { fill: "wash" });
        d.text(17, 44, "枢纽", { size: 9, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-trans-route",
    cat: "trans",
    name: "运输线路",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-route", p);
      d.line([[0, 24], [70, 0], [140, 24]], { sw: 2 });
      return d.els;
    },
  },
  {
    slug: "el-trans-timelabel",
    cat: "trans",
    name: "时效标注",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-timelabel", p);
      d.box(0, 0, 56, 22, { round: true, fill: "head", text: "4 h", size: 9 });
      return d.els;
    },
  },
  {
    slug: "el-trans-ship",
    cat: "trans",
    name: "船舶",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-ship", p);
      d.unit(() => {
        d.poly([[0, 20], [96, 20], [78, 48], [18, 48]], { fill: "head" });
        d.box(20, 4, 48, 16, { fill: "wash", sw: 1 });
        d.text(48, 62, "船舶", { size: 9, color: "muted" });
      });
      return d.els;
    },
  },
  {
    slug: "el-trans-quaycrane",
    cat: "trans",
    name: "岸桥",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-quaycrane", p);
      d.unit(() => {
        d.line([[10, 96], [10, 8], [104, 8]], { sw: 2 });
        d.line([[10, 40], [58, 8]], { sw: 1 });
        d.line([[70, 8], [70, 40]], { sw: 1, stroke: "muted" });
        d.box(64, 40, 12, 12, { fill: "wash", sw: 1 });
      });
      return d.els;
    },
  },
  {
    slug: "el-trans-yard",
    cat: "trans",
    name: "堆场",
    build: (p) => {
      const d = new Pen("sakura.trans.el-trans-yard", p);
      d.box(0, 0, 120, 78, { dash: true, sw: 1, stroke: "faint", text: "堆场", size: 10, valign: "top", color: "muted" });
      return d.els;
    },
  },

  /* ================= 酒店餐饮 ================= */
  {
    slug: "el-hotel-roomstatus",
    cat: "hotel",
    name: "房态卡",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-roomstatus", p);
      d.box(0, 0, 116, 40, { fill: "head", text: "房态：已清洁", size: 9 });
      return d.els;
    },
  },
  {
    slug: "el-hotel-guest",
    cat: "hotel",
    name: "客史标注",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-guest", p);
      d.box(0, 0, 122, 42, { dash: true, sw: 1, stroke: "muted", text: "客史：常客", size: 9 });
      return d.els;
    },
  },
  {
    slug: "el-hotel-check",
    cat: "hotel",
    name: "检查项卡",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-check", p);
      d.unit(() => {
        d.box(0, 0, 150, 28, { sw: 1 });
        d.box(8, 9, 10, 10, { fill: "wash", sw: 1 });
        d.text(26, 14, "检查项", { size: 9.5, align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-hotel-temp",
    cat: "hotel",
    name: "温控标注",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-temp", p);
      d.box(0, 0, 72, 24, { round: true, fill: "wash", text: "≤4 ℃", size: 9 });
      return d.els;
    },
  },
  {
    slug: "el-hotel-record",
    cat: "hotel",
    name: "记录卡",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-record", p);
      d.unit(() => {
        d.box(0, 0, 122, 50, { fill: "head" });
        d.text(8, 12, "出品记录", { size: 9, color: "muted", align: "left" });
        d.line([[8, 28], [114, 28]], { sw: 1, stroke: "faint" });
        d.line([[8, 40], [88, 40]], { sw: 1, stroke: "faint" });
      });
      return d.els;
    },
  },
  {
    slug: "el-hotel-zone",
    cat: "hotel",
    name: "宴会分区框",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-zone", p);
      d.box(0, 0, 146, 92, { dash: true, sw: 1, stroke: "faint", text: "宴会区", size: 10, valign: "top", color: "muted" });
      return d.els;
    },
  },
  {
    slug: "el-hotel-table",
    cat: "hotel",
    name: "桌椅块",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-table", p);
      d.unit(() => {
        d.ellipse(14, 14, 44, 44, { fill: "head" });
        [
          [30, 0],
          [30, 62],
          [0, 30],
          [62, 30],
        ].forEach(([x, y]) => d.ellipse(x, y, 12, 12, { fill: "wash", sw: 1 }));
      });
      return d.els;
    },
  },
  {
    slug: "el-hotel-stage",
    cat: "hotel",
    name: "舞台块",
    build: (p) => {
      const d = new Pen("sakura.hotel.el-hotel-stage", p);
      d.box(0, 0, 124, 40, { fill: "accent", text: "舞台", size: 10 });
      return d.els;
    },
  },

  /* ================= 农业 ================= */
  {
    slug: "el-agri-task",
    cat: "agri",
    name: "农事卡",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-task", p);
      d.box(0, 0, 122, 48, { round: true, fill: "head", text: "农事作业", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-agri-phenology",
    cat: "agri",
    name: "物候标注",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-phenology", p);
      d.text(0, 8, "物候：抽穗期", { size: 9, color: "muted", align: "left" });
      return d.els;
    },
  },
  {
    slug: "el-agri-cycle",
    cat: "agri",
    name: "环路箭头",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-cycle", p);
      loopArrow(d, 55, 55, 48);
      return d.els;
    },
  },
  {
    slug: "el-agri-zone",
    cat: "agri",
    name: "分区框",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-zone", p);
      d.box(0, 0, 132, 90, { dash: true, sw: 1, stroke: "faint", text: "养殖分区", size: 10, valign: "top", color: "muted" });
      return d.els;
    },
  },
  {
    slug: "el-agri-pen",
    cat: "agri",
    name: "栏舍块",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-pen", p);
      d.box(0, 0, 90, 58, { fill: "head", text: "栏舍", size: 10 });
      return d.els;
    },
  },
  {
    slug: "el-agri-epidemic",
    cat: "agri",
    name: "防疫通道",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-epidemic", p);
      d.unit(() => {
        d.arrow([[0, 10], [124, 10]], { dash: true, sw: 1.5, stroke: "accent", head: "arrow" });
        d.text(0, 28, "防疫通道", { size: 9, color: "accent", align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-agri-batch",
    cat: "agri",
    name: "批次卡",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-batch", p);
      d.unit(() => {
        d.box(0, 0, 122, 48, { fill: "head" });
        d.text(8, 14, "批次 B-01", { size: 9.5, align: "left" });
        d.text(8, 32, "2026-05-12", { size: 8.5, color: "muted", align: "left" });
      });
      return d.els;
    },
  },
  {
    slug: "el-agri-scan",
    cat: "agri",
    name: "扫码节点",
    build: (p) => {
      const d = new Pen("sakura.agri.el-agri-scan", p);
      d.unit(() => {
        d.box(0, 0, 30, 30, { sw: 1 });
        d.box(5, 5, 8, 8, { fill: "ink", stroke: "ink", sw: 1 });
        d.box(17, 17, 8, 8, { fill: "ink", stroke: "ink", sw: 1 });
        d.text(15, 40, "扫码", { size: 8.5, color: "muted" });
      });
      return d.els;
    },
  },
];
