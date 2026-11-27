import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
let mod: typeof import("./publicBoardSave");

beforeEach(async () => {
  store.clear();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));
  vi.resetModules();
  mod = await import("./publicBoardSave");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function key() {
  return "wb:publicBoardSaveOpen";
}

describe("publicBoardSave", () => {
  it("同一文档内 ensure 不轮换 openId", () => {
    const first = mod.ensurePublicBoardOpen("pub_temp_001");
    const second = mod.ensurePublicBoardOpen("pub_temp_001");
    expect(second.id).toBe(first.id);
    expect(second.asked).toBe(false);
  });

  it("公共板登录：非空画布才进入待保存状态", () => {
    mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", true);
    expect(mod.hasPendingPublicSave()).toBe(true);
    expect(mod.shouldOfferPublicSave("pub_temp_001")).toBe(true);
  });

  it("空画布登录不算待保存", () => {
    mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", false);
    expect(mod.hasPendingPublicSave()).toBe(false);
    expect(mod.shouldOfferPublicSave("pub_temp_001")).toBe(false);
  });

  it("登录回跳是一次新文档：沿用同一 openId 并继续待保存", async () => {
    const opened = mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", true);
    vi.resetModules();
    const reopened = await import("./publicBoardSave");
    const returned = reopened.ensurePublicBoardOpen("pub_temp_001");
    expect(returned.id).toBe(opened.id);
    expect(reopened.shouldOfferPublicSave("pub_temp_001")).toBe(true);
  });

  it("回答过（暂不/保存）后：本次打开不再问；重新打开会换 id 再问", async () => {
    const opened = mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", true);
    mod.markPublicSaveAsked("pub_temp_001");
    expect(mod.hasPendingPublicSave()).toBe(false);
    expect(mod.shouldOfferPublicSave("pub_temp_001")).toBe(false);

    // 同一页面再次点登录不会再写 pending
    mod.markPublicSaveLogin("pub_temp_001", true);
    expect(mod.hasPendingPublicSave()).toBe(false);

    // 下一次真正打开（新文档、无 pending）→ 新 id
    vi.resetModules();
    const next = await import("./publicBoardSave");
    const reOpened = next.ensurePublicBoardOpen("pub_temp_001");
    expect(reOpened.id).not.toBe(opened.id);
    expect(reOpened.asked).toBe(false);
  });

  it("空内容回跳只清 pending，不锁定本次打开", () => {
    mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", false);
    mod.settlePublicSaveLogin("pub_temp_001");
    const raw = JSON.parse(store.get(key()) ?? "{}");
    expect(raw.pending).toBe(false);
    expect(raw.asked).toBe(false);
  });

  it("从非白板来源登录会清掉遗留 pending", () => {
    mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", true);
    mod.clearPendingPublicSave();
    expect(mod.hasPendingPublicSave()).toBe(false);
    expect(mod.shouldOfferPublicSave("pub_temp_001")).toBe(false);
  });

  it("超过 12 小时视为失效", () => {
    mod.ensurePublicBoardOpen("pub_temp_001");
    mod.markPublicSaveLogin("pub_temp_001", true);
    vi.advanceTimersByTime(12 * 60 * 60 * 1000 + 1);
    expect(mod.hasPendingPublicSave()).toBe(false);
    expect(mod.shouldOfferPublicSave("pub_temp_001")).toBe(false);
  });
});
