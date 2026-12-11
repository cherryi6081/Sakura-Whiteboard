import type { Tree, Vec } from "./fujiBranches";

/**
 * 枝条的分层（近 / 中 / 高 / 远）与它带来的「景深」。
 *
 * 三维枝条只有一根相机，没有真实的前后位移，景深靠三件事表达：
 *   1. 以树干根部为锚的极小比例缩放 —— 近枝略放大、远枝略缩小，
 *      入画点（根部）不动，所以枝干伸进画面的位置与原来完全一致；
 *   2. 颜色向雾色混 —— 远的枝被空气压淡，与 SVG 版 0.48 / 0.62 / 0.88 的
 *      整组透明度读出同一种前后关系；
 *   3. 圆柱着色（见 branches.ts 的片元着色器）—— 枝干从「描边」变成有体积的管。
 *
 * 枝上的花共享同一份缩放与雾色，否则花会从枝上漂开。
 */

export type TreeId = "r" | "l" | "rf" | "lf" | "lh" | "ll" | "rh" | "rl";

export type Tier = "near" | "mid" | "high" | "far";

export type TierStyle = {
  /** 以根部为锚的缩放，1 = 原尺寸 */
  scale: number;
  /** 向雾色混合的比例：远景被空气压淡 */
  haze: number;
  /** SVG 里整组用浅木色（背景枝 / 高位丛） */
  softOnly: boolean;
};

export const TIER_STYLE: Record<Tier, TierStyle> = {
  // 前景主树：最实、最暗，略微放大，读起来离相机最近
  near: { scale: 1.016, haze: 0, softOnly: false },
  // 中景独立丛：只比前景淡一点（对应 SVG 的 0.88 整组透明度）
  mid: { scale: 1.008, haze: 0.12, softOnly: false },
  // 高位丛：更细更淡（混色量按"浅枝叠在浅天空上"的观感调到与 SVG 的 0.48 一致）
  high: { scale: 0.994, haze: 0.2, softOnly: true },
  // 主树里的背景枯枝：最远，压得最淡
  far: { scale: 0.978, haze: 0.24, softOnly: true },
};

export const TIER_OF: Record<TreeId, Tier> = {
  r: "near",
  l: "near",
  rf: "far",
  lf: "far",
  lh: "high",
  rh: "high",
  ll: "mid",
  rl: "mid",
};

/** 树干根点：景深缩放的锚点，也是风摆的零点 */
export function treeRoot(tree: Tree): Vec {
  return tree.segments[0].points[0];
}

/** 以根部为锚缩放一个局部点 */
export function scaleAboutRoot(root: Vec, p: Vec, k: number): Vec {
  return [root[0] + (p[0] - root[0]) * k, root[1] + (p[1] - root[1]) * k];
}
