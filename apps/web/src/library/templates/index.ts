import type { Skeleton } from "../draw";
import type { Palette } from "../spec";
import { layered, micro } from "./architecture";
import { pipeline } from "./data";
import { clinic } from "./health";
import { warehouseops } from "./logistics";
import { gantt, kanban, wbs } from "./management";
import { cicd } from "./ops";
import { bpmn } from "./process";
import { journey } from "./product";
import { er, flow, sequence, state, uml, usecase } from "./software";
import { floorplan } from "./space";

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
  | "agri";

export type TemplatePrio = "P0" | "P1" | "P2";

export type Template = {
  /** 条目 id 里的 slug：`sakura.<cat>.<slug>@<ver>-<theme>` */
  slug: string;
  cat: TemplateCat;
  prio: TemplatePrio;
  name: string;
  build: (p: Palette) => Skeleton[];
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
  { slug: "layered", cat: "arch", prio: "P0", name: "分层架构", build: layered },
  { slug: "micro", cat: "arch", prio: "P0", name: "微服务拓扑", build: micro },
  { slug: "gantt", cat: "pm", prio: "P0", name: "甘特图", build: gantt },
  { slug: "wbs", cat: "pm", prio: "P0", name: "WBS 分解", build: wbs },
  { slug: "kanban", cat: "pm", prio: "P0", name: "看板泳道", build: kanban },
  { slug: "bpmn", cat: "flowx", prio: "P0", name: "BPMN 简化", build: bpmn },
  { slug: "cicd", cat: "ops", prio: "P0", name: "CI/CD 流水线", build: cicd },
  /* 行业试水（设计稿 P0，本轮落地） */
  { slug: "journey", cat: "prod", prio: "P0", name: "用户旅程图", build: journey },
  { slug: "pipeline", cat: "data", prio: "P0", name: "数据管道", build: pipeline },
  { slug: "floorplan", cat: "build", prio: "P0", name: "户型平面图", build: floorplan },
  { slug: "clinic", cat: "med", prio: "P0", name: "门诊就诊流程", build: clinic },
  { slug: "warehouseops", cat: "trans", prio: "P0", name: "仓储作业流程", build: warehouseops },
];
