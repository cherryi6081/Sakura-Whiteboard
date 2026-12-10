import { describe, expect, it } from "vitest";
import {
  UI_PERIOD_COOKIE,
  formatUiPeriodCookie,
  parseUiPeriodCookie,
  serializeUiPeriodCookie,
  type UiPeriodPref,
} from "./uiPeriod";

const NOW = 1_700_000_000_000;
const pref = (period: UiPeriodPref["period"], expiresAt = NOW + 60 * 60 * 1000): UiPeriodPref => ({
  v: 1,
  mode: "manual",
  period,
  expiresAt,
});

describe("formatUiPeriodCookie / parseUiPeriodCookie", () => {
  it("四档时辰都能往返", () => {
    for (const period of ["dawn", "day", "dusk", "night"] as const) {
      const value = formatUiPeriodCookie(pref(period));
      expect(value).toBe(`v1:manual:${period}:${NOW + 60 * 60 * 1000}`);
      expect(parseUiPeriodCookie(value, NOW)).toEqual(pref(period));
    }
  });

  it("过期、缺字段、错误版本/模式一律视为无偏好", () => {
    expect(parseUiPeriodCookie(null, NOW)).toBeNull();
    expect(parseUiPeriodCookie("", NOW)).toBeNull();
    expect(parseUiPeriodCookie("v1:manual:night", NOW)).toBeNull();
    expect(parseUiPeriodCookie("v2:manual:night:123", NOW)).toBeNull();
    expect(parseUiPeriodCookie("v1:auto:night:123", NOW)).toBeNull();
    expect(parseUiPeriodCookie("v1:manual:noon:123", NOW)).toBeNull();
    expect(parseUiPeriodCookie("v1:manual:night:abc", NOW)).toBeNull();
    expect(parseUiPeriodCookie(`v1:manual:night:${NOW}`, NOW)).toBeNull();
    expect(parseUiPeriodCookie(`v1:manual:night:${NOW - 1}`, NOW)).toBeNull();
  });

  it("过期的 Cookie 值不返回偏好", () => {
    expect(parseUiPeriodCookie(formatUiPeriodCookie(pref("night", NOW + 1000)), NOW + 2000)).toBeNull();
  });
});

describe("serializeUiPeriodCookie", () => {
  it("Path=/、SameSite=Lax，Max-Age 与 expiresAt 对齐", () => {
    const cookie = serializeUiPeriodCookie(pref("night"), NOW);
    expect(cookie.startsWith(`${UI_PERIOD_COOKIE}=v1:manual:night:`)).toBe(true);
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Max-Age=3600");
  });

  it("不能带 HttpOnly / Secure，否则前端读不到或本地 http 写不进", () => {
    const cookie = serializeUiPeriodCookie(pref("dusk"), NOW);
    expect(cookie.toLowerCase()).not.toContain("httponly");
    expect(cookie.toLowerCase()).not.toContain("secure");
  });

  it("已过期时 Max-Age 归零而不是负数", () => {
    expect(serializeUiPeriodCookie(pref("day", NOW - 5000), NOW)).toContain("Max-Age=0");
  });
});
