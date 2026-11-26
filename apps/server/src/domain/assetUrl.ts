import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';

/**
 * 资产签名 URL（§4.6 第二章第 4/6 条，M5-3 增加预览变体）。
 *
 * 读取图片**不走身份校验**，而是走短时签名：URL 带 `exp` 与 `sig`，
 * 因此 `<img src>` 这种不带自定义头的加载方式也能用；权限判定发生在签发 URL 的
 * `GET /api/assets/:id/url`（那里会走 `resolveBoardAccess`）。
 *
 * - `original`：完整原图，供有 `download` 能力位的会话使用。
 * - `preview`：预览变体，签名域不同（不能拿 preview 签名换 original）；
 *   响应侧还会加 `no-store` + `inline`，避免被长期缓存或另存为附件。
 */

export type AssetUrlVariant = 'original' | 'preview';

const SECRET = () => config.ASSET_URL_SECRET ?? config.SESSION_SECRET;

function sign(assetId: string, exp: number, variant: AssetUrlVariant, key: string): string {
  return createHmac('sha256', key).update(`v2|${variant}|${assetId}|${exp}`).digest('base64url');
}

export function signAssetAccess(
  assetId: string,
  exp: number,
  key = SECRET(),
  variant: AssetUrlVariant = 'original',
): string {
  return sign(assetId, exp, variant, key);
}

/** 校验 `exp` 未过期且签名一致（`nowMs` / `key` 供单测注入）。 */
export function verifyAssetAccess(
  assetId: string,
  expRaw: string | null | undefined,
  sig: string | null | undefined,
  nowMs: number = Date.now(),
  key = SECRET(),
  variant: AssetUrlVariant = 'original',
): boolean {
  if (!expRaw || !sig || !/^\d{1,12}$/.test(expRaw)) return false;
  const exp = Number(expRaw);
  if (exp <= Math.floor(nowMs / 1000)) return false;

  const expected = Buffer.from(sign(assetId, exp, variant, key), 'base64url');
  const actual = Buffer.from(sig, 'base64url');
  if (expected.length === 0 || expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export type AssetRawPathOptions = {
  /** 无 download 能力位时为 true：预览签名 + 更短的有效期 */
  preview?: boolean;
  nowMs?: number;
};

/** 生成带 `exp`/`sig` 的站内相对路径（前端直接给 `<img src>` 用）。 */
export function assetRawPath(
  assetId: string,
  options: AssetRawPathOptions = {},
): { path: string; expiresAt: Date; variant: AssetUrlVariant } {
  const variant: AssetUrlVariant = options.preview ? 'preview' : 'original';
  const nowMs = options.nowMs ?? Date.now();
  // 预览态有效期更短：即使 URL 被转发，窗口也只有 5 分钟。
  const ttl = options.preview ? Math.min(config.ASSET_URL_TTL_SECONDS, 300) : config.ASSET_URL_TTL_SECONDS;
  const exp = Math.floor(nowMs / 1000) + ttl;
  return {
    path: `/api/assets/${assetId}/raw?exp=${exp}&sig=${sign(assetId, exp, variant, SECRET())}&variant=${variant}`,
    expiresAt: new Date(exp * 1000),
    variant,
  };
}
