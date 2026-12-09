/**
 * 本机「最近使用的模板」（只记录工程模板 / 素材主题包，不含空白板）。
 *
 * 与 `recentBoards` 一样按身份隔离：游客一份，每个登录用户一份；
 * 只存选择本身与时间，不存任何模板内容或图片字节。存储不可用时静默降级为空列表。
 */
import type { RecentOwner } from "./recentBoards";
import type { NewBoardChoice } from "./newBoardTemplates";

const KEY_PREFIX = "wb:recentTemplates";
const MAX = 8;

const GUEST_KEY = `${KEY_PREFIX}:guest`;
const userKey = (userId: string) => `${KEY_PREFIX}:user:${userId}`;

function keyOf(owner: RecentOwner): string {
  return owner.kind === "guest" ? GUEST_KEY : userKey(owner.id);
}

function isChoice(value: unknown): value is NewBoardChoice {
  if (typeof value !== "object" || value === null) return false;
  const choice = value as Partial<NewBoardChoice>;
  if (choice.kind === "template") {
    return typeof choice.cat === "string" && typeof choice.slug === "string" && typeof choice.name === "string";
  }
  if (choice.kind === "pack") {
    return (
      typeof choice.packId === "string" &&
      typeof choice.name === "string" &&
      (choice.packKind === "emoji" || choice.packKind === "sticker")
    );
  }
  return false;
}

export function listRecentTemplates(owner: RecentOwner): NewBoardChoice[] {
  try {
    const raw = localStorage.getItem(keyOf(owner));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: NewBoardChoice[] = [];
    for (const entry of parsed) {
      if (!isChoice(entry)) continue;
      const key = choiceKey(entry);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
      if (out.length >= MAX) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** 同一选择只保留一条并前移；空白板不记录 */
export function recordRecentTemplate(choice: NewBoardChoice, owner: RecentOwner): void {
  if (choice.kind === "blank") return;
  const key = choiceKey(choice);
  const rest = listRecentTemplates(owner).filter((item) => choiceKey(item) !== key);
  try {
    localStorage.setItem(keyOf(owner), JSON.stringify([choice, ...rest].slice(0, MAX)));
  } catch {
    /* 存储不可用时只影响「最近使用」，不阻断建板 */
  }
}

export function choiceKey(choice: NewBoardChoice): string {
  if (choice.kind === "template") return `template:${choice.cat}:${choice.slug}`;
  if (choice.kind === "pack") return `pack:${choice.packId}`;
  return "blank";
}
