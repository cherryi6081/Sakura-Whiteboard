import { TIER_OF, TIER_STYLE, treeRoot, type TreeId } from "./branchTiers";
import { CRANE_FLIGHT } from "./craneGeometry";
import { craneStageHeight, CRANE_VISUAL_TO_STAGE } from "./floatingPetals";
import {
  LEFT_FAR_TREE,
  LEFT_HIGH_TREE,
  LEFT_LOW_TREE,
  LEFT_TREE,
  RIGHT_FAR_TREE,
  RIGHT_HIGH_TREE,
  RIGHT_LOW_TREE,
  RIGHT_TREE,
  type Tree,
} from "./fujiBranches";
import { WIND_SWAY } from "./webgl/wind";
import { readStageLayout } from "./webgl/stage";

/**
 * 野鹤飞行高度的上限：**按樱花枝实际的枝尖位置推导**，不写死 vh / px。
 *
 * 为什么要单独一份：鹤的航路原本是一串写死的 vh（8…88），与枝条没有任何关系。
 * 视口一变，16:9 舞台（--stage-w / --stage-h）与鹤的百分比高度各自缩放，
 * 枝条顶部在屏幕上的高度与鹤能飞到的高度就对不上了 —— 宽屏、矮窗、竖屏都会出现
 * 「鹤飞到枝尖之上」。这里把两件事接起来：
 *
 *   1. `branchTops()`：把六组枝条 svg 的 CSS 盒（与 pages.css 一一对应）、
 *      preserveAspectRatio 的 meet 换算、`fujiBranches` 的枝段与花朵坐标合起来，
 *      算出每组枝**当前视口里**的最高点（含描边半宽、花朵外沿、三维分支的景深缩放
 *      与风摆上限）。桌面三维枝条与 SVG 枝条走同一份数据、同一套盒子，所以两种画法
 *      各算一次，按当前渲染分支取各自的值（三维枝以树干根点为锚做景深缩放，
 *      枝尖与 SVG 版差几个像素，这点差落在余量里）。
 *   2. `craneFlightFit()`：把鹤的航路按「最高点必须低于两侧枝顶 + 余量」压扁。
 *      只压缩竖直方向（横向穿越、俯仰角、透明度、振翅节奏一律不动），
 *      下沿（88vh，画面右下角外侧的起点）保持不动，所以整条轨迹仍然是同一条斜线，
 *      只是起伏变浅。
 *
 * 「两侧」的口径：左侧取左三组枝里最高的一枝、右侧取右三组里最高的一枝，
 * 鹤身最高点要同时低于这两条线 —— 也就是低于两侧树冠里较低的那一侧。
 * 更低的那些侧枝（中景低位丛）本来就在鹤身之下，不属于「不能超过」的树顶。
 */

/** 与 pages.css 的 `@media (max-width: 767px)` 同一个断点 */
export const BRANCH_MOBILE_BREAKPOINT = 767;

/** 鹤身与枝顶之间的余量：0.3 个鹤高（1440 端约 25px），足够看出「没有贴着枝尖飞」 */
export const CRANE_CLEARANCE_RATIO = 0.3;

/**
 * 振翅让翼尖越出静态包围盒的高度，按鹤高取比例。
 *
 * viewBox 240×130 里最靠上的墨羽在 y=7，两翼绕肩点转 roll + bend（CSS 端取两角之和，
 * 峰值 7.5° + 9.6°）时翼尖还能再抬高约 10 个局部单位 = 0.077 个鹤高。
 * 取 0.08 作为上界，鹤身最高点按「倾斜包围盒 + 起伏 + 振翅」三项之和算。
 */
export const CRANE_FLAP_HEADROOM = 0.08;

/** 上下起伏幅度（与 CSS `wb-crane-bob` 的 -2%、craneMesh 的 bobOffset 同一份数） */
export const CRANE_BOB_RATIO = 0.02;

export type BranchGroupId = "left" | "left-high" | "left-low" | "right" | "right-high" | "right-low";

export type BranchSide = "left" | "right";

/**
 * 一组枝条在 CSS 里的盒子：宽高都是舞台比例，竖直方向贴舞台顶或贴舞台底。
 * 与 pages.css 的 `.wb-scene__branch*` 规则逐项对应（`craneClearance.test.ts` 会读 CSS 校对）。
 */
type BoxRule = {
  /** 盒子宽 = width × --stage-w */
  width: number;
  /** 盒子高 = height × --stage-h */
  height: number;
  /** 贴顶：盒子顶边 = 舞台顶 + top × --stage-h */
  top?: number;
  /** 贴底：盒子底边 = 舞台底 − bottom × --stage-h */
  bottom?: number;
  /** preserveAspectRatio 的 y 对齐：min → 内容贴盒顶，max → 内容贴盒底 */
  alignY: "min" | "max";
};

type GroupSpec = {
  id: BranchGroupId;
  side: BranchSide;
  /** 该组 svg 的 viewBox 尺寸（枝条数据本身的局部坐标系） */
  viewBox: { width: number; height: number };
  /** 这组 svg 里画了哪几棵树（按 fujiBranches 的树 id 取景深缩放） */
  trees: readonly { tree: Tree; id: TreeId }[];
  desktop: BoxRule;
  mobile: BoxRule;
};

/**
 * 六组枝条的盒子。数值全部来自 pages.css：
 * 桌面 = `.wb-scene__branch` / `--left` / `--left-high` / `--left-low` / `--right-high` / `--right-low`；
 * 移动端 = `@media (max-width: 767px)` 里同名规则（只改宽高、高位丛的 top、低位丛的 bottom）。
 */
export const BRANCH_GROUPS: readonly GroupSpec[] = [
  {
    id: "left",
    side: "left",
    viewBox: { width: 520, height: 900 },
    trees: [
      { tree: LEFT_TREE, id: "l" },
      { tree: LEFT_FAR_TREE, id: "lf" },
    ],
    desktop: { width: 0.38, height: 0.78, bottom: 0.16, alignY: "max" },
    mobile: { width: 0.58, height: 0.72, bottom: 0.16, alignY: "max" },
  },
  {
    id: "right",
    side: "right",
    viewBox: { width: 520, height: 900 },
    trees: [
      { tree: RIGHT_TREE, id: "r" },
      { tree: RIGHT_FAR_TREE, id: "rf" },
    ],
    desktop: { width: 0.44, height: 0.8, top: 0.07, alignY: "min" },
    mobile: { width: 0.58, height: 0.72, top: 0.07, alignY: "min" },
  },
  {
    id: "left-high",
    side: "left",
    viewBox: { width: 360, height: 560 },
    trees: [{ tree: LEFT_HIGH_TREE, id: "lh" }],
    desktop: { width: 0.26, height: 0.26, top: 0.03, alignY: "min" },
    mobile: { width: 0.44, height: 0.22, top: 0.02, alignY: "min" },
  },
  {
    id: "left-low",
    side: "left",
    viewBox: { width: 360, height: 560 },
    trees: [{ tree: LEFT_LOW_TREE, id: "ll" }],
    desktop: { width: 0.3, height: 0.34, bottom: 0.33, alignY: "max" },
    mobile: { width: 0.48, height: 0.28, bottom: 0.36, alignY: "max" },
  },
  {
    id: "right-high",
    side: "right",
    viewBox: { width: 360, height: 560 },
    trees: [{ tree: RIGHT_HIGH_TREE, id: "rh" }],
    desktop: { width: 0.24, height: 0.3, top: 0.02, alignY: "min" },
    mobile: { width: 0.42, height: 0.24, top: 0.02, alignY: "min" },
  },
  {
    id: "right-low",
    side: "right",
    viewBox: { width: 360, height: 560 },
    trees: [{ tree: RIGHT_LOW_TREE, id: "rl" }],
    desktop: { width: 0.28, height: 0.3, bottom: 0.38, alignY: "max" },
    mobile: { width: 0.46, height: 0.26, bottom: 0.4, alignY: "max" },
  },
];

/**
 * 花朵外沿相对花心的高度（局部单位 / 花 size）。花瓣轮廓上端在 y = −1，
 * 整朵按 size 缩放，bud 还多 8%；取 1.1 作为上界。
 */
const BLOSSOM_TOP_RATIO = 1.1;

/** 每棵树局部坐标里的最高点：枝段端点（含描边半宽）与花的外沿取最小 */
function treeTopLocal(tree: Tree): number {
  let top = Infinity;
  for (const segment of tree.segments) {
    for (const point of segment.points) top = Math.min(top, point[1] - segment.width / 2);
  }
  for (const blossom of tree.blossoms) {
    top = Math.min(top, blossom.y - blossom.size * BLOSSOM_TOP_RATIO);
  }
  return top;
}

/** 同一棵树只算一次（八棵树的局部坐标是常量） */
const TREE_TOP_CACHE = new Map<Tree, number>();

function treeTop(tree: Tree): number {
  const cached = TREE_TOP_CACHE.get(tree);
  if (cached !== undefined) return cached;
  const top = treeTopLocal(tree);
  TREE_TOP_CACHE.set(tree, top);
  return top;
}

export type BranchTop = {
  id: BranchGroupId;
  side: BranchSide;
  /** SVG 分支里这组枝的最高点（视口 CSS px） */
  svgTopPx: number;
  /** 桌面 three.js 分支里这组枝的最高点（含景深缩放与风摆上限） */
  webglTopPx: number;
};

/** 两种画法共用同一份盒子换算：这里只把「盒子 + viewBox + 对齐」折成内容顶边与缩放 */
function contentTopPx(
  rule: BoxRule,
  viewBox: { width: number; height: number },
  stage: { top: number; stageH: number; stageW: number },
): { top: number; scale: number } {
  const boxW = rule.width * stage.stageW;
  const boxH = rule.height * stage.stageH;
  const boxTop =
    rule.top !== undefined
      ? stage.top + rule.top * stage.stageH
      : stage.top + stage.stageH - (rule.bottom ?? 0) * stage.stageH - boxH;
  const scale = Math.min(boxW / viewBox.width, boxH / viewBox.height);
  const contentH = viewBox.height * scale;
  const top = rule.alignY === "min" ? boxTop : boxTop + boxH - contentH;
  return { top, scale };
}

/**
 * 六组枝条当前视口里的最高点。`width` / `height` 是视口的 CSS px
 * （浏览器缩放在 CSS 里等价于视口变小，所以缩放不需要单独一条路径）。
 */
export function branchTops(width: number, height: number): BranchTop[] {
  const stage = readStageLayout(width, height);
  const mobile = width <= BRANCH_MOBILE_BREAKPOINT;
  // 三维枝的风摆上限：竖向最多 uWind.y 个舞台单位（柔度 ≤ 1）
  const swayPx = WIND_SWAY[1] * stage.scale;

  return BRANCH_GROUPS.map((group) => {
    const rule = mobile ? group.mobile : group.desktop;
    const { top, scale } = contentTopPx(rule, group.viewBox, stage);

    let svgTop = Infinity;
    let webglTop = Infinity;
    for (const { tree, id } of group.trees) {
      const localTop = treeTop(tree);
      const rootY = treeRoot(tree)[1];
      const depth = TIER_STYLE[TIER_OF[id]].scale;
      svgTop = Math.min(svgTop, top + localTop * scale);
      // 三维枝以树干根点为锚做景深缩放，枝尖因此与 SVG 版差几个像素
      webglTop = Math.min(webglTop, top + (rootY + (localTop - rootY) * depth) * scale - swayPx);
    }

    return { id: group.id, side: group.side, svgTopPx: svgTop, webglTopPx: webglTop };
  });
}

/** 一侧树冠的最高点（该侧最高的一枝） */
export function sideTopPx(width: number, height: number, side: BranchSide, mode: "svg" | "webgl"): number {
  const key = mode === "svg" ? "svgTopPx" : "webglTopPx";
  return Math.min(...branchTops(width, height).filter((group) => group.side === side).map((group) => group[key]));
}

export type CraneFlightFit = {
  /** 每帧的落点：x / rot / opacity / at 与设计航路完全一致，只有 y 被压过 */
  frames: readonly { at: number; x: number; y: number; rot: number; opacity: number }[];
  /** 每帧的中心 y（视口 CSS px） */
  yPx: readonly number[];
  /** 高度压缩系数：1 = 原航路，越小起伏越浅（下沿不动） */
  scale: number;
  /** 两侧树冠里较低的那个顶点（视口 CSS px） */
  branchTopPx: number;
  /** 鹤身与枝顶的余量（CSS px） */
  marginPx: number;
  /** 允许的鹤身最高点（CSS px） */
  limitTopPx: number;
  /** 压缩后鹤身实际最高点（CSS px），恒 ≥ limitTopPx */
  apexTopPx: number;
};

/** 鹤身中心到最高点的距离：倾斜包围盒半高 + 起伏 + 振翅余量 */
export function craneApexOffsetPx(width: number, height: number): number {
  const h = craneStageHeight(width, height);
  return h * (CRANE_VISUAL_TO_STAGE / 2 + CRANE_BOB_RATIO + CRANE_FLAP_HEADROOM);
}

/**
 * 把航路压到「鹤身最高点 ≤ 两侧枝顶 − 余量」。
 *
 * 映射是仿射的：y' = 下沿 − (下沿 − y) × k，下沿取设计航路的最低点（88vh）。
 * 所以横向穿越、关键帧的相对位置、俯仰角、透明度、时长都不变，只有竖直振幅被压。
 * k 由「压缩后最高点刚好落在允许的鹤身最高点上」反解；极端比例（竖屏，16:9 舞台
 * 缩成贴底一条）下 k 会很小、起伏接近于平飞 —— 这是「任何视口都不越过枝顶」的
 * 必然代价，宁可平飞也不越线。
 */
export function craneFlightFit(width: number, height: number, mode: "svg" | "webgl"): CraneFlightFit {
  const minY = Math.min(...CRANE_FLIGHT.map((frame) => frame.y));
  const maxY = Math.max(...CRANE_FLIGHT.map((frame) => frame.y));

  const leftTop = sideTopPx(width, height, "left", mode);
  const rightTop = sideTopPx(width, height, "right", mode);
  const branchTopPx = Math.max(leftTop, rightTop);
  const marginPx = craneStageHeight(width, height) * CRANE_CLEARANCE_RATIO;
  const limitTopPx = branchTopPx + marginPx;

  const apexOffset = craneApexOffsetPx(width, height);
  // 鹤心允许到的最低位置（y 向下）：再高就顶到枝顶了
  const centerLimit = limitTopPx + apexOffset;
  const bottomPx = (maxY / 100) * height;
  const topPx = (minY / 100) * height;
  const span = bottomPx - topPx;

  // k = 1 时最高点就在设计位置；枝条压得越低，k 越小
  const scale = span > 0 ? Math.min(1, Math.max(0, (bottomPx - centerLimit) / span)) : 0;

  const frames = CRANE_FLIGHT.map((frame) => ({
    at: frame.at,
    x: frame.x,
    y: +(maxY - (maxY - frame.y) * scale).toFixed(4),
    rot: frame.rot,
    opacity: frame.opacity,
  }));
  const yPx = frames.map((frame) => (frame.y / 100) * height);
  const apexTopPx = Math.min(...yPx) - apexOffset;

  return { frames, yPx, scale, branchTopPx, marginPx, limitTopPx, apexTopPx };
}

/** 每帧落点的 CSS 自定义属性名：pages.css 的关键帧只读这些变量 */
export function craneFlightVar(index: number): string {
  return `--crane-fly-y-${index}`;
}

/**
 * 把压缩后的落点写进场景的 CSS 变量（十二个）。只写 y：x / 角度 / 透明度仍在 CSS 关键帧里，
 * 无 JS 时变量缺失，关键帧里的 fallback 就是改造前的原航路 —— 行为不会突然坏掉。
 * 只在挂载与 resize 时写，逐帧不碰 DOM。
 */
export function mountCraneFlight(root: HTMLElement, mode: "svg" | "webgl"): () => void {
  if (typeof window === "undefined") return () => {};

  let frame = 0;
  const apply = () => {
    frame = 0;
    const fit = craneFlightFit(root.clientWidth || window.innerWidth, root.clientHeight || window.innerHeight, mode);
    for (let i = 0; i < fit.yPx.length; i += 1) {
      root.style.setProperty(craneFlightVar(i), `${fit.yPx[i].toFixed(2)}px`);
    }
  };

  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(apply);
  };

  apply();
  window.addEventListener("resize", schedule);
  return () => {
    window.removeEventListener("resize", schedule);
    if (frame) cancelAnimationFrame(frame);
    // 变量留在节点上：换渲染模式时 effect 会立刻重写一遍，
    // 若在这里删掉，下一帧会短暂落回关键帧 fallback（8…88vh）而跳一下。
  };
}
