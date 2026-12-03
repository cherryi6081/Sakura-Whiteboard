/**
 * 工程模板的导出文件：把 skeleton 渲染成可预览、可下载的 SVG。
 *
 * 模板预览在 `/library` 的包卡片与包内网格里使用；整包 ZIP 里每个模板对应
 * 一个自包含的 SVG 文件，保证「文件数 = 包内条目数」。
 */
import { PALETTE, type Palette } from "../spec";
import type { Template } from "./index";

type AnyEl = Record<string, any>;

const encoder = new TextEncoder();
const cache = new Map<string, { svg: string; dataUrl: string; bytes: number }>();

const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const n = (value: number) => Math.round(value * 10) / 10;

/** 文本宽度估算：中文按 1em，西文按 0.56em（与 draw.ts 的 measureLine 同口径） */
function textWidth(line: string, size: number): number {
  return [...line].reduce((w, ch) => {
    const cjk = /[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch);
    return w + size * (cjk ? 1 : 0.56);
  }, 0);
}

function boundsOf(el: AnyEl) {
  if (el.type === "text") {
    return {
      minX: el.x,
      minY: el.y,
      maxX: el.x + (el.width ?? 0),
      maxY: el.y + (el.height ?? 0),
    };
  }
  const xs = [el.x ?? 0, (el.x ?? 0) + (el.width ?? 0)];
  const ys = [el.y ?? 0, (el.y ?? 0) + (el.height ?? 0)];
  for (const [px, py] of (el.points ?? []) as Array<[number, number]>) {
    xs.push((el.x ?? 0) + px);
    ys.push((el.y ?? 0) + py);
  }
  let minX = Math.min(...xs);
  let minY = Math.min(...ys);
  let maxX = Math.max(...xs);
  let maxY = Math.max(...ys);
  // 容器里的标签可能比框更宽/更高（长句、多行），视口必须把文字也算进去，
  // 否则导出的整图预览会把标签裁掉，看起来就像“只导出了一角”。
  if (el.label?.text) {
    const size = el.label.fontSize ?? 13;
    const lines = String(el.label.text).split("\n");
    const w = Math.max(...lines.map((line) => textWidth(line, size)));
    const h = lines.length * size * 1.25;
    const cx = (el.x ?? 0) + (el.width ?? 0) / 2;
    const cy = (el.y ?? 0) + (el.height ?? 0) / 2;
    minX = Math.min(minX, cx - w / 2);
    maxX = Math.max(maxX, cx + w / 2);
    minY = Math.min(minY, cy - h / 2);
    maxY = Math.max(maxY, cy + h / 2);
  }
  return { minX, minY, maxX, maxY };
}

function strokeAttrs(el: AnyEl, fallback: string) {
  const stroke = el.strokeColor || fallback;
  const width = el.strokeWidth ?? 2;
  const dash = el.strokeStyle === "dashed" ? ' stroke-dasharray="7 5"' : "";
  return { stroke, width, dash };
}

function renderText(el: AnyEl): string {
  const size = el.fontSize ?? 12;
  const anchor =
    el.textAlign === "center" ? "middle" : el.textAlign === "right" ? "end" : "start";
  const x =
    anchor === "middle"
      ? (el.x ?? 0) + (el.width ?? 0) / 2
      : anchor === "end"
        ? (el.x ?? 0) + (el.width ?? 0)
        : (el.x ?? 0);
  const lines = String(el.text ?? "").split("\n");
  const family = el.fontFamily === 3 ? "ui-monospace, monospace" : "system-ui, sans-serif";
  return lines
    .map(
      (line, index) =>
        `<text x="${n(x)}" y="${n((el.y ?? 0) + size + index * size * 1.25)}" font-size="${n(size)}" font-family="${family}" fill="${el.strokeColor || PALETTE.light.ink}" text-anchor="${anchor}">${esc(line)}</text>`,
    )
    .join("");
}

function renderLabel(el: AnyEl): string {
  const label = el.label;
  if (!label?.text) return "";
  const size = label.fontSize ?? 13;
  const x = (el.x ?? 0) + (el.width ?? 0) / 2;
  const lines = String(label.text).split("\n");
  const lh = size * 1.25;
  // 多行标签逐行输出：直接把 \n 塞进一个 <text> 会被 SVG 压成一行，
  // 文字会横向冲出框外并被视口裁掉。
  const top = (el.y ?? 0) + (el.height ?? 0) / 2 - ((lines.length - 1) * lh) / 2 + size * 0.35;
  return lines
    .map(
      (line, index) =>
        `<text x="${n(x)}" y="${n(top + index * lh)}" font-size="${n(size)}" font-family="system-ui, sans-serif" fill="${label.strokeColor || PALETTE.light.ink}" text-anchor="middle">${esc(line)}</text>`,
    )
    .join("");
}

function renderArrowHead(
  points: Array<[number, number]>,
  atEnd: boolean,
  color: string,
): string {
  if (points.length < 2) return "";
  const last = atEnd ? points[points.length - 1] : points[0];
  const prev = atEnd ? points[points.length - 2] : points[1];
  const dx = last[0] - prev[0];
  const dy = last[1] - prev[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const size = 9;
  const wing = 4.5;
  const baseX = last[0] - ux * size;
  const baseY = last[1] - uy * size;
  const p1 = `${n(baseX - uy * wing)},${n(baseY + ux * wing)}`;
  const p2 = `${n(baseX + uy * wing)},${n(baseY - ux * wing)}`;
  return `<polygon points="${n(last[0])},${n(last[1])} ${p1} ${p2}" fill="${color}" />`;
}

function renderEl(el: AnyEl, palette: Palette): string {
  const { stroke, width, dash } = strokeAttrs(el, palette.ink);
  const fill = el.backgroundColor && el.backgroundColor !== "transparent" ? el.backgroundColor : "none";
  switch (el.type) {
    case "rectangle": {
      const rx = el.roundness ? Math.min(12, (el.height ?? 0) / 4) : 0;
      return `<rect x="${n(el.x)}" y="${n(el.y)}" width="${n(el.width)}" height="${n(el.height)}" rx="${n(rx)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash}/>${renderLabel(el)}`;
    }
    case "ellipse": {
      const rx = (el.width ?? 0) / 2;
      const ry = (el.height ?? 0) / 2;
      return `<ellipse cx="${n((el.x ?? 0) + rx)}" cy="${n((el.y ?? 0) + ry)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash}/>${renderLabel(el)}`;
    }
    case "diamond": {
      const x = el.x ?? 0;
      const y = el.y ?? 0;
      const w = el.width ?? 0;
      const h = el.height ?? 0;
      const points = `${n(x + w / 2)},${n(y)} ${n(x + w)},${n(y + h / 2)} ${n(x + w / 2)},${n(y + h)} ${n(x)},${n(y + h / 2)}`;
      return `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash}/>${renderLabel(el)}`;
    }
    case "line":
    case "arrow": {
      const originX = el.x ?? 0;
      const originY = el.y ?? 0;
      const points = ((el.points ?? []) as Array<[number, number]>).map(
        ([px, py]) => [originX + px, originY + py] as [number, number],
      );
      if (!points.length) return "";
      const closed = points.length > 2 && points[0][0] === points[points.length - 1][0] && points[0][1] === points[points.length - 1][1];
      const list = points.map(([px, py]) => `${n(px)},${n(py)}`).join(" ");
      const shape =
        el.type === "line" && closed && fill !== "none"
          ? `<polygon points="${list}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash}/>`
          : `<polyline points="${list}" fill="none" stroke="${stroke}" stroke-width="${width}"${dash} stroke-linecap="round" stroke-linejoin="round"/>`;
      if (el.type !== "arrow") return shape;
      const heads = [
        el.endArrowhead ? renderArrowHead(points, true, stroke) : "",
        el.startArrowhead ? renderArrowHead(points, false, stroke) : "",
      ].join("");
      return `${shape}${heads}`;
    }
    case "text":
      return renderText(el);
    default:
      return "";
  }
}

function build(template: Template) {
  const key = `${template.cat}.${template.slug}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const palette = PALETTE.light;
  const elements = template.build(palette) as unknown as AnyEl[];
  const pad = 24;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const el of elements) {
    const box = boundsOf(el);
    minX = Math.min(minX, box.minX);
    minY = Math.min(minY, box.minY);
    maxX = Math.max(maxX, box.maxX);
    maxY = Math.max(maxY, box.maxY);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 320;
    maxY = 200;
  }
  const width = Math.max(1, maxX - minX + pad * 2);
  const height = Math.max(1, maxY - minY + pad * 2);
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="${n(minX - pad)} ${n(minY - pad)} ${n(width)} ${n(height)}">`,
    `<rect x="${n(minX - pad)}" y="${n(minY - pad)}" width="${n(width)}" height="${n(height)}" fill="${palette.bg}"/>`,
    elements.map((el) => renderEl(el, palette)).join(""),
    "</svg>",
  ].join("");
  const result = {
    svg,
    dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    bytes: encoder.encode(svg).length,
  };
  cache.set(key, result);
  return result;
}

export function templateSvg(template: Template): string {
  return build(template).svg;
}

export function templateSvgDataUrl(template: Template): string {
  return build(template).dataUrl;
}

export function templateBytes(template: Template): number {
  return build(template).bytes;
}

/** 文件名里去掉路径分隔符与常见非法字符，保留中文与序号 */
export function safeFilePart(value: string): string {
  return value
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export function templateFileEntry(
  template: Template,
  packName: string,
  index: number,
): { name: string; data: Uint8Array } {
  const seq = String(index + 1).padStart(3, "0");
  return {
    name: `${safeFilePart(packName)}-${seq}-${safeFilePart(template.name)}.svg`,
    data: encoder.encode(templateSvg(template)),
  };
}
