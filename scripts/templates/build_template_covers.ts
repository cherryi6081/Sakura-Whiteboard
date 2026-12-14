#!/usr/bin/env tsx
/**
 * 构建期生成工程模板包的卡片封面与整包体积（审计第 11 项）。
 *
 * 以前这两样都是在首帧之后用 `requestIdleCallback` 逐包现算：26 个包、1,131 个条目
 * 全量渲染一遍 SVG（本机约 320ms 主线程 + 3MB 常驻字符串），只是为了让列表能显示
 * 4 张封面和一个体积数字。现在改成构建期一次性产物：
 * - 封面：`apps/web/public/template-covers/<cat>/<seq>.svg`，卡片直接 `<img src>` 懒加载；
 * - 体积：按包汇总写进 `templateCovers.generated.ts`，运行时只查表。
 *
 * 产物里的 key 与运行时一致：封面按条目 id `<cat>.<slug>`，体积按包 id `template:<cat>`。
 * 模板增删改之后重跑本脚本：
 *   npx tsx scripts/templates/build_template_covers.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TEMPLATES } from "../../apps/web/src/library/templates";
import { COMPONENTS } from "../../apps/web/src/library/components";
import { templateBytes, templateSvg } from "../../apps/web/src/library/templates/files";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const COVER_DIR = join(ROOT, "apps/web/public/template-covers");
const GENERATED = join(ROOT, "apps/web/src/library/templates/templateCovers.generated.ts");
/** 与卡片封面格数一致；详情/插入仍用 `templates/files.ts` 按需渲染 */
const COVER_COUNT = 4;

const templates = [...TEMPLATES];
const components = [...COMPONENTS];

const cats: string[] = [];
for (const item of [...templates, ...components]) {
  if (!cats.includes(item.cat)) cats.push(item.cat);
}

const coverUrl: Record<string, string> = {};
const packBytes: Record<string, number> = {};

for (const cat of cats) {
  // 与 `buildTemplatePacks` 的包内顺序一致：先整图、后元件
  const items = [
    ...templates.filter((item) => item.cat === cat),
    ...components.filter((item) => item.cat === cat),
  ];
  mkdirSync(join(COVER_DIR, cat), { recursive: true });
  items.slice(0, COVER_COUNT).forEach((item, index) => {
    const name = `${String(index + 1).padStart(3, "0")}.svg`;
    writeFileSync(join(COVER_DIR, cat, name), templateSvg(item), "utf8");
    coverUrl[`${item.cat}.${item.slug}`] = `/template-covers/${cat}/${name}`;
  });
  packBytes[`template:${cat}`] = items.reduce((sum, item) => sum + templateBytes(item), 0);
}

const lines = [
  "/**",
  " * 工程模板包的卡片封面地址与整包体积（由构建期脚本生成，勿手改）。",
  " *",
  " * 重新生成：`npx tsx scripts/templates/build_template_covers.ts`",
  " * 封面产物在 `apps/web/public/template-covers/`，key 与运行时一致：",
  " * 封面按条目 id `<cat>.<slug>`，体积按包 id `template:<cat>`。",
  " */",
  `export const TEMPLATE_COVER_URL: Record<string, string> = ${JSON.stringify(coverUrl, null, 2)};`,
  "",
  `export const TEMPLATE_PACK_BYTES: Record<string, number> = ${JSON.stringify(packBytes, null, 2)};`,
  "",
];
writeFileSync(GENERATED, lines.join("\n"), "utf8");

console.log(
  `template covers: ${Object.keys(coverUrl).length} 张 / ${cats.length} 包；体积合计 ${Object.values(packBytes).reduce((a, b) => a + b, 0)}B`,
);
