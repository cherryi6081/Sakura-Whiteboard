/**
 * 评论锚点的前端计算（纯函数，单测覆盖）。
 *
 * 元素锚点不存绝对坐标作为唯一真相：创建时记录相对元素左上角的偏移，
 * 渲染时用**当前**元素位置重算，因此元素被拖动 / 缩放后评论浮标仍然跟得上。
 * 元素被删除时服务端会把 `anchorInvalidatedAt` 置位，这里退回到创建时的场景坐标，
 * 让失效评论仍能定位到「最后出现的位置」而不是消失。
 */

export type SceneElementLike = {
  id: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  isDeleted?: boolean;
};

export type CommentAnchorLike = {
  anchorType: 'element' | 'point';
  elementId: string | null;
  anchorX: number;
  anchorY: number;
  offsetX: number | null;
  offsetY: number | null;
  anchorInvalidatedAt: string | null;
};

export type MarkerPosition = { x: number; y: number; invalidated: boolean };

/** 从后往前命中（后绘制的元素在上层）；只考虑未删除元素。 */
export function hitTestElement(
  elements: readonly SceneElementLike[],
  sceneX: number,
  sceneY: number,
): SceneElementLike | null {
  for (let index = elements.length - 1; index >= 0; index -= 1) {
    const element = elements[index];
    if (!element || element.isDeleted) continue;
    const width = element.width ?? 0;
    const height = element.height ?? 0;
    if (sceneX >= element.x && sceneX <= element.x + width && sceneY >= element.y && sceneY <= element.y + height) {
      return element;
    }
  }
  return null;
}

/** 计算评论浮标的场景坐标；元素不存在时按失效处理并落回创建时坐标。 */
export function markerScenePosition(
  comment: CommentAnchorLike,
  elements: readonly SceneElementLike[],
): MarkerPosition {
  if (comment.anchorType === 'element' && comment.elementId) {
    const element = elements.find((item) => item.id === comment.elementId && !item.isDeleted);
    if (element) {
      return {
        x: element.x + (comment.offsetX ?? (element.width ?? 0) / 2),
        y: element.y + (comment.offsetY ?? (element.height ?? 0) / 2),
        invalidated: Boolean(comment.anchorInvalidatedAt),
      };
    }
    return { x: comment.anchorX, y: comment.anchorY, invalidated: true };
  }
  return { x: comment.anchorX, y: comment.anchorY, invalidated: Boolean(comment.anchorInvalidatedAt) };
}

/**
 * 元素锚点的相对偏移。点选在元素上时，偏移 = 点击点 - 元素左上角；
 * 没有点击点（例如「为选中元素评论」）时落在元素中心。
 */
export function elementAnchorOffset(
  element: SceneElementLike,
  sceneX?: number,
  sceneY?: number,
): { offsetX: number; offsetY: number } {
  if (sceneX !== undefined && sceneY !== undefined) {
    return { offsetX: sceneX - element.x, offsetY: sceneY - element.y };
  }
  return { offsetX: (element.width ?? 0) / 2, offsetY: (element.height ?? 0) / 2 };
}
