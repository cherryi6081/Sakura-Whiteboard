import { convertToExcalidrawElements } from "@excalidraw/excalidraw";
import type { AiDiagramPlan } from "@whiteboard/shared";
import type { Skeleton } from "../library/draw";
import { FONT, PALETTE, STROKE } from "../library/spec";

/**
 * AiDiagramPlan → 原生 Excalidraw 元素。
 *
 * 与素材库模板走同一套 `convertToExcalidrawElements`：
 * - 节点是普通 rectangle / ellipse / diamond，文字是绑定到容器上的 text；
 * - 连线是带 start/end 绑定的 arrow，移动节点时连线会跟随；
 * - 之后由画布的 onChange → deriveOps 走现有 op 管道同步给协作者。
 *
 * 服务端只给坐标与语义，这里负责视觉样式（颜色 / 线宽 / 字体），
 * 因此同一份 plan 在不同端插入后仍然是完全一致的可编辑元素。
 */

export type BuiltAiDiagram = {
  elements: any[];
  minX: number;
  minY: number;
  width: number;
  height: number;
};

function nodeFill(shape: AiDiagramPlan["nodes"][number]["shape"]): string {
  return shape === "ellipse" ? PALETTE.light.terminal : PALETTE.light.head;
}

export function buildAiDiagramElements(plan: AiDiagramPlan): BuiltAiDiagram {
  const palette = PALETTE.light;
  const skeleton: Skeleton[] = [];
  const nodeIdOf = new Map<string, string>();

  for (const [index, lane] of (plan.lanes ?? []).entries()) {
    skeleton.push({
      id: `aid-lane-body-${index}`,
      type: "rectangle",
      x: lane.x + lane.headerWidth,
      y: lane.y,
      width: Math.max(1, lane.width - lane.headerWidth),
      height: lane.height,
      strokeColor: palette.faint,
      backgroundColor: palette.wash,
      fillStyle: "solid",
      strokeWidth: 1,
      strokeStyle: "dashed",
      roughness: 0,
      roundness: null,
    } as unknown as Skeleton);
    skeleton.push({
      id: `aid-lane-head-${index}`,
      type: "rectangle",
      x: lane.x,
      y: lane.y,
      width: lane.headerWidth,
      height: lane.height,
      strokeColor: palette.accent,
      backgroundColor: palette.head,
      fillStyle: "solid",
      strokeWidth: STROKE.base,
      strokeStyle: "solid",
      roughness: 0,
      roundness: null,
      label: {
        text: lane.name,
        fontSize: 13,
        fontFamily: FONT.normal,
        strokeColor: palette.ink,
        textAlign: "center",
        verticalAlign: "middle",
      },
    } as unknown as Skeleton);
  }

  for (const [index, node] of plan.nodes.entries()) {
    const skeletonId = `aid-node-${index}`;
    nodeIdOf.set(node.id, skeletonId);
    skeleton.push({
      id: skeletonId,
      type: node.shape,
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
      strokeColor: node.shape === "ellipse" ? palette.accent : palette.ink,
      backgroundColor: nodeFill(node.shape),
      fillStyle: "solid",
      strokeWidth: STROKE.base,
      strokeStyle: "solid",
      roughness: 0,
      roundness: node.shape === "rectangle" ? { type: 3 } : null,
      label: {
        text: node.label,
        fontSize: 14,
        fontFamily: FONT.normal,
        strokeColor: palette.ink,
        textAlign: "center",
        verticalAlign: "middle",
      },
    } as unknown as Skeleton);
  }

  for (const [index, edge] of plan.edges.entries()) {
    const start = edge.points[0]!;
    const startId = nodeIdOf.get(edge.from);
    const endId = nodeIdOf.get(edge.to);
    const el: Record<string, unknown> = {
      id: `aid-edge-${index}`,
      type: "arrow",
      x: start[0],
      y: start[1],
      points: edge.points.map(([x, y]) => [x - start[0], y - start[1]]),
      strokeColor: palette.muted,
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: STROKE.base,
      strokeStyle: "solid",
      roughness: 0,
      roundness: null,
      endArrowhead: plan.kind === "mindmap" ? null : "arrow",
      startArrowhead: null,
      ...(startId ? { start: { id: startId } } : {}),
      ...(endId ? { end: { id: endId } } : {}),
      ...(edge.label
        ? {
            label: {
              text: edge.label,
              fontSize: 12,
              fontFamily: FONT.normal,
              strokeColor: palette.muted,
              textAlign: "center" as const,
              verticalAlign: "middle" as const,
            },
          }
        : {}),
    };
    skeleton.push(el as unknown as Skeleton);
  }

  const elements = convertToExcalidrawElements(skeleton) as any[];
  if (elements.length === 0) throw new Error("empty diagram elements");

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const element of elements) {
    if (element?.isDeleted) continue;
    const x = typeof element.x === "number" ? element.x : 0;
    const y = typeof element.y === "number" ? element.y : 0;
    const width = typeof element.width === "number" ? element.width : 0;
    const height = typeof element.height === "number" ? element.height : 0;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + width);
    maxY = Math.max(maxY, y + height);
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    throw new Error("diagram elements have no bounds");
  }

  return { elements, minX, minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}
