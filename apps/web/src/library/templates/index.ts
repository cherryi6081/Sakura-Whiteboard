import type { Skeleton } from "../draw";
import type { Palette } from "../spec";
import { layered, micro } from "./architecture";
import { dwh, mllifecycle, metrics, pipeline } from "./data";
import { clearing, insurance, loan, reports } from "./finance";
import { blueprint, featuretree, funnel } from "./growth";
import { clinic, emergency, handover } from "./health";
import { curriculum, govservice, teaching } from "./education";
import { caseflow, contract, datacompliance, riskmatrix } from "./legal";
import { port, transportnet, warehouseops } from "./logistics";
import { gantt, kanban, wbs } from "./management";
import { linelayout, lowvoltage, pfd, singleline } from "./manufacturing";
import { cicd } from "./ops";
import { orgchart, performance, recruiting, supplychain } from "./organization";
import { banquet, frontdesk, housekeeping, kitchenqc } from "./hotel";
import { cropcycle, farmops, livestock, trace } from "./agri";
import { bpmn } from "./process";
import { journey } from "./product";
import {
  activity,
  archApplication,
  archData,
  archPhysical,
  archSecurity,
  communication,
  componentDiagram,
  decisionTable,
  decisionTree,
  deployment,
  dfd,
  er,
  erConcept,
  flow,
  funcmod,
  nsChart,
  objectDiagram,
  packageDiagram,
  padChart,
  prototype,
  relationSchema,
  sequence,
  state,
  swimlane,
  uml,
  usecase,
} from "./software";
import { circulation, floorplan, site, zones } from "./space";
import { ANNO_TEMPLATES } from "./anno";
import { NET_TEMPLATES } from "./network";
import { CLOUD_TEMPLATES } from "./cloudnative";
import { INTERIOR_TEMPLATES } from "./interior";
import { MEP_TEMPLATES } from "./mep";
import { ELEC_TEMPLATES } from "./electrical";
import { PID_TEMPLATES } from "./pid";
import { UI_TEMPLATES } from "./ui";
import { AI_TEMPLATES } from "./ai";
import { SEC_TEMPLATES } from "./security";

/**
 * 行业类别（目录分组）。
 *
 * 前 5 个是首批软件工程类别；后 12 个是全行业扩充（设计稿
 * `design/library-templates/expansion-industries.html` 的 10 类 + 酒店餐饮 / 农业）。
 * 类别 id 同时用于 library item id 前缀（`sakura.<cat>.<slug>`），新增后不要改名。
 */
export type TemplateCat =
  | "se"
  | "arch"
  | "flowx"
  | "pm"
  | "ops"
  | "prod"
  | "data"
  | "build"
  | "mfg"
  | "med"
  | "fin"
  | "org"
  | "edu"
  | "law"
  | "trans"
  | "hotel"
  | "agri"
  /* 工程素材扩充：每类独立成包 */
  | "anno"
  | "net"
  | "cloud"
  | "mep"
  | "elec"
  | "pid"
  | "ui"
  | "ai"
  | "sec";

export type TemplatePrio = "P0" | "P1" | "P2";

/** 可绘制条目：整图模板与元件共用同一份绘制契约（组件可插入、可预览） */
export type Graphic = {
  /** 条目 id 里的 slug：`sakura.<cat>.<slug>@<ver>-<theme>` */
  slug: string;
  cat: TemplateCat;
  name: string;
  build: (p: Palette) => Skeleton[];
};

export type Template = Graphic & {
  prio: TemplatePrio;
};

/**
 * 已落地模板。数组顺序 = 未分组时的兜底顺序（也是播种顺序）：
 * 首批 13 条软件/工程模板 → 本轮试水的 5 条行业模板。
 * 面板一级按 `cat` 分组展示，顺序不再承担「唯一分组手段」的职责。
 */
export const TEMPLATES: Template[] = [
  { slug: "uml", cat: "se", prio: "P0", name: "UML 类图", build: uml },
  { slug: "seq", cat: "se", prio: "P0", name: "时序图", build: sequence },
  { slug: "flow", cat: "se", prio: "P0", name: "流程图", build: flow },
  { slug: "usecase", cat: "se", prio: "P0", name: "用例图", build: usecase },
  { slug: "state", cat: "se", prio: "P0", name: "状态机图", build: state },
  { slug: "er", cat: "se", prio: "P0", name: "ER 图", build: er },
  /* 软件工程生命周期补充（通用图型，不带具体业务系统名） */
  { slug: "dfd", cat: "se", prio: "P0", name: "数据流图 DFD", build: dfd },
  { slug: "swimlane", cat: "se", prio: "P0", name: "业务流程图 / 泳道图", build: swimlane },
  { slug: "funcmod", cat: "se", prio: "P1", name: "功能模块图", build: funcmod },
  { slug: "erconcept", cat: "se", prio: "P1", name: "E-R 图（概念层）", build: erConcept },
  { slug: "archphys", cat: "se", prio: "P1", name: "物理架构图", build: archPhysical },
  { slug: "archsec", cat: "se", prio: "P1", name: "安全架构图", build: archSecurity },
  { slug: "archapp", cat: "se", prio: "P1", name: "应用架构图", build: archApplication },
  { slug: "archdata", cat: "se", prio: "P1", name: "数据架构图", build: archData },
  { slug: "obj", cat: "se", prio: "P1", name: "UML 对象图", build: objectDiagram },
  { slug: "pkg", cat: "se", prio: "P1", name: "UML 包图", build: packageDiagram },
  { slug: "comp", cat: "se", prio: "P1", name: "UML 组件图", build: componentDiagram },
  { slug: "comm", cat: "se", prio: "P1", name: "UML 通信图", build: communication },
  { slug: "activity", cat: "se", prio: "P0", name: "UML 活动图", build: activity },
  { slug: "deploy", cat: "se", prio: "P0", name: "UML 部署图", build: deployment },
  { slug: "ns", cat: "se", prio: "P2", name: "N-S 图", build: nsChart },
  { slug: "pad", cat: "se", prio: "P2", name: "PAD 图", build: padChart },
  { slug: "dtable", cat: "se", prio: "P1", name: "判定表", build: decisionTable },
  { slug: "dtree", cat: "se", prio: "P1", name: "判定树", build: decisionTree },
  { slug: "prototype", cat: "se", prio: "P1", name: "界面原型图", build: prototype },
  { slug: "relschema", cat: "se", prio: "P1", name: "关系模式图", build: relationSchema },
  { slug: "layered", cat: "arch", prio: "P0", name: "分层架构", build: layered },
  { slug: "micro", cat: "arch", prio: "P0", name: "微服务拓扑", build: micro },
  { slug: "gantt", cat: "pm", prio: "P0", name: "甘特图", build: gantt },
  { slug: "wbs", cat: "pm", prio: "P0", name: "WBS 分解", build: wbs },
  { slug: "kanban", cat: "pm", prio: "P0", name: "看板泳道", build: kanban },
  { slug: "bpmn", cat: "flowx", prio: "P0", name: "BPMN 简化", build: bpmn },
  { slug: "cicd", cat: "ops", prio: "P0", name: "CI/CD 流水线", build: cicd },
  /* 行业试水（设计稿 P0，本轮落地） */
  { slug: "journey", cat: "prod", prio: "P0", name: "用户旅程图", build: journey },
  { slug: "blueprint", cat: "prod", prio: "P1", name: "服务蓝图", build: blueprint },
  { slug: "featuretree", cat: "prod", prio: "P0", name: "功能结构树", build: featuretree },
  { slug: "funnel", cat: "prod", prio: "P1", name: "增长漏斗", build: funnel },
  { slug: "pipeline", cat: "data", prio: "P0", name: "数据管道", build: pipeline },
  { slug: "dwh", cat: "data", prio: "P0", name: "数仓分层", build: dwh },
  { slug: "mllifecycle", cat: "data", prio: "P1", name: "机器学习生命周期", build: mllifecycle },
  { slug: "metrics", cat: "data", prio: "P1", name: "指标体系树", build: metrics },
  { slug: "floorplan", cat: "build", prio: "P0", name: "户型平面图", build: floorplan },
  { slug: "zones", cat: "build", prio: "P1", name: "建筑功能分区", build: zones },
  { slug: "site", cat: "build", prio: "P1", name: "施工现场平面", build: site },
  { slug: "circulation", cat: "build", prio: "P2", name: "室内动线图", build: circulation },
  { slug: "singleline", cat: "mfg", prio: "P0", name: "电气单线图", build: singleline },
  { slug: "lowvoltage", cat: "mfg", prio: "P1", name: "弱电系统拓扑", build: lowvoltage },
  { slug: "linelayout", cat: "mfg", prio: "P1", name: "产线工位布局", build: linelayout },
  { slug: "pfd", cat: "mfg", prio: "P0", name: "工艺流程图 PFD", build: pfd },
  { slug: "clinic", cat: "med", prio: "P0", name: "门诊就诊流程", build: clinic },
  { slug: "handover", cat: "med", prio: "P1", name: "病区护理交接", build: handover },
  { slug: "emergency", cat: "med", prio: "P1", name: "急救绿色通道", build: emergency },
  { slug: "loan", cat: "fin", prio: "P0", name: "贷款审批流程", build: loan },
  { slug: "reports", cat: "fin", prio: "P1", name: "财务报表关系", build: reports },
  { slug: "insurance", cat: "fin", prio: "P1", name: "保险理赔流程", build: insurance },
  { slug: "clearing", cat: "fin", prio: "P2", name: "支付清算时序", build: clearing },
  { slug: "orgchart", cat: "org", prio: "P0", name: "组织架构图", build: orgchart },
  { slug: "recruiting", cat: "org", prio: "P1", name: "招聘流程", build: recruiting },
  { slug: "performance", cat: "org", prio: "P1", name: "绩效管理闭环", build: performance },
  { slug: "supplychain", cat: "org", prio: "P0", name: "供应链网络", build: supplychain },
  { slug: "curriculum", cat: "edu", prio: "P1", name: "课程体系图", build: curriculum },
  { slug: "teaching", cat: "edu", prio: "P2", name: "教学实施流程", build: teaching },
  { slug: "govservice", cat: "edu", prio: "P1", name: "政务服务流程", build: govservice },
  { slug: "contract", cat: "law", prio: "P1", name: "合同审查流程", build: contract },
  { slug: "riskmatrix", cat: "law", prio: "P1", name: "合规风险矩阵", build: riskmatrix },
  { slug: "caseflow", cat: "law", prio: "P2", name: "案件处理时序", build: caseflow },
  { slug: "datacompliance", cat: "law", prio: "P2", name: "数据合规流转", build: datacompliance },
  { slug: "warehouseops", cat: "trans", prio: "P0", name: "仓储作业流程", build: warehouseops },
  { slug: "transportnet", cat: "trans", prio: "P1", name: "运输网络图", build: transportnet },
  { slug: "port", cat: "trans", prio: "P2", name: "港口装卸流程", build: port },
  { slug: "frontdesk", cat: "hotel", prio: "P1", name: "前厅接待流程", build: frontdesk },
  { slug: "housekeeping", cat: "hotel", prio: "P1", name: "客房清扫 SOP", build: housekeeping },
  { slug: "kitchenqc", cat: "hotel", prio: "P1", name: "餐饮出品质控", build: kitchenqc },
  { slug: "banquet", cat: "hotel", prio: "P2", name: "宴会布场平面", build: banquet },
  { slug: "farmops", cat: "agri", prio: "P1", name: "农事作业流程", build: farmops },
  { slug: "cropcycle", cat: "agri", prio: "P1", name: "作物生长周期", build: cropcycle },
  { slug: "livestock", cat: "agri", prio: "P2", name: "养殖场分区", build: livestock },
  { slug: "trace", cat: "agri", prio: "P1", name: "农产品溯源链", build: trace },
  /* 工程素材扩充 P0 */
  ...ANNO_TEMPLATES,
  ...NET_TEMPLATES,
  ...CLOUD_TEMPLATES,
  ...INTERIOR_TEMPLATES,
  /* 工程素材扩充 P1 */
  ...MEP_TEMPLATES,
  ...ELEC_TEMPLATES,
  ...PID_TEMPLATES,
  ...UI_TEMPLATES,
  ...AI_TEMPLATES,
  ...SEC_TEMPLATES,
];
