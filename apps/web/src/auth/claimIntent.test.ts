import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearClaimIntentFromBoard,
  hasClaimIntentFromBoard,
  hasUnpromptedClaimIntent,
  markClaimIntentFromBoard,
  markClaimIntentPrompted,
} from "./claimIntent";

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("claimIntent", () => {
  it("白板页发起登录后：横幅可见，白板页可补弹", () => {
    markClaimIntentFromBoard();
    expect(hasClaimIntentFromBoard()).toBe(true);
    expect(hasUnpromptedClaimIntent()).toBe(true);
  });

  it("密码登录弹过之后：横幅仍可见，白板页不再补弹", () => {
    markClaimIntentFromBoard();
    markClaimIntentPrompted();
    expect(hasClaimIntentFromBoard()).toBe(true);
    expect(hasUnpromptedClaimIntent()).toBe(false);
  });

  it("清掉后横幅与补弹都不再出现", () => {
    markClaimIntentFromBoard();
    clearClaimIntentFromBoard();
    expect(hasClaimIntentFromBoard()).toBe(false);
    expect(hasUnpromptedClaimIntent()).toBe(false);
  });

  it("超过 30 分钟视为失效", () => {
    markClaimIntentFromBoard();
    vi.advanceTimersByTime(30 * 60 * 1000 + 1);
    expect(hasClaimIntentFromBoard()).toBe(false);
    expect(hasUnpromptedClaimIntent()).toBe(false);
    expect(store.size).toBe(0);
  });

  it("损坏的标记按无意图处理", () => {
    store.set("wb:claimIntentFromBoard", "not-json");
    expect(hasClaimIntentFromBoard()).toBe(false);
  });
});
