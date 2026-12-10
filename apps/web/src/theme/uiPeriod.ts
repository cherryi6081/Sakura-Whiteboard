import { nextBoundaryAt, type Period } from "../home/usePeriod";

/**
 * 应用页「界面时辰」偏好。
 *
 * 与首页的 data-period（真实时辰）分开：这里存的是用户手动覆盖后的有效时辰，
 * 只影响应用页 chrome，不改变首页天空。默认 auto，手动只存本机、不进协作流。
 */

export type UiPeriodMode = "auto" | "manual";

export type UiPeriodPref = {
  v: 1;
  mode: "manual";
  period: Period;
  expiresAt: number;
};

export const UI_PERIOD_STORAGE_KEY = "sakura:ui-period:v1";
/**
 * 首帧快路径 Cookie：`<head>` 内联脚本同步读它，避免在首帧前读 localStorage。
 * 值格式 `v1:manual:<period>:<expiresAt>`，只做手动覆盖的镜像；自动档不写值。
 */
export const UI_PERIOD_COOKIE = "sakura-ui-period";
/** 标记「已检查过 localStorage 旧键」：避免每次首访都触发一次慢读盘 */
export const UI_PERIOD_COOKIE_MIGRATED = "sakura-ui-period-migrated";
/** 手动覆盖到期时广播：编辑页收到后提示“已恢复自动” */
export const UI_PERIOD_EXPIRED_EVENT = "sakura:ui-period-expired";

const LEGACY_MIGRATED_KEY = "sakura:ui-period:migrated";
/** 手动覆盖最短保持 30 分钟：避免 18:59 选夜、1 分钟后就被边界带走 */
const MIN_MANUAL_MS = 30 * 60 * 1000;
/** 迁移标记 Cookie 的有效期：一年足够覆盖长期不访问的旧用户 */
const MIGRATED_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
const PERIODS: readonly Period[] = ["dawn", "day", "dusk", "night"];

export function isPeriod(value: unknown): value is Period {
  return typeof value === "string" && (PERIODS as readonly string[]).includes(value);
}

/** 手动覆盖的失效时刻：下一边界；距边界不足 30 分钟则顺延到再下一个 */
export function manualExpiresAt(now = Date.now()): number {
  const first = nextBoundaryAt(now);
  return first - now >= MIN_MANUAL_MS ? first : nextBoundaryAt(first);
}

/** 纯函数：Cookie 值口径 `v1:manual:<period>:<expiresAt>`，供内联脚本与单测复用 */
export function formatUiPeriodCookie(pref: UiPeriodPref): string {
  return `v1:manual:${pref.period}:${pref.expiresAt}`;
}

/** 纯函数：格式错误、非手动或已过期一律返回 null */
export function parseUiPeriodCookie(raw: string | null | undefined, now = Date.now()): UiPeriodPref | null {
  if (!raw) return null;
  const parts = raw.split(":");
  if (parts.length !== 4) return null;
  const [version, mode, period, expRaw] = parts;
  if (version !== "v1" || mode !== "manual" || !isPeriod(period) || !/^\d{1,16}$/.test(expRaw)) return null;
  const expiresAt = Number(expRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return null;
  return { v: 1, mode: "manual", period, expiresAt };
}

/**
 * 纯函数：生成 Cookie 串。属性只保留 `Path=/; SameSite=Lax` + 与 expiresAt 对齐的 Max-Age。
 * 不能加 HttpOnly（内联脚本与前端都需要读），也不加 Secure（本地 http 调试同样要能写）。
 */
export function serializeUiPeriodCookie(pref: UiPeriodPref, now = Date.now()): string {
  const maxAge = Math.max(0, Math.ceil((pref.expiresAt - now) / 1000));
  return `${UI_PERIOD_COOKIE}=${formatUiPeriodCookie(pref)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
}

function readCookie(name: string): string | null {
  try {
    const jar = document.cookie ? document.cookie.split(";") : [];
    const prefix = `${name}=`;
    for (const part of jar) {
      const item = part.trim();
      if (!item.startsWith(prefix)) continue;
      const value = item.slice(prefix.length);
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** 首帧快路径：只读 Cookie，不碰 localStorage */
export function readUiPeriodPrefFromCookie(now = Date.now()): UiPeriodPref | null {
  return parseUiPeriodCookie(readCookie(UI_PERIOD_COOKIE), now);
}

export function writeUiPeriodCookie(pref: UiPeriodPref): void {
  try {
    document.cookie = serializeUiPeriodCookie(pref);
  } catch {
    // Cookie 被禁用：localStorage 仍是事实来源，只是下次首帧会慢一点
  }
}

/** 标记「旧键已检查过」，避免每次访问都触发一次 localStorage 慢读盘 */
export function markUiPeriodCookieMigrated(): void {
  try {
    document.cookie = `${UI_PERIOD_COOKIE_MIGRATED}=1; Path=/; Max-Age=${MIGRATED_COOKIE_MAX_AGE}; SameSite=Lax`;
  } catch {
    // 忽略
  }
}

export function clearUiPeriodCookie(): void {
  try {
    document.cookie = `${UI_PERIOD_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
    // 忽略
  }
  markUiPeriodCookieMigrated();
}

/** 只读 localStorage 旧键：迁移/跨标签同步用，不要在首帧调用 */
export function readUiPeriodPrefFromStorage(now = Date.now()): UiPeriodPref | null {
  try {
    const raw = window.localStorage.getItem(UI_PERIOD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UiPeriodPref> | null;
    if (
      !parsed ||
      parsed.v !== 1 ||
      parsed.mode !== "manual" ||
      !isPeriod(parsed.period) ||
      typeof parsed.expiresAt !== "number" ||
      !Number.isFinite(parsed.expiresAt)
    ) {
      return null;
    }
    // 过期即视为 auto：顺手清掉，避免下次再读到一份死值
    if (parsed.expiresAt <= now) {
      clearUiPeriodPref();
      return null;
    }
    return { v: 1, mode: "manual", period: parsed.period, expiresAt: parsed.expiresAt };
  } catch {
    // storage 被禁用 / JSON 损坏：当作没有偏好
    return null;
  }
}

/** Cookie 优先、localStorage 兜底；只给非首帧路径使用 */
export function readUiPeriodPref(now = Date.now()): UiPeriodPref | null {
  return readUiPeriodPrefFromCookie(now) ?? readUiPeriodPrefFromStorage(now);
}

export function writeManualPeriod(period: Period, expiresAt = manualExpiresAt()): UiPeriodPref {
  const pref: UiPeriodPref = { v: 1, mode: "manual", period, expiresAt };
  try {
    window.localStorage.setItem(UI_PERIOD_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // 写不进去只影响下次刷新，不影响本次呈现
  }
  writeUiPeriodCookie(pref);
  return pref;
}

export function clearUiPeriodPref(): void {
  try {
    window.localStorage.removeItem(UI_PERIOD_STORAGE_KEY);
  } catch {
    // 忽略
  }
  clearUiPeriodCookie();
}

/**
 * 旧 Excalidraw 深色偏好迁移：老版本用主菜单 ToggleTheme 存过 theme: "dark" 的用户，
 * 首次进入时按「手动 · 夜」保留 24 小时，之后回到自动。读不到值就当作没有偏好。
 */
export function migrateLegacyDarkPeriod(realPeriod: Period): void {
  try {
    if (window.localStorage.getItem(LEGACY_MIGRATED_KEY) === "1") return;
    window.localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
    // 已经有新偏好 / 本来就处在夜里，不需要迁移
    if (readUiPeriodPref() || realPeriod === "night") return;

    let legacy: unknown = window.localStorage.getItem("excalidraw-theme");
    if (legacy === "dark") {
      writeManualPeriod("night", Date.now() + 24 * 60 * 60 * 1000);
      return;
    }
    const raw = window.localStorage.getItem("excalidraw");
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: { theme?: unknown }; appState?: { theme?: unknown } };
    legacy = parsed?.state?.theme ?? parsed?.appState?.theme ?? null;
    if (legacy === "dark") writeManualPeriod("night", Date.now() + 24 * 60 * 60 * 1000);
  } catch {
    // 迁移失败不影响自动档
  }
}

/** 把绝对时刻格式化成 HH:MM（边界都是整点；旧偏好迁移来的 24h 值按实际分钟显示） */
export function clockLabel(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
