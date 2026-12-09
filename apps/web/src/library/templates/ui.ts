/** UI 产品原型：8 张界面骨架 + 80 个可编辑控件元件 */
import { Pen } from "../draw";
import type { Palette } from "../spec";
import type { Component } from "../components";
import type { Template } from "./index";
import { ensureCoverage, glyph, panelTemplate, type GlyphSpec } from "./kit";

function scene(slug: string, title: string, nodes: Parameters<typeof panelTemplate>[3], links: Array<[number, number]>, notes: string[]): Template {
  return { slug, cat: "ui", prio: "P1", name: title, build: (p: Palette) => panelTemplate(p, `sakura.ui.${slug}`, title, nodes, links, notes, { w: 400, h: 420 }) };
}

export const UI_TEMPLATES: Template[] = [
  scene("mobile-home", "移动端首页", [
    { label: "状态栏", x: 20, y: 20, w: 360, h: 26, fill: "wash" },
    { label: "搜索框", x: 20, y: 58, w: 360, h: 40 },
    { label: "Banner 轮播", x: 20, y: 110, w: 360, h: 90, fill: "accent" },
    { label: "快捷入口", x: 20, y: 212, w: 170, h: 70 }, { label: "推荐卡片", x: 210, y: 212, w: 170, h: 70 },
    { label: "内容列表", x: 20, y: 294, w: 360, h: 70 },
    { label: "底部标签栏", x: 20, y: 376, w: 360, h: 34, fill: "wash" },
  ], [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6]], ["移动端 375 宽基准；安全区与底部手势区单独标注。"]),
  scene("login", "登录注册", [
    { label: "品牌区", x: 20, y: 20, w: 360, h: 80, fill: "accent" },
    { label: "手机号 / 邮箱", x: 20, y: 120, w: 360, h: 42 },
    { label: "验证码", x: 20, y: 174, w: 230, h: 42 }, { label: "获取验证码", x: 262, y: 174, w: 118, h: 42, fill: "wash" },
    { label: "主按钮", x: 20, y: 236, w: 360, h: 46, fill: "accent" },
    { label: "第三方登录", x: 20, y: 302, w: 360, h: 40, fill: "wash" },
    { label: "协议勾选", x: 20, y: 360, w: 360, h: 30, dash: true },
  ], [[1, 4], [2, 3], [4, 5], [4, 6]], ["标注校验规则、错误态与协议版本。"]),
  scene("product-detail", "商品详情", [
    { label: "主图 / 视频", x: 20, y: 20, w: 360, h: 150, fill: "wash" },
    { label: "价格与标题", x: 20, y: 182, w: 360, h: 60 },
    { label: "规格选择", x: 20, y: 254, w: 360, h: 44, fill: "wash" },
    { label: "服务说明", x: 20, y: 310, w: 360, h: 40, dash: true },
    { label: "底部操作栏", x: 20, y: 364, w: 360, h: 44, fill: "accent" },
  ], [[0, 1], [1, 2], [2, 3], [3, 4]], ["标注库存、优惠、售后与加购状态。"]),
  scene("checkout", "购物车结算", [
    { label: "收货地址", x: 20, y: 20, w: 360, h: 50, fill: "wash" },
    { label: "商品清单", x: 20, y: 82, w: 360, h: 100 },
    { label: "优惠券", x: 20, y: 194, w: 360, h: 40 },
    { label: "配送方式", x: 20, y: 246, w: 360, h: 40 },
    { label: "金额明细", x: 20, y: 298, w: 360, h: 60, fill: "wash" },
    { label: "提交订单", x: 20, y: 370, w: 360, h: 46, fill: "accent" },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], ["标注运费、优惠分摊与支付倒计时。"]),
  scene("profile", "个人中心", [
    { label: "头像 / 昵称", x: 20, y: 20, w: 360, h: 80, fill: "accent" },
    { label: "订单状态", x: 20, y: 112, w: 360, h: 60 },
    { label: "常用功能", x: 20, y: 184, w: 360, h: 70 },
    { label: "设置列表", x: 20, y: 266, w: 360, h: 80, fill: "wash" },
    { label: "退出登录", x: 20, y: 358, w: 360, h: 40, dash: true },
  ], [[0, 1], [1, 2], [2, 3], [3, 4]], ["标注会员等级、消息红点与隐私入口。"]),
  scene("dashboard", "数据看板", [
    { label: "筛选器", x: 20, y: 20, w: 560, h: 40, fill: "wash" },
    { label: "核心指标", x: 20, y: 74, w: 170, h: 70, fill: "accent" }, { label: "趋势图", x: 210, y: 74, w: 370, h: 70 },
    { label: "分布图", x: 20, y: 158, w: 270, h: 100 }, { label: "排行榜", x: 310, y: 158, w: 270, h: 100 },
    { label: "明细表", x: 20, y: 272, w: 560, h: 90 },
  ], [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5]], ["标注指标口径、刷新频率与空数据状态。"]),
  scene("admin-list", "后台列表", [
    { label: "页头 / 面包屑", x: 20, y: 20, w: 560, h: 36, fill: "wash" },
    { label: "筛选与搜索", x: 20, y: 68, w: 560, h: 40 },
    { label: "批量操作", x: 20, y: 120, w: 560, h: 34, fill: "wash" },
    { label: "数据表格", x: 20, y: 166, w: 560, h: 150 },
    { label: "分页", x: 20, y: 328, w: 560, h: 32 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4]], ["标注列宽、排序、行选择与权限控制。"]),
  scene("empty-guide", "空状态与引导", [
    { label: "插画 / 图标", x: 20, y: 40, w: 360, h: 120, fill: "wash" },
    { label: "标题说明", x: 20, y: 180, w: 360, h: 60 },
    { label: "主行动按钮", x: 20, y: 254, w: 360, h: 46, fill: "accent" },
    { label: "辅助链接", x: 20, y: 312, w: 360, h: 30, dash: true },
    { label: "步骤提示", x: 20, y: 354, w: 360, h: 50 },
  ], [[0, 1], [1, 2], [1, 3], [2, 4]], ["标注空状态文案、权限不足与网络异常三种变体。"]),
];

const SPECS: GlyphSpec[] = [
  { slug: "button-primary", name: "主按钮", kind: "button" }, { slug: "button-secondary", name: "次按钮", kind: "round" },
  { slug: "button-text", name: "文字按钮", kind: "box" }, { slug: "button-icon", name: "图标按钮", kind: "circle" },
  { slug: "input", name: "输入框", kind: "box" }, { slug: "search", name: "搜索框", kind: "browser" },
  { slug: "select", name: "下拉选择", kind: "box" }, { slug: "checkbox", name: "复选框", kind: "box" },
  { slug: "radio", name: "单选框", kind: "circle" }, { slug: "switch", name: "开关", kind: "box" },
  { slug: "slider", name: "滑块", kind: "stream" }, { slug: "stepper", name: "步进器", kind: "box" },
  { slug: "tag", name: "标签", kind: "round" }, { slug: "badge", name: "徽标", kind: "circle" },
  { slug: "tooltip", name: "提示", kind: "box" }, { slug: "breadcrumb", name: "面包屑", kind: "stream" },
  { slug: "pagination", name: "分页", kind: "box" }, { slug: "progress", name: "进度条", kind: "chart" },
  { slug: "loading", name: "加载", kind: "gear" }, { slug: "avatar-group", name: "头像组", kind: "nodes" },
  { slug: "navbar", name: "顶部导航", kind: "browser" }, { slug: "tabbar", name: "底部标签栏", kind: "box" },
  { slug: "sidebar", name: "侧边栏", kind: "cabinet" }, { slug: "hamburger", name: "汉堡菜单", kind: "box" },
  { slug: "tabs", name: "标签页", kind: "box" }, { slug: "segmented", name: "分段控制", kind: "box" },
  { slug: "steps", name: "步骤条", kind: "stream" }, { slug: "back", name: "返回按钮", kind: "circle" },
  { slug: "fab", name: "悬浮按钮", kind: "circle" }, { slug: "drawer", name: "抽屉", kind: "box" },
  { slug: "modal", name: "弹窗", kind: "box" }, { slug: "popover", name: "气泡菜单", kind: "box" },
  { slug: "card", name: "卡片", kind: "box" }, { slug: "list-item", name: "列表项", kind: "box" },
  { slug: "table", name: "表格", kind: "box" }, { slug: "avatar", name: "头像", kind: "circle" },
  { slug: "image", name: "图片", kind: "box" }, { slug: "video", name: "视频封面", kind: "browser" },
  { slug: "carousel", name: "轮播", kind: "stream" }, { slug: "accordion", name: "折叠面板", kind: "box" },
  { slug: "timeline", name: "时间线", kind: "stream" }, { slug: "comment", name: "评论", kind: "box" },
  { slug: "rating", name: "评分", kind: "chart" }, { slug: "price", name: "价格", kind: "box" },
  { slug: "coupon", name: "优惠券", kind: "doc" }, { slug: "notice", name: "公告", kind: "alert" },
  { slug: "form", name: "表单", kind: "doc" }, { slug: "form-row", name: "表单行", kind: "box" },
  { slug: "date-picker", name: "日期选择", kind: "box" }, { slug: "time-picker", name: "时间选择", kind: "circle" },
  { slug: "region-picker", name: "地区选择", kind: "box" }, { slug: "file-upload", name: "文件上传", kind: "doc" },
  { slug: "image-upload", name: "图片上传", kind: "box" }, { slug: "captcha", name: "验证码", kind: "box" },
  { slug: "password", name: "密码框", kind: "lock" }, { slug: "editor", name: "富文本", kind: "doc" },
  { slug: "autocomplete", name: "自动完成", kind: "box" }, { slug: "validation", name: "表单校验", kind: "alert" },
  { slug: "line-chart", name: "折线图", kind: "chart" }, { slug: "bar-chart", name: "柱状图", kind: "chart" },
  { slug: "pie-chart", name: "饼图", kind: "chart" }, { slug: "donut-chart", name: "环形图", kind: "chart" },
  { slug: "area-chart", name: "面积图", kind: "chart" }, { slug: "scatter-chart", name: "散点图", kind: "chart" },
  { slug: "radar-chart", name: "雷达图", kind: "chart" }, { slug: "heatmap", name: "热力图", kind: "chart" },
  { slug: "funnel-chart", name: "漏斗图", kind: "chart" }, { slug: "gauge", name: "仪表盘", kind: "chart" },
  { slug: "page", name: "页面容器", kind: "browser" }, { slug: "grid", name: "栅格", kind: "box" },
  { slug: "columns", name: "分栏", kind: "box" }, { slug: "card-grid", name: "卡片网格", kind: "box" },
  { slug: "sticky-bar", name: "吸顶栏", kind: "box" }, { slug: "safe-area", name: "安全区", kind: "box" },
  { slug: "empty-state", name: "空状态", kind: "doc" }, { slug: "skeleton", name: "骨架屏", kind: "box" },
  { slug: "error-page", name: "错误页", kind: "alert" }, { slug: "onboarding", name: "引导页", kind: "phone" },
  { slug: "action-bar", name: "底部操作栏", kind: "box" }, { slug: "support", name: "悬浮客服", kind: "circle" },
];

export const UI_COMPONENTS: Component[] = SPECS.map((spec) => ({
  slug: `el-ui-${spec.slug}`,
  cat: "ui",
  name: spec.name,
  build: (p) => {
    const d = new Pen(`sakura.ui.el-ui-${spec.slug}`, p);
    glyph(d, spec.kind, spec.name, spec.w, spec.h);
    return d.els;
  },
}));

const s = (slug: string) => `el-ui-${slug}`;

export const UI_MAP = ensureCoverage({
  "mobile-home": [s("search"), s("carousel"), s("card"), s("tabbar"), s("badge"), s("list-item")],
  login: [s("input"), s("captcha"), s("button-primary"), s("checkbox"), s("button-text")],
  "product-detail": [s("carousel"), s("price"), s("tag"), s("action-bar"), s("coupon")],
  checkout: [s("list-item"), s("coupon"), s("price"), s("button-primary"), s("notice")],
  profile: [s("avatar"), s("list-item"), s("badge"), s("button-text"), s("form-row")],
  dashboard: [s("line-chart"), s("bar-chart"), s("pie-chart"), s("table"), s("date-picker"), s("gauge")],
  "admin-list": [s("navbar"), s("search"), s("table"), s("pagination"), s("breadcrumb"), s("checkbox")],
  "empty-guide": [s("empty-state"), s("button-primary"), s("steps"), s("notice"), s("onboarding")],
}, UI_TEMPLATES.map((template) => template.slug), UI_COMPONENTS.map((component) => component.slug));
