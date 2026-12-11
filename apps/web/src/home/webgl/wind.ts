/**
 * 枝条与花共用的风摆。
 *
 * 位置在着色器里算：顶点的柔度（离根部多远）决定摆幅，整棵树共享一个相位，
 * 所以主干慢、梢头轻摆、相邻的枝不会各摇各的；两段正弦（27s / 65s）叠出
 * 「一阵一阵」的极慢风，振幅上限只有几个舞台像素 —— 看得到它在动，
 * 但不会把注意力从山体与鹤上抢走。
 *
 * 同一段 GLSL 会被 branches.ts 与 blossoms.ts 一起拼进顶点着色器，
 * 两边必须用同一个 uWind、同一个 uTime、同一个相位，花才永远长在枝上。
 */

/** 风摆幅度（舞台 px）：横向为主、竖向为辅，向右下轻推 */
export const WIND_SWAY: readonly [number, number] = [3, 0.9];

/** 由树 id 派生一个稳定的相位，让八棵枝错开，但每次加载都一致 */
export function treePhase(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) % 997;
  return (hash / 997 + 0.17) % 1;
}

/**
 * 顶点着色器片段：依赖已经声明的 `uniform float uTime`，
 * 自己声明 `uniform vec2 uWind`，并给出 windOffset(flex, phase)。
 */
export const WIND_GLSL = /* glsl */ `
  uniform vec2 uWind;

  vec2 windOffset(float flex, float phase) {
    float w = flex * flex;
    float slow = sin(uTime * 0.23 + phase * 6.2831853 - flex * 1.35);
    float gust = sin(uTime * 0.097 + phase * 3.7);
    return uWind * (w * (0.62 * slow + 0.38 * gust));
  }
`;
