/**
 * 把工程模板整包插入画板：4 列网格、居中放置。
 * 模板本身是 skeleton，插入前转成原生元素，保证可单独选中、改字、改色。
 */
import type { RefObject } from "react";
import { CaptureUpdateAction, convertToExcalidrawElements } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { PALETTE } from "../spec";
import type { Template } from "./index";

const MAX_INSERT = 50;
const COLUMNS = 4;
const GAP = 96;

type Built = {
  elements: any[];
  minX: number;
  minY: number;
  width: number;
  height: number;
};

function build(template: Template): Built | null {
  const elements = convertToExcalidrawElements(template.build(PALETTE.light)) as any[];
  if (!elements.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const el of elements) {
    minX = Math.min(minX, el.x ?? 0);
    minY = Math.min(minY, el.y ?? 0);
    maxX = Math.max(maxX, (el.x ?? 0) + (el.width ?? 0));
    maxY = Math.max(maxY, (el.y ?? 0) + (el.height ?? 0));
  }
  if (!Number.isFinite(minX)) return null;
  return { elements, minX, minY, width: maxX - minX, height: maxY - minY };
}

export function insertTemplates(
  api: ExcalidrawImperativeAPI | null,
  rootRef: RefObject<HTMLDivElement | null>,
  templates: readonly Template[],
): number {
  if (!api || !templates.length) return 0;
  const built = templates
    .slice(0, MAX_INSERT)
    .map(build)
    .filter((item): item is Built => Boolean(item));
  if (!built.length) return 0;

  const cellW = Math.max(...built.map((item) => item.width));
  const cellH = Math.max(...built.map((item) => item.height));
  const rows = Math.ceil(built.length / COLUMNS);
  const totalW = COLUMNS * cellW + (COLUMNS - 1) * GAP;
  const totalH = rows * cellH + (rows - 1) * GAP;

  const state = api.getAppState();
  const rect = rootRef.current?.getBoundingClientRect();
  const zoom = state.zoom.value || 1;
  const centerX = rect ? rect.width / 2 / zoom - state.scrollX : 0;
  const centerY = rect ? rect.height / 2 / zoom - state.scrollY : 0;
  const originX = centerX - totalW / 2;
  const originY = centerY - totalH / 2;

  const elements = built.flatMap((item, index) => {
    const col = index % COLUMNS;
    const row = Math.floor(index / COLUMNS);
    const dx = originX + col * (cellW + GAP) + (cellW - item.width) / 2 - item.minX;
    const dy = originY + row * (cellH + GAP) + (cellH - item.height) / 2 - item.minY;
    return item.elements.map((el) => ({ ...el, x: (el.x ?? 0) + dx, y: (el.y ?? 0) + dy }));
  });

  api.updateScene({
    elements: [...api.getSceneElements(), ...elements],
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
  return built.length;
}
