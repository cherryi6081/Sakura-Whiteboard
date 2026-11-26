/**
 * 登录成功后是否弹「历史临时板转入」弹窗。
 *
 * 只认白板页内点登录时带的 `from=board`；首页 / 列表页入口、参数缺失或非法值
 * 一律不弹（认领横幅仍由 `/boards` 自己决定，不在本判断里改动）。
 */
export function shouldOfferClaimAfterAuth(from: string | null): boolean {
  return from === "board";
}
