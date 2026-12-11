import * as THREE from "three";
import { flexSpans } from "../branchFlex";
import { TIER_OF, TIER_STYLE, scaleAboutRoot, treeRoot, type TreeId } from "../branchTiers";
import {
  LEFT_FAR_TREE,
  LEFT_HIGH_TREE,
  LEFT_LOW_TREE,
  LEFT_TREE,
  RIGHT_FAR_TREE,
  RIGHT_HIGH_TREE,
  RIGHT_LOW_TREE,
  RIGHT_TREE,
  polylineLength,
  type Tree,
  type Vec,
} from "../fujiBranches";
import { readBranchXforms, type BranchId } from "./branchLayout";
import {
  STAGE_PROJECT_GLSL,
  applyStageProjection,
  stageProjectionUniforms,
} from "./stage";
import { WIND_GLSL, WIND_SWAY, treePhase } from "./wind";
import type { Palette } from "./palette";

/**
 * 三维樱花枝（与花簇共用第三块透明 canvas，z-index 2，DOM 排在山的后面、落瓣的前面）。
 *
 * 画法：把 `fujiBranches` 的枝段数据换成有体积的锥形管 —— 每段沿走势铺三圈截面、
 * 每圈五个点，半径从根到梢收细（末梢再收成尖），横截面的法线随「侧向 → 朝向相机」
 * 变化，片元里按固定方向的平行光照一遍，枝干就从「描边」变成了圆木。
 *
 * 一次性：整条枝干（八棵树、177 段）烘成一份几何、一次 draw call，
 * 之后逐帧只有一个 uniform（uTime），主线程不做任何顶点计算，
 * 也不重建拓扑 —— resize 只把已有的局部坐标按新的舞台换算重填一遍位置。
 *
 * 为什么和花共用一块 canvas：桌面帧率是被「整屏透明图层」本身吃掉的（多一块
 * 全屏 canvas 就多一次清屏 + 一次合成），而不是枝条的三角形。合成到同一块 canvas
 * 后仍是一次清屏、两次 draw call（先枝后花，renderOrder 定序），
 * 显存与 WebGL 上下文也少一套。
 *
 * 层次：八棵树分四档（见 branchTiers.ts）。近枝略放大、颜色最实；远枝缩小一点、
 * 向雾色混合，读出空气透视；同档的树用树 id 派生的相位错开风摆。
 *
 * 风摆：顶点着色器里的 windOffset(flex, phase)，与枝上的花用同一段 GLSL、
 * 同一个 uTime、同一份柔度，花于是永远贴在枝上。振幅只有几个舞台像素、
 * 周期几十秒，是「活着」而不是「摇晃」。
 */

type TreeEntry = { id: TreeId; branch: BranchId; tree: Tree };

/** 八棵树的绘制清单：局部坐标都由所属 svg 的 CTM 换算到舞台 */
const TREES: ReadonlyArray<TreeEntry> = [
  { id: "rf", branch: "right", tree: RIGHT_FAR_TREE },
  { id: "lf", branch: "left", tree: LEFT_FAR_TREE },
  { id: "r", branch: "right", tree: RIGHT_TREE },
  { id: "l", branch: "left", tree: LEFT_TREE },
  { id: "lh", branch: "left-high", tree: LEFT_HIGH_TREE },
  { id: "rh", branch: "right-high", tree: RIGHT_HIGH_TREE },
  { id: "ll", branch: "left-low", tree: LEFT_LOW_TREE },
  { id: "rl", branch: "right-low", tree: RIGHT_LOW_TREE },
];

/** 横截面采样数：五个点足够让 2–13px 宽的管子出现一条连续的高光 */
const CROSS = 5;
/** 每段沿走势的三圈：起、中、收 */
const RING_T = [0, 0.82, 1] as const;
/** 末梢收成尖，其余几乎不收细 —— 与 SVG 的等宽描边一致，只多出圆柱的明暗 */
const RING_R_TERMINAL = [1, 0.66, 0.18] as const;
const RING_R_PLAIN = [1, 0.97, 0.92] as const;
const VERTS_PER_SEGMENT = CROSS * RING_T.length + 2;

type Blueprint = {
  /** 灰度前的局部几何：中心线点、横截面偏移、法线、侧向坐标、柔度、相位、颜色 */
  centers: Float32Array;
  offsets: Float32Array;
  normals: Float32Array;
  sides: Float32Array;
  flex: Float32Array;
  phases: Float32Array;
  colors: Float32Array;
  /** 每棵树一段顶点区间，用于按各自的布局换算重填位置 */
  spans: Array<{
    tree: Tree;
    branch: BranchId;
    /** 景深缩放锚点（树干根点）与比例 */
    root: Vec;
    scale: number;
    start: number;
    count: number;
  }>;
  count: number;
  indices: number[];
};

function buildBlueprint(palette: Palette): Blueprint {
  let vertexTotal = 0;
  let indexTotal = 0;
  for (const entry of TREES) {
    vertexTotal += entry.tree.segments.length * VERTS_PER_SEGMENT;
    indexTotal += entry.tree.segments.length * (RING_T.length - 1) * (CROSS - 1) * 6;
    // 两端封口：接口处父枝的开口若露出来，会透过管壁看到内壁、成一道亮缝
    indexTotal += entry.tree.segments.length * 2 * (CROSS - 1) * 3;
  }

  const centers = new Float32Array(vertexTotal * 2);
  const offsets = new Float32Array(vertexTotal * 2);
  const normals = new Float32Array(vertexTotal * 3);
  const sides = new Float32Array(vertexTotal);
  const flex = new Float32Array(vertexTotal);
  const phases = new Float32Array(vertexTotal);
  const colors = new Float32Array(vertexTotal * 3);
  const indices = new Array<number>(indexTotal);
  const spans: Blueprint["spans"] = [];
  const mistSrgb = palette.mist.clone().convertLinearToSRGB();

  let at = 0;
  let cursor = 0;

  for (const entry of TREES) {
    const style = TIER_STYLE[TIER_OF[entry.id]];
    const spansFlex = flexSpans(entry.tree);
    const phase = treePhase(entry.id);
    // 只有还长着子枝的段需要留着"收细"给下一段接管；真正的末梢收成尖
    const parents = new Set<string>();
    for (const segment of entry.tree.segments) if (segment.parent) parents.add(segment.parent);

    const spanStart = at;

    for (const segment of entry.tree.segments) {
      const terminal = !parents.has(segment.id);
      const radii = terminal ? RING_R_TERMINAL : RING_R_PLAIN;
      const length = polylineLength(segment.points) || 1;
      const [a, b] = segment.points;
      const dx = (b[0] - a[0]) / length;
      const dy = (b[1] - a[1]) / length;
      // 屏幕坐标（y 向下）里的横截面方向
      const px = -dy;
      const py = dx;

      const base = style.softOnly || segment.width < 4 ? palette.branch.soft : palette.branch.wood;
      // 混色在 sRGB 通道上做（与 CSS 的 color-mix(in srgb) 同一口径）：
      // 在线性空间里往浅色混会明显偏亮，远景枝会被洗得过头
      const color = style.haze > 0
        ? base.clone().convertLinearToSRGB().lerp(mistSrgb, style.haze).convertSRGBToLinear()
        : base;
      const flexStart = spansFlex.get(segment.id)?.start ?? 0;
      const flexEnd = spansFlex.get(segment.id)?.end ?? 1;

      const ringBase = at;

      for (let r = 0; r < RING_T.length; r += 1) {
        const t = RING_T[r];
        const cx = a[0] + (b[0] - a[0]) * t;
        const cy = a[1] + (b[1] - a[1]) * t;
        const radius = (segment.width / 2) * radii[r];
        const segmentFlex = flexStart + (flexEnd - flexStart) * t;

        for (let c = 0; c < CROSS; c += 1) {
          // 侧向坐标 -1 → 1（轮廓 → 轮廓），法线的 z 分量由 cos 给出：
          // 中间那一点正对相机，两侧转到剪影，光扫过就是一根圆柱
          const angle = -Math.PI / 2 + (Math.PI * c) / (CROSS - 1);
          const side = Math.sin(angle);
          const facing = Math.cos(angle);

          centers[at * 2] = cx;
          centers[at * 2 + 1] = cy;
          offsets[at * 2] = px * side * radius;
          offsets[at * 2 + 1] = py * side * radius;
          normals[at * 3] = px * side;
          normals[at * 3 + 1] = py * side;
          normals[at * 3 + 2] = facing;
          sides[at] = side;
          flex[at] = segmentFlex;
          phases[at] = phase;
          colors[at * 3] = color.r;
          colors[at * 3 + 1] = color.g;
          colors[at * 3 + 2] = color.b;
          at += 1;
        }
      }

      // 相邻两圈接成筒：绕序无所谓，材质双面、不裁面
      for (let r = 0; r < RING_T.length - 1; r += 1) {
        for (let c = 0; c < CROSS - 1; c += 1) {
          const i0 = ringBase + r * CROSS + c;
          const i1 = i0 + 1;
          const i2 = i0 + CROSS;
          const i3 = i2 + 1;
          indices[cursor] = i0;
          indices[cursor + 1] = i1;
          indices[cursor + 2] = i3;
          indices[cursor + 3] = i0;
          indices[cursor + 4] = i3;
          indices[cursor + 5] = i2;
          cursor += 6;
        }
      }

      // 两端封口（圆心一个点 + 扇形）：接口处两段的端面互相盖住，
      // 中间那道缝被同色的圆盘填掉，不再透出管壁内面
      const startCenter = at;
      const endCenter = at + 1;
      for (let k = 0; k < 2; k += 1) {
        const t = k === 0 ? 0 : 1;
        const vertex = startCenter + k;
        centers[vertex * 2] = a[0] + (b[0] - a[0]) * t;
        centers[vertex * 2 + 1] = a[1] + (b[1] - a[1]) * t;
        offsets[vertex * 2] = 0;
        offsets[vertex * 2 + 1] = 0;
        // 端面正对相机：亮度与管身中段接近，接缝处才不会出现一圈暗环/亮环
        normals[vertex * 3] = 0;
        normals[vertex * 3 + 1] = 0;
        normals[vertex * 3 + 2] = 1;
        sides[vertex] = 0;
        flex[vertex] = flexStart + (flexEnd - flexStart) * t;
        phases[vertex] = phase;
        // 端面比管身暗一档：接口处父枝略粗，端面会露出一条窄边，
        // 压暗后读成树皮上的一个结，而不是一道反光的白茬
        colors[vertex * 3] = color.r * 0.92;
        colors[vertex * 3 + 1] = color.g * 0.92;
        colors[vertex * 3 + 2] = color.b * 0.92;
      }
      at += 2;

      const lastRing = ringBase + (RING_T.length - 1) * CROSS;
      for (let c = 0; c < CROSS - 1; c += 1) {
        indices[cursor] = startCenter;
        indices[cursor + 1] = ringBase + c + 1;
        indices[cursor + 2] = ringBase + c;
        indices[cursor + 3] = endCenter;
        indices[cursor + 4] = lastRing + c;
        indices[cursor + 5] = lastRing + c + 1;
        cursor += 6;
      }
    }

    spans.push({
      tree: entry.tree,
      branch: entry.branch,
      root: treeRoot(entry.tree),
      scale: style.scale,
      start: spanStart,
      count: at - spanStart,
    });
  }

  return { centers, offsets, normals, sides, flex, phases, colors, spans, count: at, indices };
}

const vertexShader = /* glsl */ `
  uniform float uTime;

  attribute vec3 aNormal;
  attribute float aSide;
  attribute float aFlex;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vNormal;
  varying float vSide;
  varying float vFlex;
  varying vec3 vColor;

  ${WIND_GLSL}
  ${STAGE_PROJECT_GLSL}

  void main() {
    vec2 stage = position.xy + windOffset(aFlex, aPhase);

    vNormal = aNormal;
    vSide = aSide;
    vFlex = aFlex;
    vColor = aColor;

    gl_Position = projectStage(stage);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vNormal;
  varying float vSide;
  varying float vFlex;
  varying vec3 vColor;

  /** 主光：左上前方，与山体的日照方向同侧，枝干的亮面才和雪顶一致 */
  const vec3 LIGHT = vec3(-0.4215, 0.4986, 0.7573);

  void main() {
    // 横截面法线从 -1 到 1：只在轮廓里侧留不到一像素的过渡（fwidth 把侧向坐标
    // 换算成屏幕像素），细枝不会被锯齿吃掉，也不会被过宽的柔化洗淡
    float aa = max(fwidth(vSide), 0.0025);
    float cover = 1.0 - smoothstep(1.0 - aa * 0.8, 1.0, abs(vSide));

    vec3 normal = normalize(vNormal);
    float lambert = max(dot(normal, LIGHT), 0.0);
    // 根部压暗一档：越靠近树干越沉，末梢更透光
    float ao = 0.9 + 0.1 * vFlex;
    vec3 color = vColor * (0.8 + 0.3 * lambert) * ao;
    // 一条很窄的高光，交代树皮的油亮，只在受光侧出现
    color += vec3(0.04) * pow(lambert, 12.0);

    gl_FragColor = vec4(color, cover);
    #include <colorspace_fragment>
  }
`;

export type BranchMesh = {
  mesh: THREE.Mesh;
  setTime(time: number): void;
  /** resize / 首次挂载时把局部坐标按枝条 svg 的 CTM 重排到舞台 */
  layout(canvas: HTMLCanvasElement): void;
  dispose(): void;
};

export function createBranchMesh(palette: Palette): BranchMesh {
  const blueprint = buildBlueprint(palette);

  const positions = new Float32Array(blueprint.count * 3);
  const positionAttr = new THREE.BufferAttribute(positions, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", positionAttr);
  geometry.setAttribute("aNormal", new THREE.BufferAttribute(blueprint.normals, 3));
  geometry.setAttribute("aSide", new THREE.BufferAttribute(blueprint.sides, 1));
  geometry.setAttribute("aFlex", new THREE.BufferAttribute(blueprint.flex, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(blueprint.phases, 1));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(blueprint.colors, 3));
  geometry.setIndex(
    blueprint.indices.length > 65535
      ? new THREE.Uint32BufferAttribute(Uint32Array.from(blueprint.indices), 1)
      : new THREE.Uint16BufferAttribute(Uint16Array.from(blueprint.indices), 1),
  );
  geometry.setDrawRange(0, blueprint.indices.length);

  const projection = stageProjectionUniforms();
  const uniforms = {
    uTime: { value: 0 },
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
  // 同一块 canvas 上先枝后花：透明物体按 renderOrder 排序，花压在枝上
  mesh.renderOrder = 0;

  const { centers, offsets } = blueprint;

  return {
    mesh,
    setTime(time: number) {
      uniforms.uTime.value = time;
    },
    layout(canvas: HTMLCanvasElement) {
      // 舞台 → 裁剪空间的 letterbox 换算，与花簇共用同一份（竖屏时才不会放大跑到顶部）
      applyStageProjection(projection, canvas);

      const xforms = readBranchXforms(canvas.parentElement, canvas);

      for (const span of blueprint.spans) {
        const xform = xforms.get(span.branch);

        if (!xform) {
          // 枝条 svg 还没挂上：整段推到画外，避免旧坐标留在画面上
          positions.fill(-99999, span.start * 3, (span.start + span.count) * 3);
          continue;
        }

        const k = span.scale;
        const local = xform.scale * k;

        for (let i = span.start; i < span.start + span.count; i += 1) {
          const p = scaleAboutRoot(span.root, [centers[i * 2], centers[i * 2 + 1]], k);
          positions[i * 3] = xform.scale * p[0] + xform.tx + offsets[i * 2] * local;
          positions[i * 3 + 1] = xform.scale * p[1] + xform.ty + offsets[i * 2 + 1] * local;
          positions[i * 3 + 2] = 0;
        }
      }

      positionAttr.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
