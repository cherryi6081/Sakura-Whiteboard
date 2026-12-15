import { describe, expect, it } from "vitest";
import {
  MAX_SCENE_DPR,
  MAX_SCENE_PIXELS,
  MSAA_DPR_LIMIT,
  sceneAntialias,
  scenePixelRatio,
} from "./pixelRatio";

const pixels = (w: number, h: number, dpr: number) => w * h * dpr * dpr;

describe("首页 WebGL 像素预算", () => {
  it("低密度屏不降档：DPR1 的 1440×900 仍是 1", () => {
    expect(scenePixelRatio(1440, 900, 1)).toBe(1);
  });

  it("设备像素比不超过 2", () => {
    expect(scenePixelRatio(800, 600, 3)).toBe(MAX_SCENE_DPR);
    expect(scenePixelRatio(800, 600, 3, Infinity)).toBe(MAX_SCENE_DPR);
  });

  it("1440×900 / DPR2 按面积压到预算内（约 1.57，不再是 2880×1800）", () => {
    const dpr = scenePixelRatio(1440, 900, 2);
    expect(dpr).toBeLessThan(2);
    expect(dpr).toBeCloseTo(Math.sqrt(MAX_SCENE_PIXELS / (1440 * 900)), 6);
    expect(pixels(1440, 900, dpr)).toBeLessThanOrEqual(MAX_SCENE_PIXELS + 1);
  });

  it("超宽视口同样收口：1920×1080 / DPR2 的像素数落在预算内", () => {
    const dpr = scenePixelRatio(1920, 1080, 2);
    expect(pixels(1920, 1080, dpr)).toBeLessThanOrEqual(MAX_SCENE_PIXELS + 1);
  });

  it("小视口保持原 DPR：390×844 / DPR2 仍是 2", () => {
    expect(scenePixelRatio(390, 844, 2)).toBe(2);
  });

  it("不会降到 1 以下：4K / DPR1 宁可不省也不比 CSS 像素更糊", () => {
    expect(scenePixelRatio(3840, 2160, 1)).toBe(1);
  });

  it("非法尺寸/DPR 有确定兜底", () => {
    expect(scenePixelRatio(0, 0, 2)).toBe(2);
    expect(scenePixelRatio(1440, 900, 0)).toBe(1);
    expect(scenePixelRatio(1440, 900, Number.NaN)).toBe(1);
    expect(scenePixelRatio(1440, 900, 2, 0)).toBe(2);
  });
});

describe("MSAA 策略", () => {
  it("低密度屏保留抗锯齿", () => {
    expect(sceneAntialias(1)).toBe(true);
  });

  it("达到阈值后关掉 MSAA（省下成倍的 color/depth 样本）", () => {
    expect(sceneAntialias(MSAA_DPR_LIMIT)).toBe(false);
    expect(sceneAntialias(2)).toBe(false);
  });
});
