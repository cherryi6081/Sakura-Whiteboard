#!/usr/bin/env tsx
/**
 * 构建期把完整素材清单按包拆成静态 JSON（审计第 7 项）。
 *
 * 以前打开任意一个包的详情都要拉 `handbookCatalog.generated`（2.51MB / 639KB gzip）
 * 并在主线程 buildPacks 11,285 条素材；现在每个包各自一份
 * `apps/web/public/catalog/<slug>.json`，详情只取当前包，已添加的目录项也只取自己那几个。
 *
 * 产物结构与 `CatalogThemeSeed` 一致，运行时用 `buildTheme` 还原（配置仍在本目录
 * 的 `handbookCatalog.ts`）。素材重新导入后重跑本脚本：
 *   npx tsx scripts/covers/split_catalog_packs.ts
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG_THEMES } from "../../apps/web/src/library/emoji/handbookCatalog.generated";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = join(ROOT, "apps/web/public/catalog");
/** slug 会直接进 URL 与文件名，只接受小写字母、数字与连字符 */
const SLUG = /^[a-z0-9-]+$/;

mkdirSync(OUT_DIR, { recursive: true });
const written = new Set<string>();
let assets = 0;

for (const seed of CATALOG_THEMES) {
  if (!SLUG.test(seed.slug)) throw new Error(`slug 不合规：${seed.slug}`);
  const name = `${seed.slug}.json`;
  writeFileSync(join(OUT_DIR, name), JSON.stringify(seed), "utf8");
  written.add(name);
  assets += seed.assets.length;
}

// 清掉已经不在目录里的旧包，避免重新导入后残留过期 JSON
for (const file of readdirSync(OUT_DIR)) {
  if (file.endsWith(".json") && !written.has(file)) rmSync(join(OUT_DIR, file));
}

console.log(`已拆分 ${written.size} 个包 / ${assets} 条素材 → ${OUT_DIR}`);
