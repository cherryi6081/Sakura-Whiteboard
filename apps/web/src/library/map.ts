/**
 * 工程模板 → 元件 的人工归属表（唯一真源）。
 *
 * 为什么人工维护、不做自动推导：
 * 整图模板与元件是两套独立的 library item（内容、版本、条目 id 都不同），
 * 元件不反向引用模板。按图元指纹（坐标 / 尺寸 / 文本）反查会把「长得像」
 * 误判成「属于」，模板改样式或加图元时归属还会漂移；人工表可评审、可单测，
 * 改模板时同步改这里即可（漏写会在 map.test.ts 里报出来）。
 *
 * 共享元件（判定菱形同时属于流程图与 BPMN、参与者同时属于用例图与时序图）
 * 在各自模板的二级视图里都会出现：去重只发生在单张模板内部，不做全局去重。
 */
import { COMPONENTS } from "./components";
import { TEMPLATES } from "./templates";
import { ANNO_MAP } from "./templates/anno";
import { NET_MAP } from "./templates/network";
import { CLOUD_MAP } from "./templates/cloudnative";
import { INTERIOR_MAP } from "./templates/interior";
import { MEP_MAP } from "./templates/mep";
import { ELEC_MAP } from "./templates/electrical";
import { PID_MAP } from "./templates/pid";
import { UI_MAP } from "./templates/ui";
import { AI_MAP } from "./templates/ai";
import { SEC_MAP } from "./templates/security";
import { P2_MAP } from "./templates/p2";

/** 模板 slug → 该模板用到的元件 slug（数组顺序 = 二级视图的展示顺序） */
export const TEMPLATE_COMPONENTS: Record<string, readonly string[]> = {
  uml: [
    "el-class3", "el-class1",
    "el-uml-assoc", "el-uml-directed", "el-uml-generalization", "el-uml-realization",
    "el-uml-dependency", "el-uml-composition", "el-uml-aggregation", "el-uml-multiplicity",
    "el-er-rel",
  ],
  seq: [
    "el-actor", "el-lifeline", "el-activation",
    "el-msg-sync", "el-msg-return", "el-seq-async", "el-seq-self", "el-seq-fragment",
  ],
  flow: [
    "el-activity", "el-decision", "el-initial", "el-final",
    "el-flow-io", "el-flow-sub", "el-flow-doc", "el-flow-connector", "el-bpmn-arrow",
  ],
  usecase: [
    "el-actor", "el-usecase", "el-boundary",
    "el-uc-assoc", "el-uc-include", "el-uc-extend", "el-uml-generalization",
  ],
  state: [
    "el-initial", "el-final", "el-activity",
    "el-state-box", "el-state-composite", "el-state-transition",
  ],
  er: [
    "el-entity", "el-er-rel", "el-er-1to1", "el-er-mton", "el-er-self", "el-er-attr",
  ],
  /* 生命周期补充：需求分析 / 系统设计 / 数据设计 */
  dfd: ["el-flow-io", "el-entity", "el-arch-dataflow", "el-flow-sub"],
  swimlane: ["el-pm-swimlane", "el-bpmn-task", "el-decision", "el-bpmn-arrow"],
  funcmod: ["el-pm-wbs", "el-pm-wbs-link"],
  erconcept: ["el-entity", "el-er-attr", "el-decision", "el-er-rel"],
  archphys: ["el-client", "el-gateway", "el-service", "el-cylinder", "el-arch-call", "el-arch-external"],
  archsec: ["el-layer", "el-crosscut", "el-ops-note"],
  archapp: ["el-client", "el-gateway", "el-service", "el-bus", "el-cylinder", "el-arch-call"],
  archdata: ["el-data-source", "el-data-domain", "el-layer", "el-cylinder", "el-arch-dataflow"],
  obj: ["el-class1", "el-uml-assoc", "el-uml-directed", "el-uml-multiplicity"],
  pkg: ["el-layer", "el-uml-dependency", "el-uml-realization"],
  comp: ["el-service", "el-ops-artifact", "el-uml-realization", "el-arch-call"],
  comm: ["el-class1", "el-uml-assoc", "el-uml-directed", "el-seq-fragment"],
  activity: ["el-initial", "el-final", "el-activity", "el-decision", "el-bpmn-arrow"],
  deploy: ["el-ops-env", "el-service", "el-cylinder", "el-arch-dependency"],
  ns: ["el-flow-sub", "el-decision", "el-ops-note"],
  pad: ["el-flow-sub", "el-decision", "el-ops-note"],
  dtable: ["el-flow-sub", "el-decision", "el-ops-note"],
  dtree: ["el-decision", "el-uml-generalization", "el-flow-sub"],
  prototype: ["el-client", "el-prod-touch", "el-ops-note"],
  relschema: ["el-entity", "el-er-1to1", "el-er-mton", "el-uml-directed"],
  layered: [
    "el-layer", "el-crosscut", "el-client", "el-cylinder",
    "el-arch-call", "el-arch-dependency", "el-arch-dataflow", "el-arch-external",
  ],
  micro: [
    "el-client", "el-gateway", "el-service", "el-bus", "el-cylinder",
    "el-arch-call", "el-arch-dependency", "el-arch-dataflow", "el-arch-external",
  ],
  bpmn: [
    "el-bpmn-start", "el-bpmn-end", "el-bpmn-task", "el-bpmn-gateway", "el-bpmn-label",
    "el-bpmn-arrow", "el-decision", "el-bpmn-parallel", "el-bpmn-message", "el-bpmn-sub",
  ],
  gantt: [
    "el-pm-taskrow", "el-pm-bar", "el-pm-bar-key", "el-pm-month", "el-pm-grid",
    "el-pm-milestone", "el-pm-dependency", "el-pm-summary",
  ],
  wbs: ["el-pm-wbs", "el-pm-wbs-link", "el-pm-wbs-leaf"],
  kanban: ["el-pm-colhead", "el-pm-card", "el-pm-swimlane", "el-pm-blocker"],
  cicd: [
    "el-ops-stage", "el-ops-arrow", "el-ops-branch", "el-ops-test", "el-ops-note",
    "el-ops-artifact", "el-ops-env", "el-ops-rollback",
  ],
  /* ---------------- 行业试水 ---------------- */
  journey: ["el-prod-stage", "el-prod-touch", "el-prod-emotion", "el-prod-persona"],
  pipeline: [
    "el-data-source", "el-data-pipe", "el-data-stream",
    "el-ops-stage", "el-cylinder", "el-bpmn-arrow",
  ],
  floorplan: [
    "el-build-wall", "el-build-window", "el-build-door",
    "el-build-sofa", "el-build-bed", "el-build-table", "el-build-label",
  ],
  clinic: [
    "el-med-patient", "el-med-dept",
    "el-bpmn-task", "el-decision", "el-initial", "el-final", "el-bpmn-arrow",
  ],
  warehouseops: ["el-trans-zone", "el-trans-rack", "el-trans-cart", "el-trans-truck", "el-bpmn-arrow"],
  /* ---------------- 产品 / 数据 / 建筑 ---------------- */
  blueprint: ["el-pm-swimlane", "el-prod-touch", "el-prod-frontback", "el-prod-breakpoint"],
  featuretree: ["el-prod-featurenode", "el-pm-wbs-link", "el-ops-note"],
  funnel: ["el-prod-funnel", "el-prod-conversion", "el-prod-channel"],
  dwh: ["el-layer", "el-data-domain", "el-bpmn-arrow"],
  mllifecycle: ["el-ops-stage", "el-data-model", "el-data-cycle", "el-ops-note"],
  metrics: ["el-data-metric", "el-pm-wbs", "el-pm-wbs-link"],
  zones: ["el-build-outline", "el-build-zone", "el-build-flow", "el-build-compass"],
  site: ["el-build-hoarding", "el-build-crane", "el-build-yard", "el-build-road", "el-ops-note"],
  circulation: ["el-build-baseplan", "el-build-path", "el-build-node", "el-build-sight"],
  /* ---------------- 机电 / 医疗 / 金融 ---------------- */
  singleline: ["el-mfg-symbol", "el-mfg-busbar", "el-mfg-cabinet", "el-ops-note"],
  lowvoltage: ["el-mfg-rack", "el-mfg-switch", "el-mfg-terminal", "el-bpmn-arrow"],
  linelayout: ["el-mfg-conveyor", "el-mfg-station", "el-mfg-equipment", "el-mfg-materialarea"],
  pfd: ["el-mfg-pfdsym", "el-mfg-pipeline", "el-mfg-materiallabel", "el-ops-note"],
  handover: ["el-pm-swimlane", "el-med-patientcard", "el-med-handoveritem", "el-med-signature"],
  emergency: ["el-bpmn-start", "el-bpmn-task", "el-flowx-timelimit", "el-bpmn-arrow"],
  loan: ["el-bpmn-task", "el-bpmn-gateway", "el-fin-roleswimlane", "el-fin-form"],
  reports: ["el-fin-report", "el-fin-reconcile", "el-ops-note"],
  insurance: ["el-bpmn-task", "el-decision", "el-fin-form", "el-flowx-timelimit"],
  clearing: ["el-actor", "el-lifeline", "el-seq-async", "el-fin-payer"],
  /* ---------------- 组织 / 教育 / 法律 ---------------- */
  orgchart: ["el-org-post", "el-org-dept", "el-pm-wbs-link"],
  recruiting: ["el-ops-stage", "el-bpmn-task", "el-org-candidate"],
  performance: ["el-org-loop", "el-bpmn-task", "el-ops-note"],
  supplychain: ["el-org-supplynode", "el-trans-route", "el-org-stock", "el-cylinder"],
  curriculum: ["el-edu-term", "el-edu-course", "el-pm-wbs-link"],
  teaching: ["el-bpmn-task", "el-ops-stage", "el-edu-output"],
  govservice: ["el-edu-window", "el-bpmn-task", "el-flowx-timelimit", "el-pm-swimlane"],
  contract: ["el-bpmn-task", "el-law-clause", "el-decision"],
  riskmatrix: ["el-law-matrix", "el-law-risk", "el-law-legend"],
  caseflow: ["el-actor", "el-lifeline", "el-law-deadline"],
  datacompliance: ["el-data-source", "el-law-compliance", "el-data-pipe", "el-ops-note"],
  /* ---------------- 交通 / 酒店 / 农业 ---------------- */
  transportnet: ["el-trans-hub", "el-trans-route", "el-trans-timelabel"],
  port: ["el-trans-ship", "el-trans-quaycrane", "el-trans-yard", "el-trans-truck"],
  frontdesk: ["el-bpmn-task", "el-decision", "el-hotel-roomstatus", "el-hotel-guest"],
  housekeeping: ["el-pm-swimlane", "el-bpmn-task", "el-hotel-check", "el-flowx-timelimit"],
  kitchenqc: ["el-bpmn-task", "el-ops-stage", "el-hotel-temp", "el-hotel-record"],
  banquet: ["el-hotel-zone", "el-hotel-table", "el-hotel-stage", "el-build-flow"],
  farmops: ["el-bpmn-task", "el-ops-stage", "el-agri-task", "el-flowx-timelimit"],
  cropcycle: ["el-ops-stage", "el-agri-cycle", "el-agri-phenology"],
  livestock: ["el-agri-zone", "el-agri-pen", "el-agri-epidemic"],
  trace: ["el-agri-batch", "el-data-pipe", "el-agri-scan", "el-cylinder"],
  ...ANNO_MAP,
  ...NET_MAP,
  ...CLOUD_MAP,
  ...INTERIOR_MAP,
  ...MEP_MAP,
  ...ELEC_MAP,
  ...PID_MAP,
  ...UI_MAP,
  ...AI_MAP,
  ...SEC_MAP,
};

/* P2 补件与现有行业模板合并，不覆盖原有归属 */
for (const [key, value] of Object.entries(P2_MAP)) {
  TEMPLATE_COMPONENTS[key] = [...(TEMPLATE_COMPONENTS[key] ?? []), ...value];
}

export function componentSlugsOfTemplate(templateSlug: string): readonly string[] {
  return TEMPLATE_COMPONENTS[templateSlug] ?? [];
}

/** 元件 slug → 出现在哪些模板（搜索命中和二级标题用模板中文名） */
export function templateNamesOfComponent(componentSlug: string): string[] {
  return TEMPLATES.filter((template) =>
    componentSlugsOfTemplate(template.slug).includes(componentSlug),
  ).map((template) => template.name);
}

/** 单测入口：列出映射表里所有对不上目录的项（空数组 = 表完整） */
export function validateTemplateMap(): string[] {
  const problems: string[] = [];
  const templateSlugs = new Set(TEMPLATES.map((template) => template.slug));
  const componentSlugs = new Set(COMPONENTS.map((component) => component.slug));

  for (const slug of Object.keys(TEMPLATE_COMPONENTS)) {
    if (!templateSlugs.has(slug)) problems.push(`未知模板 slug：${slug}`);
  }
  for (const template of TEMPLATES) {
    if (!TEMPLATE_COMPONENTS[template.slug]) {
      problems.push(`模板缺归属表：${template.slug}（${template.name}）`);
    }
  }
  for (const [templateSlug, components] of Object.entries(TEMPLATE_COMPONENTS)) {
    for (const componentSlug of components) {
      if (!componentSlugs.has(componentSlug)) {
        problems.push(`${templateSlug} 引用了不存在的元件：${componentSlug}`);
      }
    }
    if (new Set(components).size !== components.length) {
      problems.push(`${templateSlug} 的元件有重复项`);
    }
  }
  return problems;
}
