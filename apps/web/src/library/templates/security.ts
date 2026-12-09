/** 安全与合规：6 张体系图 + 58 个元件（不使用任何机构徽标） */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec } from "./kit";

function scene(slug: string, title: string, nodes: Parameters<typeof panelTemplate>[3], links: Array<[number, number]>, notes: string[]): Template {
  return { slug, cat: "sec", prio: "P1", name: title, build: (p: Palette) => panelTemplate(p, `sakura.sec.${slug}`, title, nodes, links, notes) };
}

export const SEC_TEMPLATES: Template[] = [
  scene("zero-trust", "零信任架构", [
    { label: "用户 / 设备", x: 40, y: 45 }, { label: "身份认证", x: 200, y: 45, fill: "accent" },
    { label: "策略决策", x: 360, y: 45 }, { label: "零信任网关", x: 520, y: 45 },
    { label: "终端基线", x: 40, y: 150, fill: "wash" }, { label: "持续验证", x: 200, y: 150 },
    { label: "应用 / 数据", x: 360, y: 150 }, { label: "审计日志", x: 520, y: 150, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 6], [4, 1], [2, 5], [6, 7]], ["默认拒绝、最小权限、持续验证。"]),
  scene("soc", "安全运营中心", [
    { label: "多源日志", x: 40, y: 45 }, { label: "SIEM 聚合", x: 200, y: 45, fill: "accent" },
    { label: "关联分析", x: 360, y: 45 }, { label: "告警分级", x: 520, y: 45 },
    { label: "威胁情报", x: 40, y: 150, fill: "wash" }, { label: "SOAR 编排", x: 200, y: 150 },
    { label: "事件工单", x: 360, y: 150 }, { label: "复盘改进", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [4, 2], [3, 5], [5, 6], [6, 7]], ["标注告警 SLA、升级路径与值班机制。"]),
  scene("iam", "身份与权限", [
    { label: "用户目录", x: 40, y: 45 }, { label: "单点登录", x: 200, y: 45, fill: "accent" },
    { label: "多因素认证", x: 360, y: 45 }, { label: "角色 / 权限", x: 520, y: 45 },
    { label: "特权账号", x: 40, y: 150, fill: "wash" }, { label: "访问审批", x: 200, y: 150 },
    { label: "会话审计", x: 360, y: 150 }, { label: "定期复核", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [4, 3], [3, 5], [5, 6], [6, 7]], ["标注账号生命周期、最小权限与离职回收。"]),
  scene("segmentation", "网络分区与微隔离", [
    { label: "办公区", x: 40, y: 45, fill: "wash" }, { label: "DMZ", x: 200, y: 45 },
    { label: "生产区", x: 360, y: 45 }, { label: "管理区", x: 520, y: 45, fill: "wash" },
    { label: "边界防火墙", x: 40, y: 150, fill: "accent" }, { label: "微隔离策略", x: 200, y: 150 },
    { label: "东西向流量", x: 360, y: 150 }, { label: "流量审计", x: 520, y: 150 },
  ], [[0, 4], [1, 4], [2, 4], [3, 4], [4, 5], [5, 6], [6, 7]], ["标注区域间访问矩阵与默认拒绝策略。"]),
  scene("incident", "应急响应", [
    { label: "监测发现", x: 40, y: 45 }, { label: "初步研判", x: 200, y: 45, fill: "accent" },
    { label: "遏制隔离", x: 360, y: 45 }, { label: "清除恢复", x: 520, y: 45 },
    { label: "取证分析", x: 40, y: 150, fill: "wash" }, { label: "通知上报", x: 200, y: 150 },
    { label: "复盘整改", x: 360, y: 150 }, { label: "演练优化", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5], [3, 6], [6, 7]], ["标注响应时限、联系人矩阵与取证保全要求。"]),
  scene("compliance", "合规矩阵", [
    { label: "制度要求", x: 40, y: 45 }, { label: "控制项", x: 200, y: 45, fill: "accent" },
    { label: "责任部门", x: 360, y: 45 }, { label: "证据材料", x: 520, y: 45 },
    { label: "风险评估", x: 40, y: 150, fill: "wash" }, { label: "整改计划", x: 200, y: 150 },
    { label: "内部审计", x: 360, y: 150 }, { label: "管理评审", x: 520, y: 150 },
  ], [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [6, 7]], ["只列通用控制项，不复制任何认证机构徽标或标识。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "user", name: "用户", kind: "person" }, { slug: "role", name: "角色", kind: "id" },
  { slug: "permission", name: "权限", kind: "lock" }, { slug: "policy", name: "策略", kind: "doc" },
  { slug: "token", name: "令牌", kind: "id" }, { slug: "sso", name: "单点登录", kind: "gateway" },
  { slug: "mfa", name: "多因素认证", kind: "phone" }, { slug: "directory", name: "目录服务", kind: "storage" },
  { slug: "privileged", name: "特权账号", kind: "lock" }, { slug: "session", name: "会话", kind: "stream" },
  { slug: "firewall", name: "防火墙", kind: "firewall" }, { slug: "waf", name: "WAF", kind: "shield" },
  { slug: "ips", name: "IPS", kind: "ids" }, { slug: "vpn", name: "VPN", kind: "vpn" },
  { slug: "zt-gateway", name: "零信任网关", kind: "gateway" }, { slug: "micro-seg", name: "微隔离", kind: "mesh" },
  { slug: "proxy", name: "安全代理", kind: "gateway" }, { slug: "bastion", name: "堡垒机", kind: "lock" },
  { slug: "mail-gateway", name: "邮件网关", kind: "doc" }, { slug: "ddos", name: "抗 DDoS", kind: "shield" },
  { slug: "endpoint", name: "终端", kind: "browser" }, { slug: "server", name: "服务器", kind: "server" },
  { slug: "container", name: "容器", kind: "container" }, { slug: "mobile", name: "移动设备", kind: "phone" },
  { slug: "edr", name: "EDR", kind: "shield" }, { slug: "antivirus", name: "杀毒", kind: "shield" },
  { slug: "patch", name: "补丁", kind: "gear" }, { slug: "baseline", name: "基线", kind: "doc" },
  { slug: "vulnerability", name: "漏洞", kind: "alert" }, { slug: "asset", name: "资产", kind: "box" },
  { slug: "data-class", name: "数据分类", kind: "stack" }, { slug: "encryption", name: "加密", kind: "lock" },
  { slug: "masking", name: "脱敏", kind: "filter" }, { slug: "key", name: "密钥", kind: "lock" },
  { slug: "certificate", name: "证书", kind: "doc" }, { slug: "backup", name: "备份", kind: "storage" },
  { slug: "dlp", name: "DLP", kind: "shield" }, { slug: "audit-log", name: "审计日志", kind: "log" },
  { slug: "watermark", name: "水印", kind: "doc" }, { slug: "destruction", name: "销毁", kind: "filter" },
  { slug: "alert", name: "告警", kind: "alert" }, { slug: "incident", name: "事件", kind: "alert" },
  { slug: "ticket", name: "工单", kind: "doc" }, { slug: "threat-intel", name: "威胁情报", kind: "cloud" },
  { slug: "siem", name: "SIEM", kind: "log" }, { slug: "soar", name: "SOAR", kind: "gear" },
  { slug: "sandbox", name: "沙箱", kind: "container" }, { slug: "forensics", name: "取证", kind: "filter" },
  { slug: "drill", name: "演练", kind: "pipeline" }, { slug: "metric", name: "安全指标", kind: "chart" },
  { slug: "mlps", name: "等级保护", kind: "shield" }, { slug: "privacy", name: "隐私", kind: "person" },
  { slug: "risk", name: "风险评估", kind: "chart" }, { slug: "vendor", name: "供应商", kind: "building" },
  { slug: "bcm", name: "业务连续性", kind: "gear" }, { slug: "dr", name: "灾备", kind: "storage" },
  { slug: "training", name: "培训", kind: "person" }, { slug: "report", name: "报告", kind: "doc" },
];

export const SEC_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-sec-${spec.slug}`,
  cat: "sec",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.sec.el-sec-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-sec-${slug}`;

export const SEC_MAP = ensureCoverage({
  "zero-trust": [s("user"), s("mfa"), s("policy"), s("zt-gateway"), s("endpoint"), s("audit-log")],
  soc: [s("siem"), s("soar"), s("threat-intel"), s("alert"), s("incident"), s("ticket")],
  iam: [s("directory"), s("sso"), s("mfa"), s("role"), s("permission"), s("privileged")],
  segmentation: [s("firewall"), s("micro-seg"), s("proxy"), s("vpn"), s("audit-log")],
  incident: [s("alert"), s("incident"), s("forensics"), s("sandbox"), s("drill"), s("report")],
  compliance: [s("policy"), s("risk"), s("audit-log"), s("vendor"), s("bcm"), s("report")],
}, SEC_TEMPLATES.map((template) => template.slug), SEC_COMPONENTS.map((component) => component.slug));
