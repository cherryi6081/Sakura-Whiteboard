/**
 * 为素材册/字体选择器预览注入 `@font-face`。
 *
 * Excalidraw 会在加载场景字体时自己把 `FontFace` 注册进 `document.fonts`，
 * 但字体素材页与选择器首帧需要更早拿到字形，这里按目录条目补一份全局声明。
 * 同一 slug 只注入一次，重复调用无副作用。
 */
import type { LibraryFont, LibraryFontFile } from "@whiteboard/shared";

const injected = new Set<string>();

function cssFormat(uri: string): string {
  const clean = uri.split(/[?#]/)[0] ?? uri;
  const ext = clean.slice(clean.lastIndexOf(".") + 1).toLowerCase();
  switch (ext) {
    case "woff2":
      return "woff2";
    case "woff":
      return "woff";
    case "ttf":
      return "truetype";
    case "otf":
      return "opentype";
    default:
      return "";
  }
}

function escapeCssString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function fontFaceRule(font: LibraryFont, file: LibraryFontFile): string {
  const format = cssFormat(file.uri);
  const declarations = [
    `font-family:"${escapeCssString(font.family)}"`,
    `src:url("${escapeCssString(file.uri)}")${format ? ` format("${format}")` : ""}`,
    "font-display:swap",
  ];
  if (file.weight) declarations.push(`font-weight:${file.weight}`);
  if (file.style) declarations.push(`font-style:${file.style}`);
  if (file.unicodeRange) declarations.push(`unicode-range:${file.unicodeRange}`);
  return `@font-face{${declarations.join(";")}}`;
}

export function ensureFontFaceStyles(fonts: readonly LibraryFont[]): void {
  if (typeof document === "undefined") return;
  for (const font of fonts) {
    if (injected.has(font.slug) || font.files.length === 0) continue;
    injected.add(font.slug);
    const style = document.createElement("style");
    style.dataset.wbFontFace = font.slug;
    style.textContent = font.files.map((file) => fontFaceRule(font, file)).join("\n");
    document.head.append(style);
  }
}
