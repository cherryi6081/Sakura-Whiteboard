import { readStageLayout } from "./stage";

/**
 * 六棵枝的局部坐标 → 舞台坐标。
 *
 * 三维枝条与枝上的花都必须落在原来的位置上，而每棵枝在 CSS 里用不同的宽高
 * 与 preserveAspectRatio 摆放（窄屏还会整体放大）。所以两种画法共用同一份换算：
 * 读枝条 svg 的 CTM，再用 `readStageLayout` 折回虚拟舞台 1600×900。
 *
 * 桌面 WebGL 分支里这些 svg 只剩一个空壳（内部不再画任何节点），作用就是
 * 提供这份布局 —— CSS 改了枝条的盒子，两种画法一起跟着走，不会各写一套坐标。
 * 只在 resize / 首次挂载时算，逐帧不碰 DOM。
 */

export const BRANCH_IDS = ["left-high", "left-low", "right-high", "right-low", "left", "right"] as const;

export type BranchId = (typeof BRANCH_IDS)[number];

export type BranchXform = {
  /** 局部单位 → 舞台单位 */
  scale: number;
  /** 局部原点在舞台里的偏移（已扣掉画布偏移与舞台留白） */
  tx: number;
  ty: number;
};

export function readBranchXforms(
  root: ParentNode | null,
  canvas: HTMLCanvasElement,
): Map<BranchId, BranchXform> {
  const stage = readStageLayout(canvas.clientWidth, canvas.clientHeight);
  const rect = canvas.getBoundingClientRect();
  const out = new Map<BranchId, BranchXform>();
  for (const id of BRANCH_IDS) {
    const svg = root?.querySelector<SVGSVGElement>(`[data-branch="${id}"]`);
    const ctm = svg?.getScreenCTM();
    if (!ctm) continue;
    out.set(id, {
      scale: Math.hypot(ctm.a, ctm.b) / stage.scale,
      tx: (ctm.e - rect.left - stage.left) / stage.scale,
      ty: (ctm.f - rect.top - stage.top) / stage.scale,
    });
  }
  return out;
}
