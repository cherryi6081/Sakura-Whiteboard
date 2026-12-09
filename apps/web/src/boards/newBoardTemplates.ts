/**
 * 「新建白板」模板选择的数据层（纯函数，可在 Node 里单测）。
 *
 * 这里只负责三件事：
 * - 把已有工程模板（`TEMPLATES`）与素材主题包（表情 / 手账）整理成可展示的选项；
 * - 提供按分类 + 关键词筛选；
 * - 描述「建板时带什么初始内容」，并在会话存储里读写这份选择，
 *   交给白板页在画布就绪后落图（复用素材库已有的整包插入链路）。
 *
 * 模板内容本身仍由 `library/templates` 与 `library/emoji` 提供，这里不复制任何素材。
 */
import type { EmojiAsset } from "../library/emoji/types";
import { listThemes } from "../library/emoji/themes";
import { buildPacks } from "../library/page/libraryPageModel";
import { TEMPLATES, type Template, type TemplateCat } from "../library/templates";
import { CAT_LABEL } from "../library/catalog";

/** 建板时选择的初始内容；空白板不写会话存储 */
export type NewBoardChoice =
  | { kind: "blank" }
  | { kind: "template"; cat: TemplateCat; slug: string; name: string }
  | { kind: "pack"; packId: string; name: string; packKind: "emoji" | "sticker" };

/** 工程模板选项（列表与预览共用同一份模板对象） */
export type EngineeringTemplateOption = {
  key: string;
  cat: TemplateCat;
  slug: string;
  name: string;
  template: Template;
};

/** 素材主题包选项（只取表情包 / 手账素材两类） */
export type MaterialPackOption = {
  id: string;
  kind: "emoji" | "sticker";
  name: string;
  slug?: string;
  count: number;
  description: string;
  tags: string[];
  cover: EmojiAsset | null;
};

export type MaterialScope = "all" | "emoji" | "sticker";
export type TemplateScope = "all" | TemplateCat;

const PACK_KIND_LABEL: Record<"emoji" | "sticker", string> = {
  emoji: "表情包",
  sticker: "手账素材",
};

export function materialKindLabel(kind: "emoji" | "sticker"): string {
  return PACK_KIND_LABEL[kind];
}

/** 78 条工程模板：保持 `TEMPLATES` 的既有顺序，id 用 `cat.slug` 保证稳定 */
export function listEngineeringTemplates(
  templates: readonly Template[] = TEMPLATES,
): EngineeringTemplateOption[] {
  return templates.map((template) => ({
    key: `${template.cat}.${template.slug}`,
    cat: template.cat,
    slug: template.slug,
    name: template.name,
    template,
  }));
}

/** 素材主题包：只保留表情包 / 手账素材，工程模板包不在这里重复出现 */
export function listMaterialPacks(
  packs: ReturnType<typeof buildPacks> = buildPacks(listThemes(), []),
): MaterialPackOption[] {
  return packs
    .filter((pack) => pack.kind === "emoji" || pack.kind === "sticker")
    .map((pack) => ({
      id: pack.id,
      kind: pack.kind as "emoji" | "sticker",
      name: pack.name,
      slug: pack.slug,
      count: pack.count,
      description: pack.description,
      tags: pack.tags,
      cover: pack.assets[0] ?? null,
    }));
}

function matches(query: string, ...parts: Array<string | undefined>): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return parts.some((part) => part?.toLowerCase().includes(q));
}

export function filterEngineeringTemplates(
  options: readonly EngineeringTemplateOption[],
  scope: TemplateScope,
  query: string,
): EngineeringTemplateOption[] {
  return options.filter(
    (option) =>
      (scope === "all" || option.cat === scope) &&
      matches(query, option.name, CAT_LABEL[option.cat], option.slug),
  );
}

export function filterMaterialPacks(
  packs: readonly MaterialPackOption[],
  scope: MaterialScope,
  query: string,
): MaterialPackOption[] {
  return packs.filter(
    (pack) =>
      (scope === "all" || pack.kind === scope) &&
      matches(query, pack.name, pack.description, pack.tags.join(" "), materialKindLabel(pack.kind)),
  );
}

/** 新建面板里实际出现过的工程分类（按 `TEMPLATES` 顺序，不展示空分类） */
export function engineeringScopes(
  options: readonly EngineeringTemplateOption[],
): TemplateCat[] {
  const seen: TemplateCat[] = [];
  for (const option of options) {
    if (!seen.includes(option.cat)) seen.push(option.cat);
  }
  return seen;
}

/* ---------------- 会话内传递：建板 → 白板页落图 ---------------- */

/** 与素材库「整包插入」同一套思路：选择只在本标签页存活一次 */
export const NEW_BOARD_SEED_KEY = "sakura:newboard.seed";

export type NewBoardSeed =
  | { kind: "template"; cat: TemplateCat; slug: string }
  | { kind: "pack"; packId: string };

export function toNewBoardSeed(choice: NewBoardChoice): NewBoardSeed | null {
  if (choice.kind === "template") {
    return { kind: "template", cat: choice.cat, slug: choice.slug };
  }
  if (choice.kind === "pack") return { kind: "pack", packId: choice.packId };
  return null;
}

export function writeNewBoardSeed(choice: NewBoardChoice): void {
  const seed = toNewBoardSeed(choice);
  if (!seed) return;
  try {
    sessionStorage.setItem(NEW_BOARD_SEED_KEY, JSON.stringify(seed));
  } catch {
    /* 存储不可用时退化为空白板，不影响建板本身 */
  }
}

/** 读取并清掉，避免刷新 / 二次进板时重复落图 */
export function takeNewBoardSeed(): NewBoardSeed | null {
  try {
    const raw = sessionStorage.getItem(NEW_BOARD_SEED_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(NEW_BOARD_SEED_KEY);
    const parsed = JSON.parse(raw) as Partial<NewBoardSeed> | null;
    if (!parsed) return null;
    if (parsed.kind === "template" && typeof parsed.cat === "string" && typeof parsed.slug === "string") {
      return { kind: "template", cat: parsed.cat as TemplateCat, slug: parsed.slug };
    }
    if (parsed.kind === "pack" && typeof parsed.packId === "string") {
      return { kind: "pack", packId: parsed.packId };
    }
    return null;
  } catch {
    return null;
  }
}

/** 按 seed 找工程模板；找不到（版本升级/删除）返回 null，由调用方退化为空白板 */
export function templateOfSeed(
  seed: Extract<NewBoardSeed, { kind: "template" }>,
  templates: readonly Template[] = TEMPLATES,
): Template | null {
  return templates.find((template) => template.cat === seed.cat && template.slug === seed.slug) ?? null;
}

/** 按 seed 找素材主题包；内容仍从当前主题清单实时构建 */
export function packOfSeed(packId: string): ReturnType<typeof buildPacks>[number] | null {
  return buildPacks(listThemes(), []).find((pack) => pack.id === packId) ?? null;
}
