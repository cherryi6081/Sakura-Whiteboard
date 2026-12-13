#!/usr/bin/env node
/**
 * 把 import_fonts.py 的产物落到本地存储，并把目录条目合并进共享清单。
 *
 * 做三件事：
 * 1. 读 `scripts/fonts/.out/manifest.json`，把每份 WOFF2 写入存储
 *    `fonts/<slug>/<chunk>-<sha256>.woff2`（与 `domain/storageKeys.ts` 的形状一致）；
 * 2. 合并进 `scripts/fonts/catalog.json`：同 slug 原位替换，新字体追加并分配稳定
 *    `excalidrawId`（10000 起，只增不减，保证画板里的数字 id 永远指向同一款字体）；
 * 3. 用 catalog.json 重写 `packages/shared/src/libraryFonts.ts` 里
 *    `BEGIN/END GENERATED FONTS` 之间的数组，并同步
 *    `apps/web/src/library/fonts/fontCount.generated.ts` 的条目数（素材册首帧只读计数）。
 *
 * 用法：
 *   node scripts/fonts/publish_fonts.mjs
 *   node scripts/fonts/publish_fonts.mjs --dry-run
 *   node scripts/fonts/publish_fonts.mjs --catalog-only
 *
 * 说明：只写本地磁盘驱动。S3 部署先本地发布，再跑 `npm run storage:migrate`
 * 把 `fonts/` 前缀同步过去。
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..", "..");
const CATALOG_PATH = join(HERE, "catalog.json");
const SHARED_CATALOG_PATH = join(REPO_ROOT, "packages", "shared", "src", "libraryFonts.ts");
/** 素材册首帧只读这个计数，避免为显示「多少款字体」把整份目录打进页面 chunk */
const WEB_FONT_COUNT_PATH = join(
  REPO_ROOT,
  "apps",
  "web",
  "src",
  "library",
  "fonts",
  "fontCount.generated.ts",
);

const BEGIN_MARK = "/* BEGIN GENERATED FONTS */";
const END_MARK = "/* END GENERATED FONTS */";
const BASE_FONT_ID = 10000;

/** 与 apps/server/src/domain/storageKeys.ts 的 font 形状保持一致 */
const FONT_KEY = /^fonts\/[a-z0-9-]{1,64}\/[0-9]{1,2}-[a-f0-9]{64}\.woff2$/;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const catalogOnly = args.includes("--catalog-only");
const manifestFlag = args.indexOf("--manifest");
const MANIFEST_PATH =
  manifestFlag >= 0 && args[manifestFlag + 1]
    ? resolve(args[manifestFlag + 1])
    : join(HERE, ".out", "manifest.json");
const MANIFEST_DIR = dirname(MANIFEST_PATH);

if (args.includes("--rewrite")) {
  const catalog = loadCatalog();
  writeSharedCatalog(catalog);
  console.log(`[publish-fonts] 已按当前 catalog 重写共享清单（${catalog.fonts.length} 款）`);
  process.exit(0);
}

function fail(message) {
  console.error(`[publish-fonts] ${message}`);
  process.exit(1);
}

function readEnv(file) {
  const values = {};
  if (!existsSync(file)) return values;
  for (const rawLine of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function resolveStorageRoot() {
  const env = { ...readEnv(join(REPO_ROOT, "apps", "server", ".env")), ...process.env };
  const driver = env.STORAGE_DRIVER || "local";
  if (driver !== "local") {
    fail(`当前 STORAGE_DRIVER=${driver}；请先本地发布，再运行 npm run storage:migrate 同步 fonts/ 前缀`);
  }
  const root = env.STORAGE_ROOT || ".storage";
  return resolve(REPO_ROOT, "apps", "server", root);
}

function writeObject(root, key, bytes) {
  const target = join(root, key);
  mkdirSync(dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.tmp`;
  writeFileSync(tmp, bytes);
  try {
    renameSync(tmp, target);
  } catch (err) {
    rmSync(tmp, { force: true });
    throw err;
  }
}

function loadCatalog() {
  if (!existsSync(CATALOG_PATH)) return { fonts: [] };
  const parsed = JSON.parse(readFileSync(CATALOG_PATH, "utf8"));
  if (!Array.isArray(parsed.fonts)) fail("catalog.json 缺少 fonts 数组");
  return parsed;
}

function mergeCatalog(catalog, manifestFonts) {
  const bySlug = new Map(catalog.fonts.map((font) => [font.slug, font]));
  let maxId = catalog.fonts.reduce(
    (max, font) => (Number.isFinite(font.excalidrawId) ? Math.max(max, font.excalidrawId) : max),
    BASE_FONT_ID - 1,
  );
  let added = 0;
  const familyTaken = new Set(catalog.fonts.map((font) => font.family));
  for (const font of manifestFonts) {
    // 分批并行时同名字体可能撞 slug，用源文件 sha 区分，避免互相覆盖
    let slug = font.slug;
    const sameSlug = bySlug.get(slug);
    if (sameSlug && font.sourceSha256 && sameSlug.sourceSha256 !== font.sourceSha256) {
      slug = `${slug.slice(0, 56)}-${font.sourceSha256.slice(0, 6)}`;
    }
    const existing = bySlug.get(slug);
    if (existing) {
      existing.name = font.name;
      existing.category = font.category;
      existing.styles = font.styles;
      existing.sample = font.sample;
      existing.formats = font.formats;
      existing.bytes = font.bytes;
      existing.preview = font.preview || undefined;
      existing.metrics = font.metrics;
      existing.source = font.source;
      existing.sourceSha256 = font.sourceSha256;
      existing.files = font.files;
      continue;
    }
    maxId += 1;
    // family 是 Excalidraw 的注册键，跨批次也可能重名，这里兜底加序号
    let family = font.family;
    let suffix = 2;
    while (familyTaken.has(family)) {
      family = `${font.family} ${suffix}`;
      suffix += 1;
    }
    familyTaken.add(family);
    const entry = { slug, excalidrawId: maxId, ...font, family };
    if (!entry.preview) delete entry.preview;
    catalog.fonts.push(entry);
    bySlug.set(slug, entry);
    added += 1;
  }
  return { added, maxId };
}

function renderTs(catalog) {
  const body = catalog.fonts
    .map((font) => JSON.stringify(font, null, 2).replace(/^/gm, "  "))
    .join(",\n");
  return `${BEGIN_MARK}\nexport const LIBRARY_FONTS: readonly LibraryFont[] = [\n${body}${
    body ? "\n" : ""
  }];\n${END_MARK}`;
}

function writeSharedCatalog(catalog) {
  if (!existsSync(SHARED_CATALOG_PATH)) fail(`找不到 ${SHARED_CATALOG_PATH}`);
  const source = readFileSync(SHARED_CATALOG_PATH, "utf8");
  const start = source.indexOf(BEGIN_MARK);
  const end = source.indexOf(END_MARK);
  if (start < 0 || end < 0 || end < start) {
    fail(`libraryFonts.ts 缺少生成区块标记：${BEGIN_MARK} / ${END_MARK}`);
  }
  const next = `${source.slice(0, start)}${renderTs(catalog)}${source.slice(end + END_MARK.length)}`;
  writeFileSync(SHARED_CATALOG_PATH, next, "utf8");
}

function writeWebFontCount(catalog) {
  const source = `/* 由 scripts/fonts/publish_fonts.mjs 生成，请勿手改。 */\n/** 字体目录条目数：素材册首帧统计与分类计数用它，避免为读一个数字解析整份目录 */\nexport const FONT_COUNT: number = ${catalog.fonts.length};\n`;
  writeFileSync(WEB_FONT_COUNT_PATH, source, "utf8");
}

function main() {
  if (!existsSync(MANIFEST_PATH)) fail(`找不到清单 ${MANIFEST_PATH}，请先运行 import_fonts.py`);
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const manifestFonts = Array.isArray(manifest.fonts) ? manifest.fonts : [];
  if (!manifestFonts.length) fail("清单里没有字体");

  const catalog = loadCatalog();
  const { added } = mergeCatalog(catalog, manifestFonts);

  if (!dryRun && !catalogOnly) {
    const root = resolveStorageRoot();
    let uploaded = 0;
    for (const font of manifestFonts) {
      for (const file of font.files) {
        const key = `fonts/${font.slug}/${file.name}`;
        if (!FONT_KEY.test(key)) fail(`存储 key 形状不合规：${key}`);
        const local = join(MANIFEST_DIR, "fonts", font.slug, file.name);
        if (!existsSync(local)) fail(`缺少分块文件 ${local}`);
        writeObject(root, key, readFileSync(local));
        uploaded += 1;
      }
    }
    console.log(`[publish-fonts] 已写入 ${uploaded} 个对象到 ${root}`);
  } else {
    console.log("[publish-fonts] 跳过上传（--dry-run / --catalog-only）");
  }

  catalog.updatedAt = new Date().toISOString();
  if (dryRun) {
    console.log(`[publish-fonts] dry-run：catalog 共 ${catalog.fonts.length} 款（新增 ${added}），未写文件`);
    return;
  }
  writeFileSync(CATALOG_PATH, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  writeSharedCatalog(catalog);
  writeWebFontCount(catalog);
  console.log(
    `[publish-fonts] 完成：catalog ${catalog.fonts.length} 款（新增 ${added}），已重写 libraryFonts.ts 生成区块与 fontCount.generated.ts`,
  );
}

main();
