/** 云原生与 DevOps：8 张整图 + 64 个通用线框元件（K8s / CNCF 只做文字线框） */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, type GlyphSpec } from "./kit";

/* ---------------- 整图模板 ---------------- */

function k8sCluster(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.k8s", p);
  d.box(20, 20, 600, 300, { dash: true, sw: 1, stroke: "faint" });
  d.text(40, 36, "Kubernetes 集群（通用线框）", { size: 10, color: "muted", align: "left" });
  const cp = d.box(50, 60, 180, 100, { fill: "head", text: "控制平面\nAPI / 调度 / 控制器", size: 9 });
  const etcd = d.box(50, 180, 180, 40, { fill: "wash", text: "etcd 键值存储", size: 9 });
  d.arrow([[140, 160], [140, 180]], { start: cp, end: etcd, head: "arrow", sw: 1.2 });
  const workers = [
    { x: 290, name: "节点 A" },
    { x: 410, name: "节点 B" },
    { x: 530, name: "节点 C" },
  ];
  workers.forEach((worker, i) => {
    d.box(worker.x, 60, 96, 180, { fill: "head" });
    d.text(worker.x + 48, 76, worker.name, { size: 9 });
    for (let j = 0; j < 3; j += 1) {
      d.box(worker.x + 14, 92 + j * 46, 68, 34, { round: true, fill: j === 1 ? "accent" : "wash", sw: 1, text: `Pod ${j + 1}`, size: 8 });
    }
    d.arrow([[230, 110], [worker.x, 110]], { start: cp, head: "arrow", sw: 1 });
    void i;
  });
  d.box(20, 336, 600, 24, { dash: true, sw: 1, stroke: "faint", text: "Ingress → Service → Pod；配置与密钥独立管理", size: 8, color: "muted" });
  return d.els;
}

function cicd(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.cicd", p);
  const stages = ["提交", "构建", "测试", "制品", "部署", "验证"];
  const ids = stages.map((name, i) => {
    const id = d.box(20 + i * 108, 110, 86, 46, { fill: i === 4 ? "accent" : "head", text: name, size: 9 });
    if (i) d.arrow([[20 + (i - 1) * 108 + 86, 133], [20 + i * 108, 133]], { head: "arrow", sw: 1.2 });
    return id;
  });
  d.box(20, 40, 620, 36, { fill: "wash", text: "代码仓库 · 分支策略 · 评审门禁", size: 9 });
  d.box(20, 210, 300, 60, { fill: "head", text: "镜像 / 制品仓库", size: 9 });
  d.box(350, 210, 290, 60, { fill: "head", text: "多环境（开发 / 预发 / 生产）", size: 9 });
  d.arrow([[180, 156], [170, 210]], { head: "arrow", sw: 1.1, stroke: "muted" });
  d.arrow([[470, 156], [495, 210]], { head: "arrow", sw: 1.1, stroke: "muted" });
  d.arrow([[320, 240], [350, 240]], { head: "arrow", sw: 1.1, stroke: "muted" });
  d.text(20, 300, "失败回滚：保留上一版本镜像与发布清单。", { size: 8, align: "left", color: "faint" });
  void ids;
  return d.els;
}

function observability(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.obs", p);
  const sources = ["应用", "容器", "节点", "网关"].map((name, i) =>
    d.box(20, 40 + i * 70, 110, 42, { fill: "head", text: name, size: 9 }),
  );
  const collector = d.box(200, 100, 120, 120, { fill: "accent", text: "采集\nAgent", size: 9 });
  sources.forEach((id) => d.arrow([[130, 60 + sources.indexOf(id) * 70], [200, 150]], { start: id, end: collector, head: "arrow", sw: 1 }));
  ["指标", "日志", "链路"].forEach((name, i) => {
    const id = d.box(390, 50 + i * 70, 100, 42, { fill: "wash", text: name, size: 9 });
    d.arrow([[320, 160], [390, 71 + i * 70]], { start: collector, end: id, head: "arrow", sw: 1 });
  });
  const dashboard = d.box(530, 60, 100, 180, { fill: "head", text: "告警\n仪表盘\nSLO", size: 9 });
  ["指标", "日志", "链路"].forEach((_, i) => d.arrow([[490, 71 + i * 70], [530, 150]], { head: "arrow", sw: 1 }));
  return d.els;
}

function microservice(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.micro", p);
  const client = d.box(20, 140, 90, 46, { round: true, text: "客户端", size: 9 });
  const gw = d.box(150, 132, 100, 60, { fill: "accent", text: "API 网关", size: 9 });
  d.arrow([[110, 163], [150, 163]], { start: client, end: gw, head: "arrow", sw: 1.2 });
  const svcs = ["用户", "订单", "库存", "支付"].map((name, i) =>
    d.box(300 + (i % 2) * 150, 40 + Math.floor(i / 2) * 130, 120, 56, { fill: "head", text: `${name}服务`, size: 9 }),
  );
  // 上方箭头按实际坐标绘制，避免绑定到容器左上角
  svcs.forEach((_, i) => {
    const x = 300 + (i % 2) * 150;
    const y = 40 + Math.floor(i / 2) * 130;
    d.arrow([[250, 162], [x + 60, y]], { head: "arrow", sw: 1 });
  });
  d.box(300, 280, 270, 34, { fill: "wash", text: "消息 / 事件总线", size: 9 });
  svcs.forEach((_, i) => {
    const x = 300 + (i % 2) * 150 + 60;
    d.arrow([[x, 186 + Math.floor(i / 2) * 40], [x, 280]], { head: "arrow", sw: 1 });
  });
  return d.els;
}

function serviceMesh(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.mesh", p);
  d.box(20, 20, 620, 300, { dash: true, sw: 1, stroke: "faint", text: "服务网格（数据面 + 控制面）", size: 9, valign: "top", color: "muted" });
  const cp = d.box(250, 50, 160, 50, { fill: "accent", text: "控制面", size: 9 });
  const svcs = ["服务 A", "服务 B", "服务 C", "服务 D"].map((name, i) =>
    d.box(60 + (i % 2) * 300, 150 + Math.floor(i / 2) * 90, 140, 46, { fill: "head", text: name, size: 9 }),
  );
  svcs.forEach((_, i) => {
    const x = 130 + (i % 2) * 300;
    const y = 150 + Math.floor(i / 2) * 90;
    d.arrow([[330, 100], [x, y]], { head: "arrow", sw: 1, dash: true });
  });
  d.line([[200, 173], [360, 173]], { sw: 1, stroke: "muted", dash: true });
  d.line([[200, 263], [360, 263]], { sw: 1, stroke: "muted", dash: true });
  d.text(450, 250, "mTLS · 重试 · 熔断 · 可观测", { size: 8, color: "muted", align: "left" });
  return d.els;
}

function dataPlatform(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.data", p);
  ["数据源", "采集", "存储", "计算", "服务"].forEach((name, i) => {
    d.box(20 + i * 120, 100, 96, 60, { fill: i === 2 ? "accent" : "head", text: name, size: 9 });
    if (i) d.arrow([[20 + (i - 1) * 120 + 96, 130], [20 + i * 120, 130]], { head: "arrow", sw: 1.2 });
  });
  d.box(20, 30, 556, 40, { fill: "wash", text: "批处理 / 流处理 / 调度编排", size: 9 });
  d.box(20, 210, 180, 70, { fill: "head", text: "对象存储", size: 9 });
  d.box(220, 210, 180, 70, { fill: "head", text: "数据仓库", size: 9 });
  d.box(420, 210, 180, 70, { fill: "head", text: "特征 / 指标服务", size: 9 });
  d.arrow([[260, 160], [260, 210]], { head: "arrow", sw: 1, stroke: "muted" });
  d.arrow([[340, 245], [420, 245]], { head: "arrow", sw: 1, stroke: "muted" });
  d.text(20, 310, "元数据、权限与数据质量贯穿全链路。", { size: 8, align: "left", color: "faint" });
  return d.els;
}

function serverless(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.serverless", p);
  const trigger = d.box(20, 120, 110, 56, { fill: "head", text: "事件触发", size: 9 });
  const fn = d.box(180, 100, 130, 96, { fill: "accent", text: "函数\n自动扩缩", size: 9 });
  d.arrow([[130, 148], [180, 148]], { start: trigger, end: fn, head: "arrow", sw: 1.2 });
  ["API", "消息", "定时"].forEach((name, i) => {
    const id = d.box(360, 40 + i * 80, 110, 46, { fill: "wash", text: name, size: 9 });
    d.arrow([[310, 148], [360, 63 + i * 80]], { start: fn, end: id, head: "arrow", sw: 1 });
  });
  d.box(520, 100, 110, 100, { fill: "head", text: "托管服务\n数据库 / 存储", size: 9 });
  d.arrow([[470, 148], [520, 148]], { head: "arrow", sw: 1.2 });
  d.text(20, 260, "按调用计费 · 冷启动 · 并发上限需要单独设计", { size: 8, align: "left", color: "faint" });
  return d.els;
}

function multiCluster(p: Palette): Skeleton[] {
  const d = new Pen("sakura.cloud.multi", p);
  const hub = d.box(250, 30, 160, 50, { fill: "accent", text: "多集群管理面", size: 9 });
  const clusters = [
    { x: 30, y: 140, name: "生产集群" },
    { x: 250, y: 140, name: "预发集群" },
    { x: 470, y: 140, name: "边缘集群" },
  ];
  clusters.forEach((c) => {
    d.box(c.x, c.y, 150, 110, { fill: "head", text: c.name, size: 9 });
    d.box(c.x + 20, c.y + 40, 110, 24, { fill: "wash", sw: 1, text: "工作负载", size: 8 });
    d.box(c.x + 20, c.y + 74, 110, 24, { fill: "wash", sw: 1, text: "策略 / 配置", size: 8 });
    d.arrow([[330, 80], [c.x + 75, c.y]], { start: hub, head: "arrow", sw: 1 });
  });
  d.box(30, 280, 590, 30, { dash: true, sw: 1, stroke: "faint", text: "统一策略下发 · 镜像分发 · 灾备切换", size: 8, color: "muted" });
  return d.els;
}

export const CLOUD_TEMPLATES: Template[] = [
  { slug: "k8s-cluster", cat: "cloud", prio: "P0", name: "Kubernetes 集群", build: k8sCluster },
  { slug: "cloud-cicd", cat: "cloud", prio: "P0", name: "CI/CD 流水线", build: cicd },
  { slug: "observability", cat: "cloud", prio: "P0", name: "可观测体系", build: observability },
  { slug: "microservice", cat: "cloud", prio: "P0", name: "微服务调用", build: microservice },
  { slug: "service-mesh", cat: "cloud", prio: "P0", name: "服务网格", build: serviceMesh },
  { slug: "data-platform", cat: "cloud", prio: "P0", name: "云上数据平台", build: dataPlatform },
  { slug: "serverless", cat: "cloud", prio: "P0", name: "Serverless 架构", build: serverless },
  { slug: "multi-cluster", cat: "cloud", prio: "P0", name: "多集群管理", build: multiCluster },
];

/* ---------------- 元件 ---------------- */

const SPECS: GlyphSpec[] = [
  { slug: "vm", name: "虚拟机", kind: "server" },
  { slug: "bare-metal", name: "裸金属", kind: "rack" },
  { slug: "container", name: "容器", kind: "container" },
  { slug: "pod", name: "Pod", kind: "hex" },
  { slug: "image", name: "容器镜像", kind: "stack" },
  { slug: "node", name: "集群节点", kind: "server" },
  { slug: "node-pool", name: "节点池", kind: "nodes" },
  { slug: "autoscaler", name: "自动扩缩", kind: "gear" },
  { slug: "function", name: "无服务器函数", kind: "box" },
  { slug: "edge-node", name: "边缘节点", kind: "building" },
  { slug: "gpu-node", name: "GPU 节点", kind: "server" },
  { slug: "batch-job", name: "批处理任务", kind: "pipeline" },
  { slug: "cluster", name: "集群", kind: "hex" },
  { slug: "control-plane", name: "控制平面", kind: "box" },
  { slug: "api-server", name: "API Server", kind: "api" },
  { slug: "etcd", name: "etcd", kind: "storage" },
  { slug: "scheduler", name: "调度器", kind: "gear" },
  { slug: "controller", name: "控制器", kind: "gear" },
  { slug: "kubelet", name: "kubelet", kind: "box" },
  { slug: "ingress", name: "Ingress", kind: "gateway" },
  { slug: "service", name: "Service", kind: "round" },
  { slug: "configmap", name: "ConfigMap", kind: "doc" },
  { slug: "secret", name: "Secret", kind: "lock" },
  { slug: "namespace", name: "Namespace", kind: "container" },
  { slug: "hpa", name: "HPA", kind: "chart" },
  { slug: "operator", name: "Operator", kind: "gear" },
  { slug: "service-mesh", name: "服务网格", kind: "mesh" },
  { slug: "sidecar", name: "数据面代理", kind: "container" },
  { slug: "mesh-control", name: "网格控制面", kind: "box" },
  { slug: "virtual-service", name: "虚拟服务", kind: "round" },
  { slug: "destination-rule", name: "目标规则", kind: "doc" },
  { slug: "mesh-gateway", name: "网格网关", kind: "gateway" },
  { slug: "circuit-breaker", name: "熔断器", kind: "shield" },
  { slug: "retry", name: "重试策略", kind: "stream" },
  { slug: "repo", name: "代码仓库", kind: "stack" },
  { slug: "build", name: "构建", kind: "gear" },
  { slug: "unit-test", name: "单元测试", kind: "box" },
  { slug: "registry", name: "镜像仓库", kind: "stack" },
  { slug: "artifact", name: "制品库", kind: "storage" },
  { slug: "deploy", name: "部署", kind: "pipeline" },
  { slug: "canary", name: "灰度发布", kind: "chart" },
  { slug: "rollback", name: "回滚", kind: "stream" },
  { slug: "approval", name: "审批门禁", kind: "id" },
  { slug: "pipeline", name: "流水线", kind: "pipeline" },
  { slug: "metric", name: "指标", kind: "chart" },
  { slug: "log", name: "日志", kind: "log" },
  { slug: "trace", name: "链路追踪", kind: "nodes" },
  { slug: "alert", name: "告警", kind: "alert" },
  { slug: "dashboard", name: "仪表盘", kind: "browser" },
  { slug: "probe", name: "探针", kind: "wave" },
  { slug: "event", name: "事件", kind: "alert" },
  { slug: "audit", name: "审计", kind: "log" },
  { slug: "message-queue", name: "消息队列", kind: "queue" },
  { slug: "cache", name: "缓存", kind: "cache" },
  { slug: "rdbms", name: "关系数据库", kind: "cylinder" },
  { slug: "object-storage", name: "对象存储", kind: "storage" },
  { slug: "api-gateway", name: "API 网关", kind: "gateway" },
  { slug: "cdn", name: "CDN", kind: "cdn" },
  { slug: "dns", name: "DNS", kind: "cloud" },
  { slug: "load-balancer", name: "负载均衡", kind: "balancer" },
  { slug: "config-center", name: "配置中心", kind: "doc" },
  { slug: "job-scheduler", name: "任务调度", kind: "gear" },
  { slug: "secret-manager", name: "密钥管理", kind: "lock" },
  { slug: "cert-manager", name: "证书管理", kind: "doc" },
];

export const CLOUD_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-cloud-${spec.slug}`,
  cat: "cloud",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.cloud.el-cloud-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-cloud-${slug}`;

export const CLOUD_MAP = ensureCoverage({
  "k8s-cluster": [s("cluster"), s("control-plane"), s("api-server"), s("etcd"), s("scheduler"), s("controller"), s("node"), s("pod"), s("service"), s("ingress"), s("configmap"), s("secret")],
  "cloud-cicd": [s("repo"), s("build"), s("unit-test"), s("registry"), s("artifact"), s("deploy"), s("canary"), s("rollback"), s("approval"), s("pipeline")],
  observability: [s("metric"), s("log"), s("trace"), s("alert"), s("dashboard"), s("probe"), s("event"), s("audit")],
  microservice: [s("service"), s("api-gateway"), s("message-queue"), s("cache"), s("rdbms"), s("load-balancer")],
  "service-mesh": [s("service-mesh"), s("sidecar"), s("mesh-control"), s("virtual-service"), s("destination-rule"), s("mesh-gateway"), s("circuit-breaker"), s("retry")],
  "data-platform": [s("object-storage"), s("rdbms"), s("message-queue"), s("job-scheduler"), s("dashboard")],
  serverless: [s("function"), s("event"), s("message-queue"), s("object-storage"), s("autoscaler")],
  "multi-cluster": [s("cluster"), s("node-pool"), s("config-center"), s("registry"), s("edge-node")],
}, CLOUD_TEMPLATES.map((template) => template.slug), CLOUD_COMPONENTS.map((component) => component.slug));
