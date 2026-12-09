#!/usr/bin/env node
/**
 * 把 Excalidraw 内部的 `Fonts` 注册器暴露到包入口。
 *
 * 背景：0.18.1 的 `Fonts.register()` 是 private static，运行时存在但包入口没有导出。
 * 素材册需要把账号字体注册进画板字体选择器，只能在安装后对 dist 做幂等补丁：
 *
 * 1. `dist/types/excalidraw/index.d.ts`：补 `export { Fonts }` 与 `FontMetadata` 类型；
 * 2. 生产包：chunk 里给 `Fonts` 类补一个 `export { X as Fonts }`，入口再 re-export；
 * 3. 开发包：chunk 已经导出 `Fonts`，只需要在入口补 re-export。
 *
 * 补丁只依赖稳定的源码特征（`loadedFontsCache` / `class`），版本不符或结构变化会
 * 明确报错退出，避免静默产出坏包。脚本幂等，可随每次 `npm install` 重复执行。
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EXCALIDRAW_VERSION = "0.18.1";
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(projectRoot, "package.json"));

function fail(message) {
  console.error(`[patch-excalidraw-fonts] ${message}`);
  process.exit(1);
}

function read(file) {
  return readFileSync(file, "utf8");
}

function write(file, content) {
  writeFileSync(file, content, "utf8");
}

let entry;
try {
  entry = require.resolve("@excalidraw/excalidraw");
} catch {
  // 尚未安装依赖：交给正常安装流程，下一次 postinstall 再处理
  console.log("[patch-excalidraw-fonts] @excalidraw/excalidraw 未安装，跳过");
  process.exit(0);
}

const packageRoot = resolve(dirname(entry), "..", "..");
const packageJsonPath = join(packageRoot, "package.json");
if (!existsSync(packageJsonPath)) {
  fail(`找不到 Excalidraw package.json: ${packageJsonPath}`);
}
const version = JSON.parse(read(packageJsonPath)).version;
if (version !== EXCALIDRAW_VERSION) {
  fail(`只支持 @excalidraw/excalidraw@${EXCALIDRAW_VERSION}，当前 ${version}；请先核对源码再更新本脚本`);
}

const distDir = join(packageRoot, "dist");
const prodDir = join(distDir, "prod");
const devDir = join(distDir, "dev");
const typesIndexPath = join(distDir, "types", "excalidraw", "index.d.ts");

function chunkFiles(dir) {
  if (!existsSync(dir)) fail(`缺少目录: ${dir}`);
  return readdirSync(dir).filter((name) => /^chunk-.*\.js$/.test(name));
}

/** 找到包含 `loadedFontsCache` 的 chunk（Fonts 类所在） */
function findFontsChunk(dir) {
  for (const file of chunkFiles(dir)) {
    const content = read(join(dir, file));
    if (content.includes("loadedFontsCache")) {
      return { file, content };
    }
  }
  return fail(`${dir} 下找不到 Fonts chunk（loadedFontsCache）`);
}

/** 从 `loadedFontsCache` 出现位置向前找最近的 `var X=class X{`，X 即 Fonts 类局部名 */
function fontClassBefore(content, index) {
  const prefix = content.slice(0, index);
  const matcher = /var\s+([A-Za-z_$][\w$]*)\s*=\s*class\s+\1\s*\{/g;
  let match;
  let last = null;
  while ((match = matcher.exec(prefix))) last = match;
  return last ? last[1] : null;
}

/** 判断 chunk 最后一个 export 块里是否已经导出外部名 `Fonts` */
function chunkExportsFonts(content) {
  const start = content.lastIndexOf("export {");
  const compactStart = content.lastIndexOf("export{");
  const from = Math.max(start, compactStart);
  if (from < 0) return false;
  const end = content.indexOf("}", from);
  if (end < 0) return false;
  return content
    .slice(from + "export".length, end)
    .replace(/[{}]/g, "")
    .split(",")
    .some((entry) => {
      const name = entry.trim().split(/\s+as\s+/).pop()?.trim();
      return name === "Fonts";
    });
}

function ensureExportedChunk(dir, chunk) {
  if (chunkExportsFonts(chunk.content)) return false;
  const className = fontClassBefore(chunk.content, chunk.content.indexOf("loadedFontsCache"));
  if (!className) {
    fail(`${dir}/${chunk.file} 里找不到 Fonts 类声明，补丁结构与当前版本不符`);
  }
  const marker = `export{${className} as Fonts};`;
  if (!chunk.content.includes(marker)) {
    write(join(dir, chunk.file), `${chunk.content.trimEnd()}\n${marker}\n`);
    return true;
  }
  return false;
}

function ensureIndexReexport(indexPath, chunkFile) {
  if (!existsSync(indexPath)) fail(`缺少入口文件: ${indexPath}`);
  const content = read(indexPath);
  if (/export\s*\{[^}]*\bFonts\b[^}]*\}/.test(content)) return false;
  const separator = content.includes("\n") ? " " : "";
  write(indexPath, `${content.trimEnd()}\nexport${separator}{ Fonts } from "./${chunkFile}";\n`);
  return true;
}

function ensureTypes() {
  const fontsDir = join(distDir, "types", "excalidraw", "fonts");
  if (!existsSync(join(fontsDir, "Fonts.d.ts")) || !existsSync(join(fontsDir, "FontMetadata.d.ts"))) {
    fail("types/excalidraw/fonts 下缺少 Fonts.d.ts 或 FontMetadata.d.ts");
  }
  let content = read(typesIndexPath);
  const hasFonts = /export\s*\{\s*Fonts\s*\}\s*from\s*["']\.\/fonts["']/.test(content);
  if (hasFonts) return false;
  content = `${content.trimEnd()}\nexport { Fonts } from "./fonts";\nexport type { ExcalidrawFontFaceDescriptor } from "./fonts";\nexport type { FontMetadata } from "./fonts/FontMetadata";\n`;
  write(typesIndexPath, content);
  return true;
}

const prodChunk = findFontsChunk(prodDir);
const devChunk = findFontsChunk(devDir);

const changes = [
  ensureTypes() ? "types" : null,
  ensureExportedChunk(prodDir, prodChunk) ? `prod/${prodChunk.file}` : null,
  ensureIndexReexport(join(prodDir, "index.js"), prodChunk.file) ? "prod/index.js" : null,
  ensureExportedChunk(devDir, devChunk) ? `dev/${devChunk.file}` : null,
  ensureIndexReexport(join(devDir, "index.js"), devChunk.file) ? "dev/index.js" : null,
].filter(Boolean);

if (changes.length) {
  console.log(`[patch-excalidraw-fonts] 已补丁 ${EXCALIDRAW_VERSION}: ${changes.join(", ")}`);
} else {
  console.log(`[patch-excalidraw-fonts] ${EXCALIDRAW_VERSION} 已是补丁状态`);
}
