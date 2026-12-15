/**
 * 首页三块全屏 WebGL canvas 共用的像素比预算。
 *
 * 为什么需要预算：主场景、丹顶鹤、三维樱花枝各占一块铺满视口的 canvas。
 * 1440×900 / DPR2 时每块 2880×1800 ≈ 5.18M 设备像素，三块合计 15.5M px/帧；
 * 主 canvas 与鹤 canvas 还都开着 MSAA（color/depth 各 4 份样本），单帧缓冲
 * 合计可到三四百 MB。集显、共享显存的虚拟机或低端独显会先丢 WebGL 上下文，
 * 再进一步把 GPU 进程 / 标签页拖崩 —— 页面仍停在 webgl 模式，山体等 SVG 层
 * 已被 CSS 隐藏，于是只剩一层失效 canvas 与夜间反白文字（表现为“重影”）。
 *
 * 做法：给单块 canvas 一个设备像素上限，超出就按面积等比降 DPR；
 * 高 DPR 下再关掉 MSAA（>=1.5 DPR 时边缘本身已有 1.5 个设备像素，
 * MSAA 的观感收益很小，却要成倍显存与填充率）。DPR 仍以 2 为上限。
 */

/** 单块 canvas 的设备像素上限：约等于 1600×2000，三块合计 < 9.6M px/帧 */
export const MAX_SCENE_PIXELS = 3_200_000;
/** 设备像素比的硬上限，与改动前的行为一致 */
export const MAX_SCENE_DPR = 2;
/** 达到这个有效 DPR 就不再开 MSAA：再叠加超采样收益很低 */
export const MSAA_DPR_LIMIT = 1.5;

/**
 * 计算单块 canvas 的有效像素比。
 *
 * @param cssWidth 画布 CSS 宽度（必须 > 0，否则返回 1）
 * @param cssHeight 画布 CSS 高度
 * @param devicePixelRatio `window.devicePixelRatio`，非法值按 1 处理
 * @param maxPixels 单块 canvas 的设备像素上限
 */
export function scenePixelRatio(
  cssWidth: number,
  cssHeight: number,
  devicePixelRatio: number,
  maxPixels: number = MAX_SCENE_PIXELS,
): number {
  const dpr = Math.min(Math.max(devicePixelRatio || 1, 1), MAX_SCENE_DPR);
  const area = cssWidth * cssHeight;
  if (!(area > 0) || !(maxPixels > 0)) return dpr;
  if (area * dpr * dpr <= maxPixels) return dpr;
  // 低于 1 就回到 1×：宁可少省一点，也不让画面比 CSS 像素更糊
  return Math.max(1, Math.sqrt(maxPixels / area));
}

/** 有效 DPR 下是否值得开 MSAA（只在 1×/1.25× 这类低密度屏上开） */
export function sceneAntialias(effectiveDpr: number): boolean {
  return effectiveDpr < MSAA_DPR_LIMIT;
}
