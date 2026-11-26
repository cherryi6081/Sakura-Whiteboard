import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import type { ShareCapability } from '@whiteboard/shared';
import { config } from '../config.js';
import { ensureRedisConnected, redis } from '../infra/redis.js';
import { parseCookieHeader } from './guestCookie.js';
import { getShareRecordByHash, isShareRecordUsable } from '../domain/shareLinks.js';

/**
 * 分享授权会话（M5-3）。
 *
 * 链接 token 只在“换取会话”时出现一次；之后 REST 与 WS 都只认这个 HttpOnly cookie，
 * 因此 token 不再出现在每个请求头 / join payload 里。
 *
 * - cookie `wb_share`：`v1.<sid>.<HMAC>`，签名绑定 `share|v1|sid`。
 * - Redis `shareSess:{sid}`：`{ linkId, boardId, tokenHash, capabilities, createdAt }`。
 * - 每次读取都回查链接记录（60s 缓存）：吊销 / 过期 / 改权限后，旧会话立刻不可用。
 * - 吊销时额外按 `shareSessLink:{linkId}` 集合批量删除，避免依赖下一次回查。
 */

export const SHARE_COOKIE = 'wb_share';
export const SHARE_SESSION_TTL_SECONDS = 8 * 60 * 60;
const VERSION = 'v1';

export type ShareSessionData = {
  sid: string;
  linkId: string;
  boardId: string;
  tokenHash: string;
  capabilities: ShareCapability[];
  createdAt: number;
  lastSeenAt: number;
};

function sign(sid: string): string {
  return createHmac('sha256', config.SESSION_SECRET).update(`share|${VERSION}|${sid}`).digest('base64url');
}

function createSid(): string {
  return randomBytes(24).toString('base64url');
}

function buildCookieValue(sid: string): string {
  return `${VERSION}.${sid}.${sign(sid)}`;
}

export function parseShareCookieValue(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 3) return null;
  const [version, sid, sig] = parts as [string, string, string];
  if (version !== VERSION || !/^[A-Za-z0-9_-]{16,64}$/.test(sid)) return null;
  let expected: Buffer;
  let actual: Buffer;
  try {
    expected = Buffer.from(sign(sid), 'base64url');
    actual = Buffer.from(sig, 'base64url');
  } catch {
    return null;
  }
  if (expected.length !== actual.length || expected.length === 0) return null;
  return timingSafeEqual(expected, actual) ? sid : null;
}

const secureAttribute = () => (config.NODE_ENV === 'production' ? '; Secure' : '');

export function serializeShareCookie(sid: string): string {
  return `${SHARE_COOKIE}=${encodeURIComponent(buildCookieValue(sid))}; Path=/; Max-Age=${SHARE_SESSION_TTL_SECONDS}; HttpOnly${secureAttribute()}; SameSite=Lax`;
}

export function clearShareCookie(): string {
  return `${SHARE_COOKIE}=; Path=/; Max-Age=0; HttpOnly${secureAttribute()}; SameSite=Lax`;
}

const sessionKey = (sid: string) => `shareSess:${sid}`;
const linkIndexKey = (linkId: string) => `shareSessLink:${linkId}`;

export type CreateShareSessionInput = {
  linkId: string;
  boardId: string;
  tokenHash: string;
  capabilities: ShareCapability[];
};

export async function createShareSession(input: CreateShareSessionInput, res: Response): Promise<ShareSessionData> {
  const sid = createSid();
  const now = Date.now();
  const data: ShareSessionData = { sid, ...input, createdAt: now, lastSeenAt: now };
  await ensureRedisConnected();
  const pipeline = redis.pipeline();
  pipeline.set(sessionKey(sid), JSON.stringify(data), 'EX', SHARE_SESSION_TTL_SECONDS);
  pipeline.sadd(linkIndexKey(input.linkId), sid);
  // 索引集合比会话多留 1 小时：宁可多留空引用，也不要提前丢掉仍在生效的会话。
  pipeline.expire(linkIndexKey(input.linkId), SHARE_SESSION_TTL_SECONDS + 3600);
  await pipeline.exec();
  res.append('Set-Cookie', serializeShareCookie(sid));
  return data;
}

/**
 * 读取并校验分享会话；任何失败（签名错 / Redis 无记录 / 链接已吊销或过期 / 板不匹配）
 * 都返回 null，并对失效记录做一次清理。
 */
export async function readShareSession(sid: string): Promise<ShareSessionData | null> {
  try {
    await ensureRedisConnected();
    const raw = await redis.get(sessionKey(sid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ShareSessionData>;
    if (
      typeof parsed.linkId !== 'string' ||
      typeof parsed.boardId !== 'string' ||
      typeof parsed.tokenHash !== 'string' ||
      !Array.isArray(parsed.capabilities)
    ) {
      await redis.del(sessionKey(sid)).catch(() => undefined);
      return null;
    }

    const record = await getShareRecordByHash(parsed.tokenHash);
    if (!record || !isShareRecordUsable(record, parsed.boardId, Date.now()) || record.linkId !== parsed.linkId) {
      await redis.del(sessionKey(sid)).catch(() => undefined);
      await redis.srem(linkIndexKey(parsed.linkId), sid).catch(() => undefined);
      return null;
    }

    const data: ShareSessionData = {
      sid,
      linkId: parsed.linkId,
      boardId: parsed.boardId,
      tokenHash: parsed.tokenHash,
      capabilities: record.capabilities,
      createdAt: Number(parsed.createdAt ?? 0),
      lastSeenAt: Date.now(),
    };
    // 滑动续期 Redis（cookie 的 Max-Age 仍是固定的 8 小时，避免无限延长）
    await redis.set(sessionKey(sid), JSON.stringify(data), 'EX', SHARE_SESSION_TTL_SECONDS).catch(() => undefined);
    return data;
  } catch {
    return null;
  }
}

export async function destroyShareSession(sid: string): Promise<void> {
  try {
    await ensureRedisConnected();
    const raw = await redis.get(sessionKey(sid));
    await redis.del(sessionKey(sid));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShareSessionData>;
      if (typeof parsed.linkId === 'string') await redis.srem(linkIndexKey(parsed.linkId), sid);
    }
  } catch {
    /* Redis 不可用时仍会清 cookie；失效由链接记录回查兜底 */
  }
}

/** 吊销一个链接的全部会话；返回被删掉的 sid 数。 */
export async function revokeShareSessionsForLink(linkId: string): Promise<number> {
  try {
    await ensureRedisConnected();
    const sids = await redis.smembers(linkIndexKey(linkId));
    if (sids.length > 0) {
      await redis.del(...sids.map(sessionKey));
    }
    await redis.del(linkIndexKey(linkId));
    return sids.length;
  } catch {
    return 0;
  }
}

export async function readShareSessionFromCookieHeader(header: string | undefined): Promise<ShareSessionData | null> {
  const jar = parseCookieHeader(header);
  const sid = parseShareCookieValue(jar[SHARE_COOKIE]);
  return sid ? readShareSession(sid) : null;
}

/** 路由内便捷入口：从当前请求的 cookie 解析分享会话。 */
export async function shareSessionOf(req: Request): Promise<ShareSessionData | null> {
  return readShareSessionFromCookieHeader(req.headers.cookie);
}
