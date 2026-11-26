import { describe, expect, it } from "vitest";
import { shouldOfferClaimAfterAuth } from "./claimGate";

describe("shouldOfferClaimAfterAuth", () => {
  it("只有从白板页内点登录（from=board）才弹认领弹窗", () => {
    expect(shouldOfferClaimAfterAuth("board")).toBe(true);
  });

  it("首页 / 列表页入口、参数缺失或非法值一律不弹", () => {
    expect(shouldOfferClaimAfterAuth(null)).toBe(false);
    expect(shouldOfferClaimAfterAuth("")).toBe(false);
    expect(shouldOfferClaimAfterAuth("home")).toBe(false);
    expect(shouldOfferClaimAfterAuth("BOARD")).toBe(false);
    expect(shouldOfferClaimAfterAuth(" board ")).toBe(false);
  });
});
