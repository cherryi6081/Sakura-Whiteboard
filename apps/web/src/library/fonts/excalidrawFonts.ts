/**
 * 把账号字体注册进 Excalidraw。
 *
 * Excalidraw 0.18.1 的 `Fonts.register()` 是 private static；安装后的
 * `scripts/patch-excalidraw-fonts.mjs` 把 `Fonts` 从包入口暴露出来，这里通过
 * 运行时类型壳调用它，并把 font-family 写进 `FONT_FAMILY`：
 *
 * - `Fonts.register` 用 `FONT_FAMILY[family]` 作为注册表 id，所以必须先写 id；
 * - `FontPickerList` 在首次渲染时 `useMemo(..., [])` 读注册表，因此必须在
 *   `<Excalidraw>` 挂载前完成注册（见 `prepareBoardFonts`）；
 * - 文本元素的 `fontFamily` 存的就是这个数字 id，跨端一致要求 id 稳定，
 *   所以 id 来自目录条目的 `excalidrawId`（由导入脚本分配、永不复用）。
 *
 * 注意：字体文件走受保护的 `/api/...` 地址。Excalidraw 的 `ExcalidrawFontFace`
 * 会把非 `http`/`data`/`local:` 的 URI 当成相对 `EXCALIDRAW_ASSET_PATH` 的路径，
 * 缺省时甚至会落到 esm.sh；这里统一转成绝对同源地址再注册，
 * 且**不要**去改全局 `EXCALIDRAW_ASSET_PATH`（会把内置字体也带偏）。
 */
import { FONT_FAMILY, Fonts } from "@excalidraw/excalidraw";
import type { FontMetadata } from "@excalidraw/excalidraw";
import type { LibraryFont } from "@whiteboard/shared";
import { withBoardFontUris } from "./boardFontUrls";
import { ensureFontFaceStyles } from "./fontFaces";
import { FONTS } from "./fontItems";
import { installedFontSlugs, loadInstalledFonts } from "./installedFonts";

/** 避开 Excalidraw 内置 id（1..9、100、1000） */
export const BASE_FONT_ID = 10000;
/** 拉取账号字体不阻塞画板超过这个时间；超时按“暂无自定义字体”继续 */
const LOAD_TIMEOUT_MS = 3000;

type FontFaceDescriptor = {
  uri: string;
  descriptors?: FontFaceDescriptors;
};

type FontsRuntime = {
  register: (family: string, metadata: FontMetadata, ...fontFaces: FontFaceDescriptor[]) => unknown;
};

const registeredSlugs = new Set<string>();
const registeredIds = new Set<number>();

/** 已注册进 Excalidraw 的字体数字 id；缺字检测用它判断文本元素字体是否可用 */
export function registeredFontIds(): ReadonlySet<number> {
  return registeredIds;
}

function absoluteUri(uri: string): string {
  if (/^(?:https?:|data:|blob:|local:)/i.test(uri)) return uri;
  return new URL(uri, window.location.origin).href;
}

function descriptorsOf(font: LibraryFont, file: LibraryFont["files"][number]): FontFaceDescriptors {
  const descriptors: FontFaceDescriptors = {};
  if (file.weight) descriptors.weight = file.weight;
  if (file.style) descriptors.style = file.style;
  if (file.unicodeRange) descriptors.unicodeRange = file.unicodeRange;
  return descriptors;
}

/** 注册一批字体；重复调用只补未注册过的 slug */
export function registerAccountFonts(fonts: readonly LibraryFont[]): void {
  const familyIds = FONT_FAMILY as unknown as Record<string, number>;
  const runtime = Fonts as unknown as FontsRuntime;
  for (const font of fonts) {
    if (registeredSlugs.has(font.slug) || font.files.length === 0) continue;

    if (typeof familyIds[font.family] !== "number") {
      familyIds[font.family] = font.excalidrawId;
    }
    runtime.register.call(
      Fonts,
      font.family,
      // Excalidraw 的类型把它自己内置字体的 unitsPerEm 收窄成 1000|1024|2048，
      // 但运行时接受任意值；素材册字体实测有 256/512/800/950，这里只放宽类型。
      { metrics: font.metrics as unknown as FontMetadata["metrics"] },
      ...font.files.map((file) => ({ uri: absoluteUri(file.uri), descriptors: descriptorsOf(font, file) })),
    );
    registeredSlugs.add(font.slug);
    registeredIds.add(font.excalidrawId);
  }
}

/**
 * 用画板实际文本触发布局字形。
 *
 * 字形加载完成会触发浏览器 `document.fonts` 的 `loadingdone`，Excalidraw 监听后
 * 会清掉文本形状缓存并重绘（见其 App 内的监听），因此无需刷新页面。
 */
async function loadFontGlyphs(fonts: readonly LibraryFont[], sampleText: string): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  const text = sampleText.trim() || "Aa樱0123";
  const loading = Promise.all(
    fonts.map((font) =>
      document.fonts.load(`16px ${JSON.stringify(font.family)}`, text).catch(() => undefined),
    ),
  );
  // 字形分块可能较多：最多等 4 秒先给用户反馈，剩余分块加载完仍会触发画板重绘
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    await Promise.race([
      loading,
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, 4000);
      }),
    ]);
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/** 账号字体补齐后的即时生效：注入 `@font-face` → 注册 → 加载字形。 */
export async function activateAccountFonts(
  fonts: readonly LibraryFont[],
  sampleText = "Aa樱0123",
): Promise<void> {
  if (fonts.length === 0) return;
  ensureFontFaceStyles(fonts);
  registerAccountFonts(fonts);
  await loadFontGlyphs(fonts, sampleText);
}

/**
 * 场景携带字体（打开别人保存的板 / 旧快照）的即时生效：
 * 与账号字体同一套注册链路，区别只在文件地址换成板级接口——**不写入账号收藏**，
 * 因此不占 20 款上限，也不触发任何账号变更。
 */
export async function activateBoardFonts(
  fonts: readonly LibraryFont[],
  boardId: string,
  sampleText = "Aa樱0123",
): Promise<void> {
  if (fonts.length === 0 || !boardId) return;
  const boardFonts = fonts.map((font) => withBoardFontUris(font, boardId));
  ensureFontFaceStyles(boardFonts);
  registerAccountFonts(boardFonts);
  await loadFontGlyphs(boardFonts, sampleText);
}

/** 画板入口：在首次渲染 Excalidraw 前拉取并注册账号字体 */
export async function prepareBoardFonts(): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    await Promise.race([
      loadInstalledFonts(),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, LOAD_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
  const bySlug = new Map(FONTS.map((font) => [font.id, font]));
  const fonts = installedFontSlugs()
    .map((slug) => bySlug.get(slug))
    .filter((font): font is (typeof FONTS)[number] => Boolean(font));
  if (fonts.length === 0) return;
  ensureFontFaceStyles(fonts);
  registerAccountFonts(fonts);
}
