import { useEffect, useRef, type RefObject } from "react";
import type { Period } from "../usePeriod";
import type { SceneHandle } from "./renderer";
import type { SkyClock } from "../skyClock";

/**
 * 桌面端 3D 场景的挂载点。
 *
 * 渲染模式在**首次渲染前**同步判定（见 decideRenderMode），由父组件写进
 * `data-render`，所以首屏第一帧就是最终值，不会先画 SVG 再跳成 WebGL。
 *
 * 降级条件（任一成立就完全不加载 three，首帧直接出 SVG）：
 *   - 触摸主设备（hover: none + pointer: coarse），与窗口宽窄无关；
 *   - 系统开启“减少动态效果”；
 *   - 浏览器开了省流模式；
 *   - 没有 WebGL2。
 * 桌面浏览器无论窗口缩到多窄都继续用 WebGL，页面缩放也不改变判定。
 * 这些条件在挂载前判定；只有运行时出错（动态 import 失败、context 创建失败）
 * 才回退 SVG。模式由父组件在视口/能力变化时重新评估，可双向切换（见 FujiScene）。
 *
 * three 用动态 import 单独打包，移动端用户不会为它付首屏字节。
 */

/**
 * 真手机/平板：没有悬停能力、主指针是粗指针。触屏笔记本同时有细指针与悬停，
 * 不会被误判。只把「确定是触摸主设备」的情况降级，识别不出指针能力的旧浏览器
 * 仍然按桌面处理，避免把 WebGL 误关掉。
 */
function isCoarseOnlyPointer(): boolean {
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

export function canUseWebgl(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return false;

  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2");
  if (!gl) return false;
  // 探测用的 context 立刻释放，别占用浏览器有限的 context 配额
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

/** 同步判定渲染模式：只看设备能力与 WebGL2 可用性，不看窗口宽度 */
export function decideRenderMode(): "svg" | "webgl" {
  if (typeof window === "undefined") return "svg";
  if (isCoarseOnlyPointer()) return "svg";
  return canUseWebgl() ? "webgl" : "svg";
}

type Props = {
  period: Period;
  /** 首屏判定结果：webgl 时立即挂载，svg 时完全不碰 three */
  mode: "svg" | "webgl";
  /** 运行时失败时通知父组件回退 SVG */
  onModeChange?: (mode: "svg") => void;
  /** 首个 WebGL 帧画完：父组件据此把静态湖色衬底交接给 WebGL 水面 */
  onFirstFrame?: () => void;
  /**
   * 天空/湖面/雾的钟，由父组件在 `.wb-home__scene` 上创建后传进来。
   * 没拿到之前不挂载 three：时钟写的是同一棵子树上的 CSS 变量，必须先有它。
   */
  skyClock: SkyClock | null;
  /**
   * 整棵樱花枝（三维枝干 + 花）的 canvas。DOM 必须落在山的后面、落瓣的前面（z-index 2），
   * 而这个位置在 FujiScene 的枝条层里，所以由父组件托管，这里只透传 ref。
   */
  branchCanvas?: RefObject<HTMLCanvasElement | null>;
};

export function WebglScene({
  period,
  mode,
  onModeChange,
  onFirstFrame,
  skyClock,
  branchCanvas,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const craneCanvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const periodRef = useRef(period);

  periodRef.current = period;

  useEffect(() => {
    if (mode !== "webgl" || !skyClock) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;

    import("./renderer")
      .then(({ mountScene }) => {
        if (cancelled) return;
        handleRef.current = mountScene(canvas, {
          period: periodRef.current,
          onFirstFrame,
          // 上下文运行期丢失（显存/GPU 进程被回收）：立刻回退 SVG，
          // 让被 CSS 隐藏的山体与湖面重新出现，而不是留一层失效 canvas
          onContextLost: () => onModeChange?.("svg"),
          craneCanvas: craneCanvasRef.current ?? undefined,
          branchCanvas: branchCanvas?.current ?? undefined,
          skyClock,
        });
      })
      .catch(() => {
        // 动态 import 或 context 创建失败：回退 SVG，不影响页面
        if (!cancelled) onModeChange?.("svg");
      });

    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [mode, skyClock]);

  // 时辰切换只推给已有场景，不重建（重建会闪一下）
  useEffect(() => {
    handleRef.current?.setPeriod(period);
  }, [period]);

  if (mode !== "webgl") return null;
  return (
    <>
      <canvas ref={canvasRef} className="wb-scene__canvas" aria-hidden />
      {/* 丹顶鹤单独一块透明 canvas：主 canvas 在 z-index 0，压不住 z-index 1 的小舟与雁群；
          这块拿 z-index 2，DOM 排在枝条（同为 2、在后）之前，于是压住山体/小舟/雁群、
          又钻到枝条与落瓣之下。只画鹤，透明清屏，与主场景共用同一个相机与同一个 rAF */}
      <canvas ref={craneCanvasRef} className="wb-scene__crane-canvas" aria-hidden />
    </>
  );
}
