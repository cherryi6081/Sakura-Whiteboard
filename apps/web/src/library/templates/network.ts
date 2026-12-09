/** 网络与机房拓扑：6 张整图 + 56 个通用线框元件（不含厂商图标） */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, type GlyphSpec } from "./kit";

/* ---------------- 整图模板 ---------------- */

function campus(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.campus", p);
  const net = d.ellipse(20, 18, 76, 48, { fill: "head", text: "互联网", size: 10 });
  const fw = d.box(140, 24, 92, 36, { fill: "accent", text: "边界防火墙", size: 10 });
  d.arrow([[96, 42], [140, 42]], { start: net, end: fw, head: "arrow", sw: 1.5 });
  const core = d.box(280, 20, 140, 44, { fill: "head", text: "核心交换机（双机）", size: 10 });
  d.arrow([[232, 42], [280, 42]], { start: fw, end: core, head: "arrow", sw: 1.5 });
  const svc = d.box(470, 20, 120, 44, { fill: "wash", text: "服务器区", size: 10 });
  d.arrow([[420, 42], [470, 42]], { start: core, end: svc, head: "arrow", sw: 1.5 });
  ["办公接入", "生产接入", "无线接入"].forEach((name, i) => {
    const x = 150 + i * 150;
    const sw = d.box(x, 140, 120, 42, { fill: "head", text: name, size: 10 });
    d.arrow([[350, 64], [x + 60, 140]], { start: core, end: sw, head: "arrow", sw: 1.5 });
    d.box(x + 18, 230, 84, 34, { round: true, text: "终端", size: 9, stroke: "muted" });
    d.arrow([[x + 60, 182], [x + 60, 230]], { start: sw, head: "arrow", sw: 1.2 });
  });
  d.box(20, 292, 570, 26, { dash: true, sw: 1, stroke: "faint", text: "VLAN 分区 · 双上行 · 关键链路冗余", size: 9, color: "muted" });
  return d.els;
}

function dc(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.dc", p);
  d.box(20, 20, 560, 320, { dash: true, sw: 1, stroke: "faint" });
  d.text(40, 34, "机房 A 区", { size: 10, color: "muted", align: "left" });
  const spine = d.box(210, 40, 180, 34, { fill: "accent", text: "Spine 交换", size: 10 });
  const leaf = [80, 230, 380].map((x, i) => {
    const id = d.box(x, 120, 140, 38, { fill: "head", text: `Leaf-${i + 1}`, size: 10 });
    d.arrow([[x + 70, 120], [300, 74]], { start: id, end: spine, head: "arrow", sw: 1.2 });
    return id;
  });
  [120, 280, 440].forEach((x) => {
    d.unit(() => {
      d.box(x - 34, 190, 68, 80, { fill: "head" });
      for (let y = 200; y < 264; y += 12) d.box(x - 26, y, 52, 8, { fill: "wash", sw: 1 });
    });
    d.text(x, 282, "服务器机柜", { size: 8, color: "muted" });
  });
  d.arrow([[150, 158], [120, 190]], { start: leaf[0], head: "arrow", sw: 1.1 });
  d.arrow([[300, 158], [280, 190]], { start: leaf[1], head: "arrow", sw: 1.1 });
  d.arrow([[450, 158], [440, 190]], { start: leaf[2], head: "arrow", sw: 1.1 });
  d.box(480, 190, 90, 50, { fill: "wash", text: "SAN 存储", size: 9 });
  d.box(480, 252, 90, 50, { fill: "wash", text: "UPS / PDU", size: 9 });
  d.line([[450, 140], [480, 200]], { sw: 1, dash: true, stroke: "muted" });
  return d.els;
}

function wan(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.wan", p);
  const hq = d.box(30, 120, 130, 60, { fill: "head", text: "总部\nSD-WAN", size: 10 });
  const cloud = d.ellipse(250, 100, 150, 100, { fill: "head", text: "运营商 / 云骨干", size: 10 });
  const branch1 = d.box(470, 40, 120, 50, { fill: "wash", text: "分支 A", size: 10 });
  const branch2 = d.box(470, 150, 120, 50, { fill: "wash", text: "分支 B", size: 10 });
  const branch3 = d.box(470, 260, 120, 50, { fill: "wash", text: "分支 C", size: 10 });
  [branch1, branch2, branch3].forEach((id, i) => {
    d.arrow([[400, 150], [470, 65 + i * 110]], { start: cloud, end: id, head: "arrow", sw: 1.5 });
  });
  d.arrow([[160, 150], [250, 150]], { start: hq, end: cloud, head: "arrow", sw: 1.5 });
  d.text(95, 200, "主线路 + 4G/5G 备份", { size: 8, color: "muted" });
  d.box(30, 220, 130, 44, { fill: "wash", text: "专线 / 互联网", size: 9 });
  d.arrow([[95, 220], [95, 180]], { head: "arrow", sw: 1.2 });
  d.box(250, 300, 150, 26, { dash: true, sw: 1, stroke: "faint", text: "加密隧道 · 动态选路", size: 8, color: "muted" });
  return d.els;
}

function wireless(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.wireless", p);
  d.box(40, 40, 480, 270, { fill: "head", stroke: "muted", sw: 1.5 });
  d.text(280, 24, "办公楼层平面", { size: 10, color: "muted" });
  const aps = [
    [130, 110], [300, 100], [450, 130], [180, 230], [370, 240],
  ];
  aps.forEach(([x, y], i) => {
    d.ellipse(x - 34, y - 34, 68, 68, { dash: true, sw: 1, stroke: "faint" });
    d.box(x - 16, y - 6, 32, 14, { round: true, fill: "accent", stroke: "accent", sw: 1 });
    d.text(x, y + 24, `AP-${i + 1}`, { size: 8, color: "muted" });
  });
  const ac = d.box(560, 100, 100, 44, { fill: "wash", text: "无线控制器", size: 9 });
  aps.forEach(([x, y]) => d.arrow([[560, 122], [x + 16, y]], { start: ac, head: "arrow", sw: 1 }));
  d.box(40, 330, 620, 26, { dash: true, sw: 1, stroke: "faint", text: "信号覆盖按区域设计，AP 位置与信道需现场勘测", size: 8, color: "muted" });
  return d.els;
}

function zones(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.zones", p);
  d.box(20, 20, 620, 320, { stroke: "ink", sw: 2 });
  d.text(32, 36, "安全域划分", { size: 10, align: "left" });
  d.box(40, 60, 250, 110, { dash: true, fill: "wash", stroke: "muted", text: "办公区\n信任域", size: 10 });
  d.box(40, 200, 250, 110, { dash: true, fill: "wash", stroke: "muted", text: "生产区\n受控域", size: 10 });
  d.box(340, 60, 270, 110, { dash: true, fill: "head", stroke: "muted", text: "DMZ\n对外服务", size: 10 });
  d.box(340, 200, 270, 110, { dash: true, fill: "head", stroke: "muted", text: "管理区\n运维域", size: 10 });
  d.line([[290, 60], [290, 310]], { sw: 2, stroke: "accent" });
  d.text(290, 330, "防火墙 / 访问控制策略", { size: 8, color: "accent" });
  d.arrow([[165, 170], [165, 200]], { head: "arrow", sw: 1.2, stroke: "muted" });
  d.arrow([[475, 170], [475, 200]], { head: "arrow", sw: 1.2, stroke: "muted" });
  return d.els;
}

function rackLayout(p: Palette): Skeleton[] {
  const d = new Pen("sakura.net.rack", p);
  d.box(30, 20, 180, 330, { fill: "head", sw: 2 });
  d.text(120, 36, "42U 机柜", { size: 10 });
  const units = [
    ["光配线架", 12], ["核心交换", 12], ["接入交换", 10], ["防火墙", 10],
    ["应用服务器", 20], ["数据库服务器", 20], ["存储扩展", 14], ["UPS", 12],
  ];
  let y = 52;
  for (const [name, u] of units as Array<[string, number]>) {
    d.box(44, y, 152, u * 2.6, { fill: name === "防火墙" ? "accent" : "wash", sw: 1, text: name, size: 8 });
    y += u * 2.6 + 5;
  }
  d.text(320, 80, "配电：双路 UPS + PDU", { size: 9, align: "left", color: "muted" });
  d.text(320, 110, "走线：上走线桥架 / 下走线", { size: 9, align: "left", color: "muted" });
  d.text(320, 140, "制冷：冷热通道分离", { size: 9, align: "left", color: "muted" });
  d.box(300, 180, 300, 120, { dash: true, sw: 1, stroke: "faint" });
  d.text(450, 240, "机柜正面布置示意", { size: 9, color: "faint" });
  return d.els;
}

export const NET_TEMPLATES: Template[] = [
  { slug: "campus-lan", cat: "net", prio: "P0", name: "企业园区网拓扑", build: campus },
  { slug: "dc-topology", cat: "net", prio: "P0", name: "机房网络拓扑", build: dc },
  { slug: "wan", cat: "net", prio: "P0", name: "广域网与分支", build: wan },
  { slug: "wireless", cat: "net", prio: "P0", name: "无线覆盖示意", build: wireless },
  { slug: "security-zone", cat: "net", prio: "P0", name: "安全域划分", build: zones },
  { slug: "rack-layout", cat: "net", prio: "P0", name: "机柜布置图", build: rackLayout },
];

/* ---------------- 元件 ---------------- */

const SPECS: GlyphSpec[] = [
  { slug: "core-router", name: "核心路由器", kind: "router" },
  { slug: "edge-router", name: "边缘路由器", kind: "router" },
  { slug: "l3-switch", name: "三层交换机", kind: "switch" },
  { slug: "access-switch", name: "接入交换机", kind: "switch" },
  { slug: "agg-switch", name: "汇聚交换机", kind: "switch" },
  { slug: "poe-switch", name: "PoE 交换机", kind: "switch" },
  { slug: "firewall", name: "防火墙", kind: "firewall" },
  { slug: "ngfw", name: "下一代防火墙", kind: "firewall" },
  { slug: "waf", name: "WAF", kind: "shield" },
  { slug: "load-balancer", name: "负载均衡", kind: "balancer" },
  { slug: "wireless-controller", name: "无线控制器", kind: "ap" },
  { slug: "ap-indoor", name: "室内 AP", kind: "ap" },
  { slug: "ap-outdoor", name: "室外 AP", kind: "ap" },
  { slug: "vpn-gateway", name: "VPN 网关", kind: "vpn" },
  { slug: "ips", name: "IPS", kind: "ids" },
  { slug: "ids", name: "IDS", kind: "ids" },
  { slug: "behavior", name: "上网行为管理", kind: "box" },
  { slug: "aaa-server", name: "认证服务器", kind: "server" },
  { slug: "dhcp-server", name: "DHCP 服务器", kind: "server" },
  { slug: "dns-server", name: "DNS 服务器", kind: "server" },
  { slug: "web-server", name: "Web 服务器", kind: "server" },
  { slug: "app-server", name: "应用服务器", kind: "server" },
  { slug: "db-server", name: "数据库服务器", kind: "server" },
  { slug: "storage-array", name: "存储阵列", kind: "storage" },
  { slug: "san-switch", name: "SAN 交换机", kind: "switch" },
  { slug: "backup-appliance", name: "备份一体机", kind: "storage" },
  { slug: "ups", name: "UPS 电源", kind: "box" },
  { slug: "pdu", name: "PDU 配电", kind: "box" },
  { slug: "cabinet", name: "网络机柜", kind: "rack" },
  { slug: "patch-panel", name: "配线架", kind: "box" },
  { slug: "fiber-box", name: "光纤终端盒", kind: "box" },
  { slug: "copper-panel", name: "铜缆配线架", kind: "box" },
  { slug: "cloud-line", name: "云专线", kind: "cloud" },
  { slug: "internet", name: "互联网", kind: "cloud" },
  { slug: "5g-access", name: "5G 接入", kind: "wave" },
  { slug: "sdwan", name: "SD-WAN 网关", kind: "gateway" },
  { slug: "zone-dmz", name: "DMZ 安全域", kind: "shield" },
  { slug: "zone-office", name: "办公安全域", kind: "box" },
  { slug: "zone-prod", name: "生产安全域", kind: "box" },
  { slug: "zone-guest", name: "访客安全域", kind: "box" },
  { slug: "zone-ops", name: "运维管理域", kind: "box" },
  { slug: "ssid", name: "无线 SSID", kind: "wave" },
  { slug: "optical-module", name: "光模块", kind: "box" },
  { slug: "patch-cord", name: "跳线", kind: "box" },
  { slug: "probe", name: "网络探针", kind: "ids" },
  { slug: "flow-analyzer", name: "流量分析", kind: "chart" },
  { slug: "audit-log", name: "日志审计", kind: "log" },
  { slug: "bastion", name: "堡垒机", kind: "lock" },
  { slug: "pc", name: "办公终端", kind: "browser" },
  { slug: "printer", name: "网络打印机", kind: "appliance" },
  { slug: "ip-phone", name: "IP 电话", kind: "phone" },
  { slug: "camera", name: "网络摄像头", kind: "appliance" },
  { slug: "video-storage", name: "视频存储", kind: "storage" },
  { slug: "access-control", name: "门禁控制器", kind: "id" },
  { slug: "roaming", name: "无线漫游", kind: "wave" },
  { slug: "traffic-node", name: "流量节点", kind: "nodes" },
];

export const NET_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-net-${spec.slug}`,
  cat: "net",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.net.el-net-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-net-${slug}`;

export const NET_MAP = ensureCoverage({
  "campus-lan": [s("internet"), s("ngfw"), s("core-router"), s("l3-switch"), s("access-switch"), s("poe-switch"), s("wireless-controller"), s("ap-indoor"), s("pc"), s("printer")],
  "dc-topology": [s("core-router"), s("l3-switch"), s("access-switch"), s("app-server"), s("db-server"), s("storage-array"), s("san-switch"), s("ups"), s("cabinet")],
  wan: [s("edge-router"), s("sdwan"), s("vpn-gateway"), s("cloud-line"), s("internet"), s("5g-access"), s("traffic-node")],
  wireless: [s("wireless-controller"), s("ap-indoor"), s("ap-outdoor"), s("ssid"), s("roaming"), s("poe-switch")],
  "security-zone": [s("firewall"), s("ngfw"), s("waf"), s("ids"), s("ips"), s("zone-dmz"), s("zone-office"), s("zone-prod"), s("zone-guest"), s("zone-ops")],
  "rack-layout": [s("cabinet"), s("patch-panel"), s("fiber-box"), s("ups"), s("pdu"), s("core-router"), s("access-switch")],
}, NET_TEMPLATES.map((template) => template.slug), NET_COMPONENTS.map((component) => component.slug));
