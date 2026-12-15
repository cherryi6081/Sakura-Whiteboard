import * as THREE from "three";
import { createBranchMesh } from "./branches";
import { createBlossomMesh } from "./blossoms";
import { scenePixelRatio } from "./pixelRatio";
import type { Palette } from "./palette";

/**
 * 整棵树（三维枝干 + 花）共用的一块透明 canvas。
 *
 * 为什么合成一块：这一层铺满视口、每帧要清屏并参与合成，实测在软件渲染下
 * 多一块全屏透明 canvas 就是多一份固定开销，而枝条与花的三角形几乎不花钱。
 * 合成之后仍然只有一次清屏、两次 draw call（枝 renderOrder 0、花 renderOrder 1），
 * WebGL 上下文从 4 个减到 3 个。
 *
 * 逐帧只有两个 uTime 写入（两份材质各一个），布局只在 resize 时重算；
 * 画布滚出视口就停画，标签页隐藏由主循环的 visibilitychange 停。
 */
export type BranchTreeLayer = {
  setTime(time: number): void;
  render(): void;
  dispose(): void;
};

export function createBranchTree(canvas: HTMLCanvasElement, palette: Palette): BranchTreeLayer {
  const branches = createBranchMesh(palette);
  const blossoms = createBlossomMesh(palette);

  const scene = new THREE.Scene();
  // 加入顺序 + renderOrder 双保险：先枝后花
  scene.add(branches.mesh);
  scene.add(blossoms.mesh);

  // 顶点着色器直接写裁剪坐标（含 letterbox 换算），空相机只为满足 three 的渲染签名
  const camera = new THREE.Camera();

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setClearAlpha(0);

  const layout = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width <= 0 || height <= 0) return;
    renderer.setPixelRatio(scenePixelRatio(width, height, window.devicePixelRatio || 1));
    renderer.setSize(width, height, false);
    branches.layout(canvas);
    blossoms.layout(canvas);
  };

  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(canvas);
  layout();

  /** 滚出视口就停画：与主场景同处首屏，标签页隐藏时主循环已经停掉 */
  let onScreen = true;
  const intersection = new IntersectionObserver(
    (entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0 },
  );
  intersection.observe(canvas);

  return {
    setTime(time: number) {
      branches.setTime(time);
      blossoms.setTime(time);
    },
    render() {
      if (!onScreen) return;
      renderer.render(scene, camera);
    },
    dispose() {
      resizeObserver.disconnect();
      intersection.disconnect();
      branches.dispose();
      blossoms.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
