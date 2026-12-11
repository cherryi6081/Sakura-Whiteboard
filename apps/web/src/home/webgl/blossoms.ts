import * as THREE from "three";
import {
  LEFT_FAR_TREE,
  LEFT_HIGH_TREE,
  LEFT_LOW_TREE,
  LEFT_TREE,
  RIGHT_FAR_TREE,
  RIGHT_HIGH_TREE,
  RIGHT_LOW_TREE,
  RIGHT_TREE,
  type Blossom,
  type Tree,
} from "../fujiBranches";
import { TIER_OF, TIER_STYLE, scaleAboutRoot, treeRoot, type TreeId } from "../branchTiers";
import { flexAt, flexSpans } from "../branchFlex";
import {
  STAGE_PROJECT_GLSL,
  applyStageProjection,
  stageProjectionUniforms,
} from "./stage";
import { readBranchXforms, type BranchId } from "./branchLayout";
import { WIND_GLSL, WIND_SWAY, treePhase } from "./wind";
import type { Palette } from "./palette";

/**
 * 樱花枝上的花朵 / 花苞的 WebGL 图层（第四块透明 canvas，z-index 2、DOM 排在枝条之后）。
 *
 * 为什么和 `petals.ts` 用同一套手法：花是"长在枝上"的静止物体，位置不该由 CPU 每帧推。
 * 所以每片花瓣 / 花苞 / 花萼 / 花蕊都只是一个四边形实例，形状来自启动时烘好的
 * 有向距离图集（4 格：花瓣、花苞、花萼、椭圆），片元只做一次纹理采样 + fwidth 抗锯齿。
 * 整层一次 draw call，主线程每帧只写一个 uTime —— 和落瓣粒子、山体倒影一样，
 * 动态全在着色器里，不产生每帧的 JS 循环。
 *
 * 动效克制到什么程度：整朵花 ±2.2% 的呼吸、±0.8° 的摇曳、不到 0.6 舞台单位的横向漂移、
 * 亮度 ±3% / 不透明度 ±4% 的微光，相位按黄金比逐朵错开。单朵花在 1440 宽下只有
 * 10 px 左右，再大就成了"抖"，会抢走山体与鹤的主体地位。
 *
 * 和三维枝条的关系（branches.ts）：两者共用同一份 `branchLayout` 换算、同一份
 * `branchTiers` 景深缩放、同一段 `wind` 风摆 GLSL。花心在枝段中心线上，柔度按
 * 段内弧长比例取，所以枝条怎么被缩放、怎么被风吹，花都跟着走 —— 桌面端整棵树
 * （枝干 + 花）是同一套变换。
 *
 * 落位为什么要在 resize 时反算：花朵坐标是枝条 svg 的局部坐标（520×900 / 360×560），
 * 每棵枝在 CSS 里用不同的宽高与 preserveAspectRatio 摆放，窄屏还会整体放大。
 * 枝条 svg 在 WebGL 模式下只剩一个空的布局锚点，这里读它的 CTM 把局部点折回
 * 虚拟舞台 1600×900 —— 与山体、鹤、落瓣共用同一套舞台，任何宽高比下都与枝干严丝合缝。
 * 只在 resize / 首次挂载时算一次，逐帧不再碰 DOM。
 */

const DEG = Math.PI / 180;
/** 距离图覆盖的形状空间半宽：比轮廓大 12%，给边缘抗锯齿留一圈余量 */
const QUAD_HALF = 1.12;
/** 单格像素数；4 格拼成 128×128 图集。花在屏上只有 10 px 左右，64 已足够，再大只是拖慢启动烘焙 */
const CELL = 64;
const ATLAS = CELL * 2;

/** 图集格号：顺序与 bakeMask 的 shapes 一一对应 */
const CELL_PETAL = 0;
const CELL_BUD = 1;
const CELL_CALYX = 2;
const CELL_OVAL = 3;

/**
 * 形状路径与 FujiScene.tsx 的 PETAL_PATH / BUD_PATH / CALYX_PATH 完全一致：
 * 花是同一朵花，只是换了个画法。改路径必须两处同步，否则 svg 分支与 webgl 分支会长得不一样。
 */
const PETAL_PATH =
  "M0 0 C -0.32 -0.18 -0.56 -0.44 -0.5 -0.74 C -0.46 -0.93 -0.3 -1 -0.17 -0.95 L 0 -0.8 L 0.17 -0.95 C 0.3 -1 0.46 -0.93 0.5 -0.74 C 0.56 -0.44 0.32 -0.18 0 0 Z";
const BUD_PATH =
  "M0 0 C -0.42 -0.18 -0.56 -0.5 -0.44 -0.78 C -0.34 -1 -0.12 -1.08 0 -1.02 C 0.12 -1.08 0.34 -1 0.44 -0.78 C 0.56 -0.5 0.42 -0.18 0 0 Z";
const CALYX_PATH = "M0 0 C -0.26 -0.02 -0.34 -0.18 -0.26 -0.38 C -0.14 -0.24 0 -0.16 0 0 Z";

type Poly = Array<[number, number]>;

/** 只解析绝对 M / L / C / Z：这三条路径没有别的命令，够用且不会误判 */
function flatten(d: string, steps = 5): Poly {
  const tokens = d.match(/[MLCZ]|-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
  const out: Poly = [];
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      cx = num();
      cy = num();
      sx = cx;
      sy = cy;
      out.push([cx, cy]);
    } else if (cmd === "L") {
      cx = num();
      cy = num();
      out.push([cx, cy]);
    } else if (cmd === "C") {
      const x1 = num();
      const y1 = num();
      const x2 = num();
      const y2 = num();
      const x = num();
      const y = num();
      for (let s = 1; s <= steps; s += 1) {
        const t = s / steps;
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const e = t * t * t;
        out.push([a * cx + b * x1 + c * x2 + e * x, a * cy + b * y1 + c * y2 + e * y]);
      }
      cx = x;
      cy = y;
    } else {
      out.push([sx, sy]);
    }
  }
  // 去掉重合点：Z 会补一个与首点相同的收尾点，闭合边长度为零时
  // 距离公式会变成 0/0 = NaN，一个 NaN 就足以把整格距离图写坏
  const cleaned: Poly = [];
  for (const point of out) {
    const last = cleaned[cleaned.length - 1];
    if (!last || Math.abs(last[0] - point[0]) > 1e-6 || Math.abs(last[1] - point[1]) > 1e-6) {
      cleaned.push(point);
    }
  }
  const first = cleaned[0];
  const last = cleaned[cleaned.length - 1];
  if (cleaned.length > 1 && Math.abs(first[0] - last[0]) < 1e-6 && Math.abs(first[1] - last[1]) < 1e-6) {
    cleaned.pop();
  }
  return cleaned;
}

/** 把形状折算进它自己的 [-1,1]² 包围盒：图集每格只存归一化坐标，实例再按盒子尺寸放大 */
function toBox(points: Poly, box: readonly [number, number, number, number]): Poly {
  const [cx, cy, hx, hy] = box;
  return points.map(([x, y]) => [(x - cx) / hx, (y - cy) / hy] as [number, number]);
}

/** 椭圆格：单位圆，实例用不同的半轴拉成花蕊（正圆）或花苞高光（竖椭圆） */
function oval(steps = 48): Poly {
  const out: Poly = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    out.push([Math.cos(a), Math.sin(a)]);
  }
  return out;
}

function bakeMask(shapes: ReadonlyArray<Poly>): THREE.DataTexture {
  const data = new Uint8Array(ATLAS * ATLAS);
  for (let cellIndex = 0; cellIndex < 4; cellIndex += 1) {
    const poly = shapes[cellIndex];
    const n = poly.length;
    const ox = (cellIndex % 2) * CELL;
    const oy = Math.floor(cellIndex / 2) * CELL;
    for (let gy = 0; gy < CELL; gy += 1) {
      // 纹理第 0 行是 v=0（画布底边）；形状空间 y 向下，所以这里取反
      const py = (0.5 - (gy + 0.5) / CELL) * 2 * QUAD_HALF;
      for (let gx = 0; gx < CELL; gx += 1) {
        const px = ((gx + 0.5) / CELL - 0.5) * 2 * QUAD_HALF;
        let best = Infinity;
        let inside = false;
        for (let a = 0, b = n - 1; a < n; b = a, a += 1) {
          const [xi, yi] = poly[a];
          const [xj, yj] = poly[b];
          const ex = xj - xi;
          const ey = yj - yi;
          const wx = px - xi;
          const wy = py - yi;
          const l2 = ex * ex + ey * ey;
          // 零长度边（理论上已被 flatten 去掉）直接跳过，否则除法会得到 NaN
          if (l2 <= 0) continue;
          const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / l2));
          const dx = wx - ex * t;
          const dy = wy - ey * t;
          best = Math.min(best, dx * dx + dy * dy);
          if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        const d = Math.sqrt(best) * (inside ? -1 : 1);
        data[(oy + gy) * ATLAS + ox + gx] = Math.round(Math.min(1, Math.max(0, 0.5 + d * 0.5)) * 255);
      }
    }
  }
  const texture = new THREE.DataTexture(data, ATLAS, ATLAS, THREE.RedFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  attribute vec2 aCenter;   // 花心在舞台坐标里的位置（px，y 向下）
  attribute vec2 aHalf;     // 形状半宽高（局部单位）
  attribute vec2 aBox;      // 形状包围盒中心（局部单位）
  attribute vec4 aXform;    // (花朵旋转, 形状自转, 局部→舞台缩放, 是否绕盒心旋转)
  attribute vec4 aFill;     // (r, g, b, alpha) 线性空间
  attribute vec2 aCell;     // (图集格号, 呼吸相位)
  attribute vec2 aWind;     // (枝条柔度, 树的相位)：与三维枝条同一段风摆
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vPhase;

  ${WIND_GLSL}
  ${STAGE_PROJECT_GLSL}

  void main() {
    float phase = aCell.y;

    // 呼吸：整朵花极轻地张合，约 7.4s 一轮，逐朵错相
    float breathe = 1.0 + 0.022 * sin(uTime * 0.85 + phase * 6.2832);
    // 摇曳：绕花心 ±0.8°，比呼吸更慢，像被同一阵微风带着
    float swing = 0.014 * sin(uTime * 0.52 + phase * 9.7);

    vec2 local = position.xy * aHalf * breathe;
    // 花瓣 / 花萼 / 花蕊绕形状原点转（等价 SVG 的 rotate(deg)），
    // 花苞高光绕自身盒心转（等价 rotate(-24 cx cy)）
    vec2 pivot = aXform.w > 0.5 ? aBox : vec2(0.0);
    vec2 rel = local + aBox - pivot;
    float cl = cos(aXform.y);
    float sl = sin(aXform.y);
    rel = vec2(rel.x * cl - rel.y * sl, rel.x * sl + rel.y * cl) + pivot;
    rel *= aXform.z;

    float cf = cos(aXform.x + swing);
    float sf = sin(aXform.x + swing);
    vec2 stage = aCenter + vec2(rel.x * cf - rel.y * sf, rel.x * sf + rel.y * cf);
    // 亚像素级的横向漂移：只有放大看才认得出，但整片花簇会一起"活"起来
    stage += vec2(sin(uTime * 0.61 + phase * 5.3), cos(uTime * 0.47 + phase * 7.9)) * 0.55;
    // 跟着枝一起摆：柔度取自挂点在本树枝条上的位置，相位取整棵树的相位
    stage += windOffset(aWind.x, aWind.y);

    // 图集：2×2 格，每格覆盖 ±QUAD_HALF；纹理 v 轴向上，形状 y 轴向下，所以取反
    vec2 cellOff = vec2(mod(aCell.x, 2.0), floor(aCell.x * 0.5)) * 0.5;
    vUv = cellOff + (vec2(position.x, -position.y) * ${(0.5 / QUAD_HALF).toFixed(4)} + 0.5) * 0.5;

    vColor = aFill.rgb;
    vAlpha = aFill.a;
    vPhase = phase;

    gl_Position = projectStage(stage);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMask;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    // 距离图里 0.5 是轮廓线：大于 0.5 在外、小于 0.5 在内
    float d = texture2D(uMask, vUv).r * 2.0 - 1.0;
    // fwidth 把形状单位换算成屏幕像素，边缘过渡恒定约 1px，大小花都不出锯齿
    float aa = max(fwidth(d), 0.0025);
    float cover = 1.0 - smoothstep(-aa, aa, d);
    if (cover < 0.004) discard;
    // 微光：亮度与不透明度同时极轻地起伏，读成花瓣上掠过的一层薄光
    float glow = sin(uTime * 0.63 + vPhase * 6.2832);
    gl_FragColor = vec4(
      vColor * (1.0 + 0.03 * glow),
      min(1.0, vAlpha * (1.0 + 0.04 * glow)) * cover
    );
    #include <colorspace_fragment>
  }
`;

/** 一个形状实例：一朵花由若干实例组成（五瓣 = 五个花瓣实例 + 花芯 + 五根花蕊） */
type Instance = {
  /** 花心在枝条局部坐标系里的位置（与 fujiBranches 的 Blossom 同一坐标系） */
  x: number;
  y: number;
  /** 花朵整体尺寸（局部单位，已含 bud/half 的缩档） */
  size: number;
  /** 花朵整体旋转（度） */
  rot: number;
  half: readonly [number, number];
  box: readonly [number, number];
  /** 形状自转（度） */
  localRot: number;
  /** 1 = 绕自身盒心旋转，0 = 绕形状原点旋转 */
  pivot: number;
  cell: number;
  color: THREE.Color;
  alpha: number;
  phase: number;
  /** 挂点在本树枝条上的柔度（0 = 根部，1 = 最远的梢），与三维枝条的风摆同源 */
  flex: number;
  /** 整棵树的风摆相位 */
  windPhase: number;
};

/** 与 SVG 版同一条缩档：花苞 0.78、半开 0.9、全开 1 */
function kindScale(kind: Blossom["kind"]): number {
  return kind === "bud" ? 0.78 : kind === "half" ? 0.9 : 1;
}

function buildInstances(
  treeId: TreeId,
  tree: Tree,
  groupAlpha: number,
  colors: Palette["sakura"],
): Instance[] {
  const out: Instance[] = [];
  const spans = flexSpans(tree);
  const windPhase = treePhase(treeId);

  const add = (
    blossom: Blossom,
    phase: number,
    cell: number,
    color: THREE.Color,
    half: readonly [number, number],
    box: readonly [number, number],
    localRot = 0,
    pivot = 0,
  ) => {
    out.push({
      x: blossom.x,
      y: blossom.y,
      size: blossom.size * kindScale(blossom.kind),
      rot: blossom.rot,
      half,
      box,
      localRot,
      pivot,
      cell,
      color,
      alpha: groupAlpha,
      phase,
      flex: flexAt(spans, blossom.segmentId, blossom.t),
      windPhase,
    });
  };

  tree.blossoms.forEach((blossom, index) => {
    // 黄金比散相：相邻两朵永远不会同拍呼吸
    const phase = (index * 0.6180339887) % 1;
    if (blossom.kind === "bud") {
      add(blossom, phase, CELL_BUD, colors.core, [0.56, 0.54], [0, -0.54]);
      add(blossom, (phase + 0.31) % 1, CELL_OVAL, colors.light, [0.16, 0.26], [-0.16, -0.62], -24, 1);
      add(blossom, (phase + 0.62) % 1, CELL_CALYX, colors.calyx, [0.17, 0.19], [-0.17, -0.19]);
      // 右萼：负半宽等于镜像，纹理 u 仍按四边形参数走，所以形状与 SVG 的 scale(-1 1) 一致
      add(blossom, phase, CELL_CALYX, colors.calyx, [-0.17, 0.19], [0.17, -0.19]);
      return;
    }

    const petals = blossom.kind === "full" ? [0, 72, 144, 216, 288] : [-58, 0, 58];
    petals.forEach((deg, i) => {
      const color = i === 0 ? colors.light : i % 2 === 1 ? colors.shade : colors.bloom;
      add(blossom, (phase + i * 0.17) % 1, CELL_PETAL, color, [0.56, 0.5], [0, -0.5], deg);
    });
    add(blossom, (phase + 0.5) % 1, CELL_OVAL, colors.core, [0.28, 0.28], [0, 0]);

    const stamens = blossom.kind === "full" ? [36, 108, 180, 252, 324] : [90, 210, 330];
    stamens.forEach((deg, i) => {
      add(blossom, (phase + i * 0.21) % 1, CELL_OVAL, colors.stamen, [0.08, 0.08], [0, -0.42], deg);
    });
  });

  return out;
}

/**
 * 六组枝条 svg 与它们的八份花表（`data-branch` 是 FujiScene 写在 svg 上的标记）。
 * 前景主枝的枝干与背景枝的花朵同处一个 svg，所以同一个 branch 会出现两次，只有透明度不同。
 * `treeId` 决定这组花的景深缩放与风摆相位 —— 必须与 branches.ts 里那棵树一致，
 * 否则花会与枝错开半个像素到几个像素。
 */
const LAYERS: ReadonlyArray<{
  branch: BranchId;
  treeId: TreeId;
  tree: Tree;
  alpha: number;
}> = [
  { branch: "left-high", treeId: "lh", tree: LEFT_HIGH_TREE, alpha: 0.62 },
  { branch: "right-high", treeId: "rh", tree: RIGHT_HIGH_TREE, alpha: 0.62 },
  { branch: "left-low", treeId: "ll", tree: LEFT_LOW_TREE, alpha: 0.92 },
  { branch: "right-low", treeId: "rl", tree: RIGHT_LOW_TREE, alpha: 0.92 },
  { branch: "left", treeId: "lf", tree: LEFT_FAR_TREE, alpha: 0.62 },
  { branch: "left", treeId: "l", tree: LEFT_TREE, alpha: 1 },
  { branch: "right", treeId: "rf", tree: RIGHT_FAR_TREE, alpha: 0.62 },
  { branch: "right", treeId: "r", tree: RIGHT_TREE, alpha: 1 },
];

export type BlossomMesh = {
  mesh: THREE.Mesh;
  setTime(time: number): void;
  /** resize / 首次挂载时把花朵局部坐标按枝条 svg 的 CTM 重排到舞台 */
  layout(canvas: HTMLCanvasElement): void;
  dispose(): void;
};

export function createBlossomMesh(palette: Palette): BlossomMesh {
  const groups = LAYERS.map((layer) => ({
    branch: layer.branch,
    treeId: layer.treeId,
    tree: layer.tree,
    list: buildInstances(layer.treeId, layer.tree, layer.alpha, palette.sakura),
  }));
  const count = groups.reduce((sum, group) => sum + group.list.length, 0);

  const centers = new Float32Array(count * 2);
  const halves = new Float32Array(count * 2);
  const boxes = new Float32Array(count * 2);
  const xforms = new Float32Array(count * 4);
  const fills = new Float32Array(count * 4);
  const cells = new Float32Array(count * 2);
  const winds = new Float32Array(count * 2);

  let cursor = 0;
  for (const group of groups) {
    for (const inst of group.list) {
      halves[cursor * 2] = inst.half[0];
      halves[cursor * 2 + 1] = inst.half[1];
      boxes[cursor * 2] = inst.box[0];
      boxes[cursor * 2 + 1] = inst.box[1];
      xforms[cursor * 4] = inst.rot * DEG;
      xforms[cursor * 4 + 1] = inst.localRot * DEG;
      xforms[cursor * 4 + 3] = inst.pivot;
      fills[cursor * 4] = inst.color.r;
      fills[cursor * 4 + 1] = inst.color.g;
      fills[cursor * 4 + 2] = inst.color.b;
      fills[cursor * 4 + 3] = inst.alpha;
      cells[cursor * 2] = inst.cell;
      cells[cursor * 2 + 1] = inst.phase;
      winds[cursor * 2] = inst.flex;
      winds[cursor * 2 + 1] = inst.windPhase;
      cursor += 1;
    }
  }

  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.instanceCount = count;

  const centerAttr = new THREE.InstancedBufferAttribute(centers, 2);
  const xformAttr = new THREE.InstancedBufferAttribute(xforms, 4);
  centerAttr.setUsage(THREE.DynamicDrawUsage);
  xformAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aCenter", centerAttr);
  geometry.setAttribute("aHalf", new THREE.InstancedBufferAttribute(halves, 2));
  geometry.setAttribute("aBox", new THREE.InstancedBufferAttribute(boxes, 2));
  geometry.setAttribute("aXform", xformAttr);
  geometry.setAttribute("aFill", new THREE.InstancedBufferAttribute(fills, 4));
  geometry.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
  geometry.setAttribute("aWind", new THREE.InstancedBufferAttribute(winds, 2));

  const mask = bakeMask([
    toBox(flatten(PETAL_PATH), [0, -0.5, 0.56, 0.5]),
    toBox(flatten(BUD_PATH), [0, -0.54, 0.56, 0.54]),
    toBox(flatten(CALYX_PATH), [-0.17, -0.19, 0.17, 0.19]),
    oval(),
  ]);

  const projection = stageProjectionUniforms();
  const uniforms = {
    uTime: { value: 0 },
    uMask: { value: mask },
    // 与三维枝条同一份风：同一个 uWind、同一个 uTime，摆幅一致
    uWind: { value: new THREE.Vector2(WIND_SWAY[0], WIND_SWAY[1]) },
    ...projection,
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  // 与枝条同处一块 canvas：后画的花压在枝上
  mesh.renderOrder = 1;

  return {
    mesh,
    setTime(time: number) {
      uniforms.uTime.value = time;
    },
    layout(canvas: HTMLCanvasElement) {
      // 舞台 → 裁剪空间的 letterbox 换算，与三维枝条共用同一份
      applyStageProjection(projection, canvas);

      // 与 branches.ts 读同一份换算：枝条 svg 是布局锚点，局部点 → 舞台坐标
      const branchXforms = readBranchXforms(canvas.parentElement, canvas);
      let at = 0;

      for (const group of groups) {
        const xform = branchXforms.get(group.branch);
        // 景深缩放：以树根为锚，与三维枝条用同一个比例，花才不会离开枝
        const k = TIER_STYLE[TIER_OF[group.treeId]].scale;
        const root = treeRoot(group.tree);

        for (const inst of group.list) {
          const p = scaleAboutRoot(root, [inst.x, inst.y], k);
          // 枝条 svg 还没挂上时整组推到画外，避免旧坐标留在画面上
          centers[at * 2] = xform ? xform.scale * p[0] + xform.tx : -99999;
          centers[at * 2 + 1] = xform ? xform.scale * p[1] + xform.ty : -99999;
          xforms[at * 4 + 2] = xform ? inst.size * xform.scale * k : 0;
          at += 1;
        }
      }
      centerAttr.needsUpdate = true;
      xformAttr.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      mask.dispose();
    },
  };
}
