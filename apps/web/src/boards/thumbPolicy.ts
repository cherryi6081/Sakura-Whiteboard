/**
 * 首帧缩略图规则（纯函数）：拍多大、怎么取景、什么时候拍、怎么判断要不要重拍。
 * 与 IndexedDB / Excalidraw 解耦，便于在 Node 里单测。
 *
 * - 尺寸：最长边 640px（卡片缩略图约 320–337 CSS px，2x 屏正好一档），
 *   WebP q0.8，常见板书 8–30KB，远小于 wb-cache 里已有的元素缓存。
 * - 取景：以**内容包围盒**为中心，四周留统一边距，再按 16:10 补齐；
 *   不再沿用进板时的 scroll/zoom，否则用户当时平移到哪，卡片就偏到哪。
 * - 重拍判定：元素数量 + 版本号之和 + 最大 updated 组成的指纹；
 *   任何元素被增删改，Excalidraw 都会抬高 version/updated，指纹随之变化。
 *   指纹带取景版本号，改取景算法后历史快照会在下次进板时自动重拍。
 * - 空板不拍：没有可看的板书，卡片继续用线稿占位，避免存一张纯白图。
 */

export const THUMB_MAX_EDGE = 640;
export const THUMB_MIME = "image/webp";
export const THUMB_QUALITY = 0.8;

/** 输出图与卡片都是 16:10；换比例时改这里即可，取景与栅格化都跟着走 */
export const THUMB_ASPECT = 16 / 10;
/** 内容包围盒四周至少留出「内容长边 × 8%」的白边，再按比例补齐 */
export const THUMB_PADDING_RATIO = 0.08;

/**
 * 指纹版本：取景算法变更时 +1。旧快照的指纹没有这个前缀，
 * `shouldCapture` 会判定为不一致，于是下次进板自动重拍并覆盖旧图。
 */
const SIGNATURE_VERSION = "v2";

export type ThumbFrame = { x: number; y: number; width: number; height: number };

/**
 * 由内容包围盒推导取景框：内容中心 = 取景框中心，四周留白不小于
 * `max(内容宽, 高) × paddingRatio`，最后按目标比例向短边补全。
 * 退化内容（宽或高为 0、坐标非有限值）返回 null。
 */
export function centeredThumbFrame(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  aspect: number = THUMB_ASPECT,
  paddingRatio: number = THUMB_PADDING_RATIO,
): ThumbFrame | null {
  if (![minX, minY, maxX, maxY].every(Number.isFinite)) return null;
  const contentWidth = maxX - minX;
  const contentHeight = maxY - minY;
  if (!(contentWidth > 0) || !(contentHeight > 0)) return null;

  const padding = Math.max(contentWidth, contentHeight) * paddingRatio;
  let width = contentWidth + padding * 2;
  let height = contentHeight + padding * 2;
  if (width / height > aspect) height = width / aspect;
  else width = height * aspect;

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  return { x: centerX - width / 2, y: centerY - height / 2, width, height };
}

export type ThumbElement = {
  id?: string;
  version?: number;
  updated?: number;
  isDeleted?: boolean;
};

export function liveElements<T extends ThumbElement>(elements: readonly T[]): T[] {
  return elements.filter((element) => element.isDeleted !== true);
}

export function thumbSignature(elements: readonly ThumbElement[]): string {
  const live = liveElements(elements);
  if (live.length === 0) return "";

  let versionSum = 0;
  let maxUpdated = 0;
  for (const element of live) {
    versionSum += Number.isFinite(element.version) ? Number(element.version) : 0;
    maxUpdated = Math.max(maxUpdated, Number.isFinite(element.updated) ? Number(element.updated) : 0);
  }
  return `${SIGNATURE_VERSION}:${live.length}:${versionSum}:${maxUpdated}`;
}

/**
 * 已有快照且指纹一致 → 跳过（同一块板反复进出不重拍）；
 * 指纹变了（内容有改动）或还没有快照 → 拍。
 */
export function shouldCapture(
  previous: { signature: string } | null | undefined,
  signature: string,
): boolean {
  if (!signature) return false;
  if (!previous) return true;
  return previous.signature !== signature;
}
