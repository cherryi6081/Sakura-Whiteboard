/**
 * 包详情 / 封面格共用的内容包围盒归一化。
 *
 * 同时跑在页面主线程和 fitThumb.worker 里，所以只用 createImageBitmap /
 * OffscreenCanvas（没有时退回 DOM canvas），不碰 IndexedDB 和 React。
 */

export type FitFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type FitResult = {
  blob: Blob;
  /** 动图切回原始大图时使用的取景 */
  frame: FitFrame;
};

/** 归一化后内容长边占格子的比例（80%–85% 之间取中） */
const CONTENT_FILL = 0.84;
/** 两个方向都基本贴边时没有透明留白可裁，保持原样等比包含 */
const TRIM_MIN = 0.97;
/** 防止低分辨率小图被放大到失真：内容长边最多按原始像素的 3 倍显示 */
const MAX_UPSCALE = 3;
/** 估算格子在屏幕上的边长（9 列网格的常见宽度，仅用于放大上限） */
const REF_CELL = 140;
const ALPHA_MIN = 8;
/** 扫 alpha 时的最长边：小线稿也够精确，读取像素不至于太慢 */
const SCAN_MAX = 192;

type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;
type AnyCtx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

function createCanvas(width: number, height: number): { canvas: AnyCanvas; ctx: AnyCtx } | null {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    return ctx ? { canvas, ctx } : null;
  }
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  return ctx ? { canvas, ctx } : null;
}

async function canvasToBlob(canvas: AnyCanvas): Promise<Blob | null> {
  if ("convertToBlob" in canvas) {
    return canvas.convertToBlob({ type: "image/webp", quality: 0.9 }).catch(() => null);
  }
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/webp", 0.9);
  });
}

/** 扫 alpha 找内容包围盒并生成正方形归一化缩略图；内容满幅时返回 null。 */
export async function bakeFitThumb(blob: Blob, size: number): Promise<FitResult | null> {
  const bitmap = await createImageBitmap(blob);
  try {
    const iw = bitmap.width;
    const ih = bitmap.height;
    if (!iw || !ih) return null;

    const scale = Math.min(1, SCAN_MAX / Math.max(iw, ih));
    const sw = Math.max(1, Math.round(iw * scale));
    const sh = Math.max(1, Math.round(ih * scale));
    const scan = createCanvas(sw, sh);
    if (!scan) return null;
    scan.ctx.drawImage(bitmap, 0, 0, sw, sh);
    const pixels = scan.ctx.getImageData(0, 0, sw, sh).data;
    // 用 32 位视图扫 alpha，比逐字节访问快一个量级
    const words = new Uint32Array(pixels.buffer);
    let minX = sw;
    let minY = sh;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < sh; y += 1) {
      const row = y * sw;
      for (let x = 0; x < sw; x += 1) {
        if (words[row + x] >>> 24 > ALPHA_MIN) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;

    const bx = minX / sw;
    const by = minY / sh;
    const bw = (maxX - minX + 1) / sw;
    const bh = (maxY - minY + 1) / sh;
    // 满幅出血（背景/纸张/文字版式）：没有留白可归一化，保持原样。
    if (bw >= TRIM_MIN && bh >= TRIM_MIN) return null;

    const sx = bx * iw;
    const sy = by * ih;
    const cw = bw * iw;
    const ch = bh * ih;
    const contentLong = Math.max(cw, ch);
    // 内容太小的图不无限放大，否则线稿/水印会糊成一片。
    const fill = Math.min(CONTENT_FILL, (MAX_UPSCALE * contentLong) / REF_CELL);
    const drawScale = (fill * size) / contentLong;
    const dw = cw * drawScale;
    const dh = ch * drawScale;

    const out = createCanvas(size, size);
    if (!out) return null;
    out.ctx.imageSmoothingQuality = "high";
    out.ctx.drawImage(bitmap, sx, sy, cw, ch, (size - dw) / 2, (size - dh) / 2, dw, dh);
    const baked = await canvasToBlob(out.canvas);
    if (!baked || baked.size === 0) return null;

    // 动图切回原始大图时，用同样的比例把内容放到格子中央。
    const rw = (fill * iw) / contentLong;
    const rh = (fill * ih) / contentLong;
    return {
      blob: baked,
      frame: {
        left: Number((((1 - bw * rw) / 2 - bx * rw) * 100).toFixed(3)),
        top: Number((((1 - bh * rh) / 2 - by * rh) * 100).toFixed(3)),
        width: Number((rw * 100).toFixed(3)),
        height: Number((rh * 100).toFixed(3)),
      },
    };
  } finally {
    bitmap.close?.();
  }
}
