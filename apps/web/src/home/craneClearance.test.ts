import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BRANCH_GROUPS,
  BRANCH_MOBILE_BREAKPOINT,
  CRANE_BOB_RATIO,
  CRANE_CLEARANCE_RATIO,
  CRANE_FLAP_HEADROOM,
  branchTops,
  craneApexOffsetPx,
  craneFlightFit,
  craneFlightVar,
  sideTopPx,
} from "./craneClearance";
import { CRANE_FLIGHT } from "./craneGeometry";
import { craneStageHeight, CRANE_VISUAL_TO_STAGE } from "./floatingPetals";

const CSS = readFileSync(fileURLToPath(new URL("../styles/pages.css", import.meta.url)), "utf8");

/** 从 CSS 里截出某个选择器的第一条规则体 */
function ruleOf(selector: string): string {
  const start = CSS.indexOf(`${selector} {`);
  expect(start, `缺少规则 ${selector}`).toBeGreaterThan(-1);
  return CSS.slice(start, CSS.indexOf("}", start));
}

/** 截出 @media 块（含嵌套花括号） */
function mediaBlock(query: string): string {
  const marker = `@media ${query} {`;
  const start = CSS.indexOf(marker);
  expect(start, `缺少 ${marker}`).toBeGreaterThan(-1);
  let depth = 0;
  for (let i = start + marker.length - 1; i < CSS.length; i += 1) {
    if (CSS[i] === "{") depth += 1;
    else if (CSS[i] === "}") {
      depth -= 1;
      if (depth === 0) return CSS.slice(start, i + 1);
    }
  }
  throw new Error(`${marker} 没有闭合`);
}

/** 规则里的 `prop: calc(... * 0.44)` / `prop: 12px` 取系数 */
function numberAfter(block: string, prop: string): number | undefined {
  const calc = new RegExp(`${prop}:\\s*calc\\([^;]*?\\*\\s*([\\d.]+)\\)`).exec(block);
  if (calc) return +calc[1];
  const plain = new RegExp(`${prop}:\\s*([\\d.]+)px`).exec(block);
  return plain ? +plain[1] / 100 : undefined;
}

/** CSS 的 @keyframes 里是否出现某段写法 */
function keyframeContains(name: string, needle: string): boolean {
  const start = CSS.indexOf(`@keyframes ${name} {`);
  expect(start, `缺少 @keyframes ${name}`).toBeGreaterThan(-1);
  const block = CSS.slice(start, CSS.indexOf("\n}", start));
  return block.includes(needle);
}

/** 视口矩阵：7 个视口 × 浏览器 80% / 100% / 125% / 150% 缩放 */
const VIEWPORTS: ReadonlyArray<[number, number]> = [
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
  [1440, 600],
];
const ZOOMS = [0.8, 1, 1.25, 1.5] as const;

/**
 * 浏览器缩放不改物理排版，只是把 CSS 视口按 zoom 缩小（100dvw / 100dvh 变成更少的 CSS px），
 * 所以「窗口 w×h、缩放 z」等价于「CSS 视口 w/z × h/z」—— 矩阵用后者跑，28 个组合全覆盖。
 */
const MATRIX = VIEWPORTS.flatMap(([w, h]) =>
  ZOOMS.map((zoom) => ({ zoom, vw: Math.round(w / zoom), vh: Math.round(h / zoom) })),
);

describe("樱花枝顶部：盒子换算与 pages.css 同步", () => {
  it("六组枝条的宽高与贴边比例与桌面规则逐项一致", () => {
    for (const group of BRANCH_GROUPS) {
      // 右侧主枝只有裸 .wb-scene__branch，其余各有修饰类
      const selector = group.id === "right" ? ".wb-scene__branch" : `.wb-scene__branch--${group.id}`;
      const block = ruleOf(selector);
      expect(numberAfter(block, "width"), `${group.id} width`).toBeCloseTo(group.desktop.width, 4);
      expect(numberAfter(block, "height"), `${group.id} height`).toBeCloseTo(group.desktop.height, 4);
      expect(numberAfter(block, "top"), `${group.id} top`).toBe(group.desktop.top);
      expect(numberAfter(block, "bottom"), `${group.id} bottom`).toBe(group.desktop.bottom);
    }
  });

  it("窄屏（≤767px）的宽高与贴边比例与移动端媒体查询一致", () => {
    const mobile = mediaBlock("(max-width: 767px)");
    for (const group of BRANCH_GROUPS) {
      // 主枝走通用的 .wb-scene__branch，其余走各自的修饰类
      const selector = group.id === "left" || group.id === "right" ? ".wb-scene__branch" : `.wb-scene__branch--${group.id}`;
      const start = mobile.indexOf(`${selector} {`);
      expect(start, `窄屏缺少 ${selector}`).toBeGreaterThan(-1);
      const block = mobile.slice(start, mobile.indexOf("}", start));
      expect(numberAfter(block, "width"), `${group.id} 窄屏 width`).toBeCloseTo(group.mobile.width, 4);
      expect(numberAfter(block, "height"), `${group.id} 窄屏 height`).toBeCloseTo(group.mobile.height, 4);
      // 窄屏没写 top / bottom 的组沿用桌面值
      if (block.includes("top:")) expect(numberAfter(block, "top"), `${group.id} 窄屏 top`).toBe(group.mobile.top);
      if (block.includes("bottom:")) expect(numberAfter(block, "bottom"), `${group.id} 窄屏 bottom`).toBe(group.mobile.bottom);
    }
    expect(BRANCH_MOBILE_BREAKPOINT).toBe(767);
  });
});

describe("鹤身最高点的口径", () => {
  it("倾斜包围盒半高 + 起伏 + 振翅余量，与 CSS 里的数一一对应", () => {
    expect(CRANE_VISUAL_TO_STAGE).toBeCloseTo(
      Math.cos((13 * Math.PI) / 180) + 1.8462 * Math.sin((13 * Math.PI) / 180),
      3,
    );
    // 起伏幅度在 CSS 里是 -2% 鹤高（calc(var(--crane-h) * -0.02)）
    expect(keyframeContains("wb-crane-bob", "* -0.02")).toBe(true);
    expect(CRANE_BOB_RATIO).toBe(0.02);
    // roll 7.5° + bend 9.6° 时翼尖最多再抬 10 个局部单位 = 0.077 个鹤高，取 0.08
    expect(CRANE_FLAP_HEADROOM).toBeGreaterThan(10 / 130);
    expect(craneApexOffsetPx(1440, 900)).toBeCloseTo(
      82.8 * (CRANE_VISUAL_TO_STAGE / 2 + CRANE_BOB_RATIO + CRANE_FLAP_HEADROOM),
      6,
    );
  });

  it("余量是鹤高的 0.3 倍（1440×900 约 25px）", () => {
    expect(craneStageHeight(1440, 900)).toBeCloseTo(82.8, 6);
    expect(CRANE_CLEARANCE_RATIO).toBe(0.3);
  });
});

describe("野鹤航路：最高点必须低于两侧枝条顶部", () => {
  it("7 视口 × 4 缩放（28 组）× 两种画法全部满足：鹤顶 ≥ 枝顶 + 余量", () => {
    const rows: string[] = [];
    for (const { zoom, vw, vh } of MATRIX) {
      for (const mode of ["svg", "webgl"] as const) {
        const fit = craneFlightFit(vw, vh, mode);
        const left = sideTopPx(vw, vh, "left", mode);
        const right = sideTopPx(vw, vh, "right", mode);
        rows.push(
          [
            `${vw}x${vh}@${zoom}`,
            mode.padEnd(5),
            `枝顶 L${left.toFixed(1)} R${right.toFixed(1)}`,
            `上限 ${fit.limitTopPx.toFixed(1)}`,
            `鹤顶 ${fit.apexTopPx.toFixed(1)}`,
            `余量 ${(fit.apexTopPx - fit.branchTopPx).toFixed(1)}`,
            `k=${fit.scale.toFixed(3)}`,
          ].join(" "),
        );
        // y 向下：鹤身最高点（更小的 y）必须落在允许线（更大的 y）之下
        expect(fit.apexTopPx, `${vw}x${vh}@${zoom} ${mode} 鹤顶越过枝顶`).toBeGreaterThanOrEqual(fit.limitTopPx - 0.01);
        // 余量必须可感知：至少 0.3 个鹤高（允许取整误差）
        expect(fit.apexTopPx - fit.branchTopPx).toBeGreaterThanOrEqual(
          craneStageHeight(vw, vh) * CRANE_CLEARANCE_RATIO - 0.02,
        );
      }
    }
    console.info("[crane-clearance]\n" + rows.join("\n"));
  });

  it("水平航路、俯仰角、透明度、时长都不动，只压竖直振幅", () => {
    for (const { vw, vh } of MATRIX) {
      const fit = craneFlightFit(vw, vh, "svg");
      expect(fit.frames.map((f) => f.x)).toEqual(CRANE_FLIGHT.map((f) => f.x));
      expect(fit.frames.map((f) => f.rot)).toEqual(CRANE_FLIGHT.map((f) => f.rot));
      expect(fit.frames.map((f) => f.opacity)).toEqual(CRANE_FLIGHT.map((f) => f.opacity));
      expect(fit.frames.map((f) => f.at)).toEqual(CRANE_FLIGHT.map((f) => f.at));
      // 压缩是仿射的：下沿（88vh）不动，其余按 k 等比收向它
      const maxY = Math.max(...CRANE_FLIGHT.map((f) => f.y));
      expect(fit.frames[0].y).toBeCloseTo(maxY, 6);
      expect(fit.scale).toBeGreaterThanOrEqual(0);
      expect(fit.scale).toBeLessThanOrEqual(1);
      // 航路仍然单调上升（可见段 0–80% 一路向左上，不回摆；100% 是关键帧回位，不参与）
      for (let i = 1; i < fit.frames.length - 1; i += 1) {
        expect(fit.frames[i].y).toBeLessThanOrEqual(fit.frames[i - 1].y + 1e-9);
      }
    }
  });

  it("两侧口径：每侧取最高的一枝，再取两侧里较低的那个树顶", () => {
    const tops = branchTops(1440, 900);
    const left = Math.min(...tops.filter((t) => t.side === "left").map((t) => t.svgTopPx));
    const right = Math.min(...tops.filter((t) => t.side === "right").map((t) => t.svgTopPx));
    expect(sideTopPx(1440, 900, "left", "svg")).toBeCloseTo(left, 6);
    expect(sideTopPx(1440, 900, "right", "svg")).toBeCloseTo(right, 6);
    expect(craneFlightFit(1440, 900, "svg").branchTopPx).toBeCloseTo(Math.max(left, right), 6);
  });

  it("CSS 关键帧只读高度变量，fallback 就是改造前的原航路", () => {
    const start = CSS.indexOf("@keyframes wb-crane-flight {");
    expect(start).toBeGreaterThan(-1);
    const block = CSS.slice(start, CSS.indexOf("\n}", start));
    const frames = Array.from(block.matchAll(/(\d+)%\s*\{([^}]*)\}/g)).map((match) => match[2]);
    expect(frames).toHaveLength(CRANE_FLIGHT.length);
    CRANE_FLIGHT.forEach((frame, index) => {
      expect(frames[index]).toContain(`var(${craneFlightVar(index)}, ${frame.y}vh)`);
      expect(frames[index]).toContain(`translate3d(${frame.x}vw,`);
      expect(frames[index]).toContain(`rotate(${frame.rot}deg)`);
    });
  });
});
