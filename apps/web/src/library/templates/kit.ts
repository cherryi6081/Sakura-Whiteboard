/**
 * 工程扩充素材的共用画法。
 *
 * 所有图形都由 Pen 生成原生 Excalidraw 元素：颜色只取 Palette，
 * 线宽统一走 STROKE（1 / 2），圆角统一用 round 标记，昼夜主题自动适配。
 * 不引用任何厂商图标或标准符号库，只画通用线框。
 */
import { Pen, type Pt, type Skeleton } from "../draw";
import type { Palette } from "../spec";

export type GlyphKind =
  | "box"
  | "round"
  | "circle"
  | "cylinder"
  | "cloud"
  | "rack"
  | "server"
  | "storage"
  | "shield"
  | "doc"
  | "diamond"
  | "hex"
  | "container"
  | "person"
  | "building"
  | "router"
  | "switch"
  | "firewall"
  | "balancer"
  | "ap"
  | "vpn"
  | "ids"
  | "gateway"
  | "queue"
  | "cache"
  | "cdn"
  | "pipeline"
  | "mesh"
  | "sofa"
  | "bed"
  | "table"
  | "chair"
  | "cabinet"
  | "kitchen"
  | "bath"
  | "stair"
  | "elevator"
  | "door"
  | "window"
  | "appliance"
  | "plant"
  | "rug"
  | "lamp"
  | "valve"
  | "pump"
  | "fan"
  | "motor"
  | "pipe"
  | "tank"
  | "hx"
  | "filter"
  | "phone"
  | "browser"
  | "button"
  | "chart"
  | "nodes"
  | "lock"
  | "id"
  | "alert"
  | "log"
  | "api"
  | "stream"
  | "gear"
  | "stack"
  | "wave";

export type GlyphSpec = {
  slug: string;
  name: string;
  kind: GlyphKind;
  /** 图形里的短标注；省略时用 name 的前 6 个字符 */
  label?: string;
  w?: number;
  h?: number;
};

export function arcPoints(cx: number, cy: number, r: number, from: number, to: number, steps = 10): Pt[] {
  const points: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return points;
}

export function cloudPath(d: Pen, x: number, y: number, w: number, h: number) {
  const r = h * 0.3;
  d.unit(() => {
    d.ellipse(x + w * 0.02, y + h * 0.35, r * 1.7, r * 1.7, { fill: "head" });
    d.ellipse(x + w * 0.2, y + h * 0.12, r * 2.1, r * 2.1, { fill: "head" });
    d.ellipse(x + w * 0.46, y, r * 2.3, r * 2.3, { fill: "head" });
    d.ellipse(x + w * 0.7, y + h * 0.2, r * 1.9, r * 1.9, { fill: "head" });
    d.ellipse(x + w * 0.78, y + h * 0.45, r * 1.5, r * 1.5, { fill: "head" });
    d.box(x + w * 0.08, y + h * 0.45, w * 0.78, h * 0.42, { fill: "head", sw: 0 });
  });
}

export function cylinderShape(d: Pen, x: number, y: number, w: number, h: number, fill: "head" | "wash" = "head") {
  d.unit(() => {
    d.box(x, y + h * 0.12, w, h * 0.76, { fill, sw: 2 });
    d.ellipse(x, y, w, h * 0.24, { fill, sw: 2 });
    d.ellipse(x, y + h * 0.76, w, h * 0.24, { fill, sw: 2 });
  });
}

/** 通用图标：每个元件一张可编辑线框图 */
export function glyph(
  d: Pen,
  kind: GlyphKind,
  label: string,
  w = 104,
  h = 64,
): void {
  const cx = w / 2;
  const cy = h / 2;
  const small = label.length > 7 ? 8 : 9;
  switch (kind) {
    case "round":
      d.box(0, 0, w, h, { round: true, text: label, size: 10 });
      break;
    case "circle":
      d.ellipse(0, 0, h, h, { text: label.slice(0, 4), size: small });
      d.text(h + 8, cy, label, { size: small, color: "muted", align: "left" });
      break;
    case "cylinder":
      cylinderShape(d, 0, 0, w, h);
      d.text(cx, cy + 2, label, { size: small });
      break;
    case "cloud":
      cloudPath(d, 0, 0, w, h);
      d.text(cx, cy + 2, label, { size: small });
      break;
    case "rack":
      d.box(0, 0, w, h, { fill: "head" });
      for (let y = 9; y < h - 6; y += 11) {
        d.box(7, y, w - 14, 7, { fill: "wash", sw: 1 });
        d.ellipse(w - 15, y + 2, 3, 3, { fill: "accent", stroke: "accent", sw: 1 });
      }
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "server":
      d.box(0, 0, w, h * 0.54, { fill: "head", round: true });
      d.line([[8, h * 0.2], [w - 8, h * 0.2]], { sw: 1, stroke: "muted" });
      d.line([[8, h * 0.36], [w - 8, h * 0.36]], { sw: 1, stroke: "muted" });
      d.ellipse(w - 14, 6, 4, 4, { fill: "accent", stroke: "accent", sw: 1 });
      d.text(cx, h * 0.72, label, { size: small, color: "muted" });
      break;
    case "storage":
      cylinderShape(d, 0, 0, w, h);
      d.line([[10, h * 0.38], [w - 10, h * 0.38]], { sw: 1, stroke: "muted" });
      d.line([[10, h * 0.62], [w - 10, h * 0.62]], { sw: 1, stroke: "muted" });
      d.text(cx, cy, label, { size: small });
      break;
    case "shield":
      d.poly([[cx, 0], [w - 4, 12], [w - 10, h - 10], [cx, h], [10, h - 10], [4, 12]], { fill: "head" });
      d.text(cx, cy, label, { size: small });
      break;
    case "doc":
      d.poly([[0, 0], [w - 18, 0], [w, 18], [w, h], [0, h]], { fill: "head" });
      d.line([[w - 18, 0], [w - 18, 18], [w, 18]], { sw: 1, stroke: "muted" });
      d.text(cx, cy + 2, label, { size: small });
      break;
    case "diamond":
      d.diamond(0, 0, w, h, { text: label, size: small });
      break;
    case "hex":
      d.poly([[18, 0], [w - 18, 0], [w, cy], [w - 18, h], [18, h], [0, cy]], { fill: "head" });
      d.text(cx, cy, label, { size: small });
      break;
    case "container":
      d.box(0, 0, w, h, { fill: "head" });
      d.box(0, 0, w, 13, { fill: "wash", sw: 1 });
      d.text(cx, 27, label, { size: small });
      break;
    case "person":
      d.unit(() => {
        d.ellipse(cx - 9, 2, 18, 18);
        d.line([[cx, 20], [cx, 42]]);
        d.line([[cx - 13, 28], [cx + 13, 28]]);
        d.line([[cx, 42], [cx - 10, 58]]);
        d.line([[cx, 42], [cx + 10, 58]]);
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "building":
      d.box(10, 10, w - 20, h - 10, { fill: "head" });
      for (let y = 20; y < h - 10; y += 12) {
        for (let x = 18; x < w - 18; x += 14) d.box(x, y, 7, 7, { fill: "wash", sw: 1 });
      }
      d.text(cx, h * 0.5, label, { size: small });
      break;
    case "router":
      d.unit(() => {
        d.ellipse(cx - 22, cy - 16, 44, 32, { fill: "head" });
        d.arrow([[cx, cy - 16], [cx, cy - 32]], { head: "arrow", sw: 1.5 });
        d.arrow([[cx + 22, cy], [cx + 38, cy]], { head: "arrow", sw: 1.5 });
        d.arrow([[cx, cy + 16], [cx, cy + 32]], { head: "arrow", sw: 1.5 });
        d.arrow([[cx - 22, cy], [cx - 38, cy]], { head: "arrow", sw: 1.5 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "switch":
      d.box(0, 10, w, h - 20, { fill: "head", round: true });
      for (let x = 10; x < w - 8; x += 12) d.box(x, h - 26, 7, 6, { fill: "wash", sw: 1 });
      d.text(cx, 24, label, { size: small });
      break;
    case "firewall":
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const offset = row % 2 ? -8 : 0;
          d.box(col * 22 + offset + 8, 6 + row * 19, 24, 17, { fill: row === 1 ? "wash" : "head", sw: 1 });
        }
      }
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "balancer":
      d.box(0, cy - 12, 28, 24, { fill: "accent", stroke: "accent", sw: 1 });
      d.arrow([[28, cy], [52, 14]], { head: "arrow", sw: 1.5 });
      d.arrow([[28, cy], [52, cy]], { head: "arrow", sw: 1.5 });
      d.arrow([[28, cy], [52, h - 14]], { head: "arrow", sw: 1.5 });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "ap":
      d.unit(() => {
        d.box(18, h - 26, w - 36, 18, { fill: "head", round: true });
        d.line([[cx - 6, h - 26], [cx - 6, h - 40]], { sw: 1 });
        d.line([[cx + 6, h - 26], [cx + 6, h - 40]], { sw: 1 });
        d.line(arcPoints(cx, h - 26, 24, 205, 335, 8), { sw: 1, stroke: "accent" });
        d.line(arcPoints(cx, h - 26, 34, 215, 325, 8), { sw: 1, stroke: "accent" });
      });
      d.text(cx, h - 4, label, { size: 8, color: "muted" });
      break;
    case "vpn":
      d.unit(() => {
        d.box(4, 10, w - 8, h - 20, { fill: "head", round: true });
        d.ellipse(cx - 13, cy - 9, 26, 20, { sw: 1 });
        d.line([[cx - 13, cy + 1], [cx + 13, cy + 1]], { sw: 1 });
        d.line([[cx, cy - 9], [cx, cy + 11]], { sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "ids":
      d.unit(() => {
        d.poly([[cx, 0], [w - 4, 12], [w - 10, h - 10], [cx, h], [10, h - 10], [4, 12]], { fill: "head" });
        d.line([[cx - 16, cy], [cx - 4, cy + 10], [cx + 18, cy - 12]], { sw: 2, stroke: "accent" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "gateway":
      d.box(0, 12, w, h - 24, { round: true, fill: "head" });
      d.line([[10, cy], [w - 10, cy]], { sw: 1, stroke: "muted" });
      d.text(cx, 24, label, { size: small });
      break;
    case "queue":
      d.box(0, 10, w, h - 20, { fill: "head" });
      for (let x = 8; x < w - 8; x += 14) d.box(x, 18, 8, h - 36, { fill: "wash", sw: 1 });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "cache":
      cylinderShape(d, 0, 0, w * 0.7, h);
      d.text(w * 0.35, cy, label, { size: small });
      break;
    case "cdn":
      d.unit(() => {
        d.ellipse(0, 0, w * 0.7, h * 0.7, { fill: "head" });
        d.ellipse(w * 0.22, 0, w * 0.26, h * 0.7, { sw: 1 });
        d.line([[0, h * 0.35], [w * 0.7, h * 0.35]], { sw: 1, stroke: "muted" });
        d.line([[w * 0.35, 0], [w * 0.35, h * 0.7]], { sw: 1, stroke: "muted" });
      });
      d.text(w * 0.35, h * 0.82, label, { size: small, color: "muted" });
      break;
    case "pipeline":
      for (let i = 0; i < 3; i += 1) {
        d.box(i * 34, cy - 12, 26, 24, { fill: i === 1 ? "accent" : "head", sw: 1.5 });
        if (i < 2) d.arrow([[i * 34 + 26, cy], [i * 34 + 34, cy]], { head: "arrow", sw: 1.5 });
      }
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "mesh":
      d.unit(() => {
        const pts: Pt[] = [[10, cy], [cx, 12], [w - 10, cy], [cx, h - 12]];
        pts.forEach(([x, y]) => d.ellipse(x - 8, y - 8, 16, 16, { fill: "head" }));
        d.line([pts[0], pts[1], pts[2], pts[3], pts[0]], { sw: 1, stroke: "muted" });
        d.line([pts[0], pts[2]], { sw: 1, stroke: "muted", dash: true });
        d.line([pts[1], pts[3]], { sw: 1, stroke: "muted", dash: true });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "sofa":
      d.unit(() => {
        d.box(0, 14, w, 12, { fill: "head", round: true });
        d.box(6, 26, w - 12, 24, { fill: "head", round: true });
        d.box(0, 26, 10, 30, { fill: "wash", round: true, sw: 1 });
        d.box(w - 10, 26, 10, 30, { fill: "wash", round: true, sw: 1 });
      });
      d.text(cx, h - 4, label, { size: small, color: "muted" });
      break;
    case "bed":
      d.unit(() => {
        d.box(0, 6, w, 8, { fill: "wash", sw: 1 });
        d.box(6, 14, w - 12, h - 28, { fill: "head", round: true });
        d.box(12, 18, w * 0.28, 16, { round: true, sw: 1 });
        d.box(w * 0.34, 18, w * 0.28, 16, { round: true, sw: 1 });
        d.line([[8, 40], [w - 8, 40]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h - 4, label, { size: small, color: "muted" });
      break;
    case "table":
      d.unit(() => {
        d.box(4, 12, w - 8, 22, { fill: "head", round: true });
        d.line([[14, 34], [14, h - 4]], { sw: 1 });
        d.line([[w - 14, 34], [w - 14, h - 4]], { sw: 1 });
      });
      d.text(cx, 23, label, { size: small });
      break;
    case "chair":
      d.unit(() => {
        d.box(22, 10, w - 44, 16, { fill: "head", round: true, sw: 1.5 });
        d.box(26, 26, w - 52, 16, { round: true, sw: 1.5 });
        d.line([[30, 42], [24, h - 4]], { sw: 1 });
        d.line([[w - 30, 42], [w - 24, h - 4]], { sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "cabinet":
      d.unit(() => {
        d.box(4, 0, w - 8, h, { fill: "head", sw: 1.5 });
        d.line([[cx, 0], [cx, h]], { sw: 1, stroke: "muted" });
        d.line([[cx - 10, cy - 7], [cx - 10, cy + 7]], { sw: 1, stroke: "muted" });
        d.line([[cx + 10, cy - 7], [cx + 10, cy + 7]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, cy, label, { size: small });
      break;
    case "kitchen":
      d.unit(() => {
        d.box(0, 10, w, h - 20, { fill: "head", sw: 1.5 });
        d.ellipse(14, 18, 24, 18, { fill: "wash", sw: 1 });
        d.box(w - 40, 18, 30, 20, { fill: "wash", sw: 1 });
        d.ellipse(w - 36, 22, 6, 6, { sw: 1 });
        d.ellipse(w - 22, 30, 6, 6, { sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "bath":
      d.unit(() => {
        d.box(0, 6, w, h - 12, { fill: "head", round: true, sw: 1.5 });
        d.ellipse(10, 14, w - 20, h - 28, { fill: "wash", sw: 1 });
        d.line([[cx, 18], [cx, 30]], { sw: 1 });
        d.line([[cx - 8, 30], [cx + 8, 30]], { sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "stair":
      d.unit(() => {
        for (let i = 0; i < 6; i += 1) {
          d.box(i * 14, h - 12 - i * 8, 30, 8, { fill: "head", sw: 1 });
        }
        d.arrow([[0, h - 4], [w - 12, 6]], { head: "arrow", sw: 1.5 });
      });
      d.text(w - 10, h + 9, label, { size: small, color: "muted", align: "right" });
      break;
    case "elevator":
      d.unit(() => {
        d.box(12, 0, w - 24, h, { fill: "head", sw: 1.5 });
        d.line([[cx, 0], [cx, h]], { sw: 1, stroke: "muted" });
        d.arrow([[cx - 8, 20], [cx - 8, 8]], { head: "arrow", sw: 1 });
        d.arrow([[cx + 8, 8], [cx + 8, 20]], { head: "arrow", sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "door":
      d.unit(() => {
        d.line([[0, h - 8], [w, h - 8]], { sw: 2 });
        d.line([[6, h - 8], [6, 14]], { sw: 1.5 });
        d.line(arcPoints(6, h - 8, w - 12, 270, 360, 8), { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "window":
      d.unit(() => {
        d.line([[0, cy], [w, cy]], { sw: 1 });
        d.line([[0, cy - 6], [w, cy - 6]], { sw: 1, stroke: "muted" });
        d.line([[0, cy + 6], [w, cy + 6]], { sw: 1, stroke: "muted" });
        for (let x = 12; x < w; x += 18) d.line([[x, cy - 6], [x, cy + 6]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "appliance":
      d.unit(() => {
        d.box(6, 0, w - 12, h, { fill: "head", round: true });
        d.line([[6, 18], [w - 6, 18]], { sw: 1, stroke: "muted" });
        d.ellipse(w - 26, 7, 8, 8, { sw: 1 });
        d.ellipse(w - 40, 7, 8, 8, { sw: 1 });
      });
      d.text(cx, cy + 5, label, { size: small });
      break;
    case "plant":
      d.unit(() => {
        d.poly([[cx - 14, h - 22], [cx + 14, h - 22], [cx + 10, h], [cx - 10, h]], { fill: "wash" });
        d.ellipse(cx - 20, 8, 26, 24, { fill: "head", sw: 1.5 });
        d.ellipse(cx + 2, 0, 26, 24, { fill: "head", sw: 1.5 });
        d.ellipse(cx + 12, 20, 26, 24, { fill: "head", sw: 1.5 });
        d.line([[cx, h - 22], [cx, 28]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "rug":
      d.unit(() => {
        d.box(0, 8, w, h - 16, { round: true, fill: "wash", sw: 1 });
        for (let x = 10; x < w - 10; x += 16) d.line([[x, 14], [x, h - 14]], { sw: 1, stroke: "faint" });
      });
      d.text(cx, cy, label, { size: small });
      break;
    case "lamp":
      d.unit(() => {
        d.poly([[cx - 20, 8], [cx + 20, 8], [cx + 12, 30], [cx - 12, 30]], { fill: "head" });
        d.line([[cx, 30], [cx, h - 8]], { sw: 1.5 });
        d.line([[cx - 14, h - 8], [cx + 14, h - 8]], { sw: 2 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "valve":
      d.unit(() => {
        d.poly([[10, cy], [cx - 8, cy - 16], [cx - 8, cy + 16]], { fill: "head" });
        d.poly([[w - 10, cy], [cx + 8, cy - 16], [cx + 8, cy + 16]], { fill: "head" });
        d.line([[cx, 8], [cx, cy - 16]], { sw: 1 });
        d.line([[cx - 8, 8], [cx + 8, 8]], { sw: 2 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "pump":
      d.unit(() => {
        d.ellipse(10, 12, 44, 44, { fill: "head" });
        d.poly([[54, 34], [w, 34], [w, 52], [54, 52]], { fill: "head" });
        d.line([[32, 0], [32, 12]], { sw: 1.5 });
        d.text(32, cy, label, { size: 8 });
      });
      break;
    case "fan":
      d.unit(() => {
        d.box(0, 0, w, h, { fill: "head", round: true });
        d.ellipse(cx - 18, cy - 18, 36, 36, { sw: 1 });
        d.line([[cx, cy], [cx + 18, cy - 10]], { sw: 1.5 });
        d.line([[cx, cy], [cx - 18, cy + 8]], { sw: 1.5 });
        d.line([[cx, cy], [cx + 6, cy + 20]], { sw: 1.5 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "motor":
      d.unit(() => {
        d.box(0, 12, w - 20, h - 24, { round: true, fill: "head" });
        d.line([[14, 0], [14, 12]], { sw: 2 });
        d.line([[w - 6, 12], [w - 6, h - 12]], { sw: 1 });
        d.text(cx - 6, cy, "M", { size: 12 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "pipe":
      d.line([[0, cy], [w, cy]], { sw: 4, stroke: "muted" });
      d.line([[0, cy - 8], [w, cy - 8]], { sw: 1, stroke: "faint" });
      d.line([[0, cy + 8], [w, cy + 8]], { sw: 1, stroke: "faint" });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "tank":
      d.unit(() => {
        d.box(10, 10, w - 20, h - 20, { fill: "head" });
        d.ellipse(10, 0, w - 20, 20, { fill: "head" });
        d.ellipse(10, h - 20, w - 20, 20, { fill: "head" });
        d.line([[w - 10, h - 4], [w + 2, h - 4]], { sw: 3, stroke: "muted" });
      });
      d.text(cx, cy, label, { size: small });
      break;
    case "hx":
      d.unit(() => {
        d.ellipse(8, 10, 24, h - 20, { fill: "head" });
        d.ellipse(w - 32, 10, 24, h - 20, { fill: "head" });
        for (let x = 32; x < w - 32; x += 10) {
          d.line([[x, 18], [x + 6, h - 18]], { sw: 1, stroke: "muted" });
        }
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "filter":
      d.unit(() => {
        d.box(0, 8, w, h - 16, { fill: "head" });
        for (let x = 12; x < w - 8; x += 10) d.line([[x, 14], [x - 6, h - 14]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, cy, label, { size: small });
      break;
    case "phone":
      d.unit(() => {
        d.box(24, 0, w - 48, h, { round: true, fill: "head", sw: 1.5 });
        d.box(32, 9, w - 64, h - 22, { fill: "wash", sw: 1 });
        d.line([[cx - 8, h - 5], [cx + 8, h - 5]], { sw: 1.5 });
      });
      d.text(cx, cy, label, { size: 7 });
      break;
    case "browser":
      d.unit(() => {
        d.box(0, 0, w, h, { fill: "head", round: true, sw: 1.5 });
        d.box(0, 0, w, 12, { fill: "wash", sw: 1 });
        d.ellipse(6, 4, 4, 4, { sw: 1 });
        d.ellipse(14, 4, 4, 4, { sw: 1 });
        d.line([[8, 28], [w - 8, 28]], { sw: 1, stroke: "muted" });
        d.text(cx, cy + 8, label, { size: small });
      });
      break;
    case "button":
      d.box(8, 16, w - 16, h - 32, { round: true, fill: "accent", stroke: "accent", text: label, size: small });
      break;
    case "chart":
      d.unit(() => {
        d.line([[10, h - 8], [10, 8], [w - 6, 8]], { sw: 1.5 });
        const bars = [24, 38, 30, 48];
        bars.forEach((height, i) => d.box(18 + i * 19, h - 10 - height, 12, height, { fill: i === 2 ? "accent" : "wash", sw: 1 }));
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "nodes":
      d.unit(() => {
        d.ellipse(0, cy - 9, 18, 18, { fill: "head" });
        d.ellipse(w - 18, 8, 18, 18, { fill: "head" });
        d.ellipse(w - 18, h - 26, 18, 18, { fill: "head" });
        d.line([[18, cy], [w - 18, 17]], { sw: 1, stroke: "muted" });
        d.line([[18, cy], [w - 18, h - 17]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "lock":
      d.unit(() => {
        d.box(14, 26, w - 28, h - 28, { fill: "head", round: true });
        d.line(arcPoints(cx, 30, 16, 180, 360, 8), { sw: 2 });
        d.ellipse(cx - 3, 40, 6, 8, { fill: "wash", sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "id":
      d.unit(() => {
        d.box(0, 8, w, h - 16, { fill: "head", round: true });
        d.ellipse(10, 18, 20, 22, { fill: "wash", sw: 1 });
        d.line([[38, 20], [w - 10, 20]], { sw: 1, stroke: "muted" });
        d.line([[38, 30], [w - 24, 30]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "alert":
      d.unit(() => {
        d.poly([[cx, 4], [w - 6, h - 6], [6, h - 6]], { fill: "head" });
        d.line([[cx, 22], [cx, h - 20]], { sw: 2, stroke: "accent" });
        d.ellipse(cx - 2, h - 16, 4, 4, { fill: "accent", stroke: "accent", sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "log":
      d.unit(() => {
        d.box(0, 0, w, h, { fill: "head" });
        for (let y = 12; y < h - 6; y += 10) d.line([[8, y], [w - 8 - (y % 3) * 8, y]], { sw: 1, stroke: "muted" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "api":
      d.unit(() => {
        d.box(4, 8, w - 8, h - 16, { fill: "head", round: true });
        d.text(cx, cy, "{ }", { size: 13, font: "code" });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "stream":
      d.unit(() => {
        for (let i = 0; i < 3; i += 1) {
          d.box(0, 8 + i * 19, w - i * 12, 13, { fill: i === 1 ? "wash" : "head", sw: 1 });
          d.arrow([[w - 22, 14 + i * 19], [w - 4, 14 + i * 19]], { head: "arrow", sw: 1 });
        }
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "gear":
      d.unit(() => {
        d.ellipse(cx - 18, cy - 18, 36, 36, { fill: "head" });
        for (let i = 0; i < 8; i += 1) {
          const a = (i * Math.PI) / 4;
          d.line([
            [cx + Math.cos(a) * 18, cy + Math.sin(a) * 18],
            [cx + Math.cos(a) * 26, cy + Math.sin(a) * 26],
          ], { sw: 2 });
        }
        d.ellipse(cx - 6, cy - 6, 12, 12, { sw: 1 });
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "stack":
      d.unit(() => {
        for (let i = 0; i < 3; i += 1) {
          d.poly([[cx, 6 + i * 16], [w - 6, 16 + i * 16], [cx, 26 + i * 16], [6, 16 + i * 16]], { fill: i === 1 ? "accent" : "head", sw: 1.5 });
        }
      });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    case "wave":
      d.line(arcPoints(cx, cy, 16, 200, 340, 8).concat(arcPoints(cx, cy, 26, 200, 340, 8)), { sw: 1.5, stroke: "accent" });
      d.text(cx, h + 9, label, { size: small, color: "muted" });
      break;
    default:
      d.box(0, 0, w, h, { round: true, text: label, size: 10 });
  }
}

export function makeGlyphComponent(
  p: Palette,
  prefix: string,
  spec: GlyphSpec,
): Skeleton[] {
  const d = new Pen(prefix, p);
  glyph(d, spec.kind, spec.label ?? spec.name, spec.w, spec.h);
  return d.els;
}

/** 带标题的图框（工程图纸模板共用） */
export function drawingFrame(
  d: Pen,
  p: Palette,
  title: string,
  code: string,
  opts: { w?: number; h?: number; titleBlock?: boolean } = {},
) {
  const w = opts.w ?? 620;
  const h = opts.h ?? 420;
  d.box(0, 0, w, h, { stroke: "ink", sw: 2 });
  d.box(10, 10, w - 20, h - 20, { stroke: "muted", sw: 1 });
  const x0 = 10;
  const y0 = 10;
  const innerW = w - 20;
  const innerH = h - 20;
  // 轴网：顶部与左侧刻度
  for (let x = 40; x < innerW - 20; x += 40) {
    d.line([[x0 + x, y0], [x0 + x, y0 + 14]], { sw: 1, stroke: "faint" });
    d.line([[x0 + x, y0 + innerH - 14], [x0 + x, y0 + innerH]], { sw: 1, stroke: "faint" });
  }
  for (let y = 40; y < innerH - 20; y += 40) {
    d.line([[x0, y0 + y], [x0 + 14, y0 + y]], { sw: 1, stroke: "faint" });
    d.line([[x0 + innerW - 14, y0 + y], [x0 + innerW, y0 + y]], { sw: 1, stroke: "faint" });
  }
  if (opts.titleBlock !== false) {
    const bw = 190;
    const bh = 74;
    const bx = w - 10 - bw;
    const by = h - 10 - bh;
    d.unit(() => {
      d.box(bx, by, bw, bh, { fill: "head", sw: 1.5 });
      d.line([[bx, by + 24], [bx + bw, by + 24]], { sw: 1, stroke: "muted" });
      d.line([[bx, by + 48], [bx + bw, by + 48]], { sw: 1, stroke: "muted" });
      d.line([[bx + 100, by + 48], [bx + 100, by + bh]], { sw: 1, stroke: "muted" });
      d.text(bx + 8, by + 12, title, { size: 9, align: "left" });
      d.text(bx + 8, by + 36, `图号 ${code}`, { size: 8, align: "left", color: "muted" });
      d.text(bx + 8, by + 61, "Sakura 自绘线框", { size: 7.5, align: "left", color: "muted" });
      d.text(bx + 145, by + 61, "1:100", { size: 7.5, align: "right", color: "muted" });
    });
  }
  return { w, h, innerW, innerH };
}

/** 折线箭头快捷方式：给拓扑图用 */
export function link(d: Pen, a: { x: number; y: number }, b: { x: number; y: number }, head: "arrow" | "triangle" = "arrow") {
  d.arrow([[a.x, a.y], [b.x, b.y]], { head, sw: 1.5, stroke: "muted" });
}

/** 标准图例条目 */
export function legendRow(d: Pen, x: number, y: number, kind: GlyphKind, label: string) {
  d.box(x, y, 26, 18, { sw: 1, round: true });
  d.text(x + 38, y + 9, label, { size: 9, align: "left", color: "muted" });
}

/**
 * 补齐「每个元件至少被一张模板引用」：未手动归类的元件按顺序轮转补到模板末尾。
 * 归属表优先保留人工编排，自动补齐只兜底，避免二级视图出现孤立条目。
 */
export function ensureCoverage(
  map: Record<string, readonly string[]>,
  templateSlugs: readonly string[],
  componentSlugs: readonly string[],
): Record<string, readonly string[]> {
  const used = new Set(Object.values(map).flat());
  const missing = componentSlugs.filter((slug) => !used.has(slug));
  if (!missing.length || !templateSlugs.length) return map;
  const result: Record<string, readonly string[]> = { ...map };
  missing.forEach((slug, index) => {
    const template = templateSlugs[index % templateSlugs.length];
    result[template] = [...(result[template] ?? []), slug];
  });
  return result;
}

export type PanelNode = {
  label: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill?: "head" | "wash" | "accent";
  round?: boolean;
  dash?: boolean;
};

/** 通用面板式工程图：节点 + 连线 + 注释，P1 各类系统图共用 */
export function panelTemplate(
  p: Palette,
  prefix: string,
  title: string,
  nodes: PanelNode[],
  links: Array<[number, number]>,
  notes: string[] = [],
  size: { w?: number; h?: number } = {},
): Skeleton[] {
  const d = new Pen(prefix, p);
  const w = size.w ?? 640;
  const h = size.h ?? 380;
  d.box(10, 10, w - 20, h - 20, { dash: true, sw: 1, stroke: "faint" });
  d.text(24, 30, title, { size: 10, align: "left", color: "muted" });
  const boxes = nodes.map((node) =>
    d.box(node.x, node.y, node.w ?? 112, node.h ?? 48, {
      fill: node.fill ?? "head",
      round: node.round,
      dash: node.dash,
      text: node.label,
      size: 9,
    }),
  );
  links.forEach(([from, to]) => {
    const a = nodes[from];
    const b = nodes[to];
    if (!a || !b) return;
    const aw = a.w ?? 112;
    const ah = a.h ?? 48;
    const bw = b.w ?? 112;
    const bh = b.h ?? 48;
    d.arrow(
      [[a.x + aw / 2, a.y + ah / 2], [b.x + bw / 2, b.y + bh / 2]],
      { head: "arrow", sw: 1.2, stroke: "muted" },
    );
  });
  notes.forEach((note, index) => {
    d.text(24, h - 34 + index * 14, note, { size: 8, align: "left", color: "faint" });
  });
  void boxes;
  return d.els;
}
