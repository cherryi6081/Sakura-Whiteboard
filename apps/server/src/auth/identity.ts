import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../http/middlewares/error.js';
import { pool } from '../infra/db.js';
import { logger } from '../infra/logger.js';
import { ensureRedisConnected, redis } from '../infra/redis.js';
import { GUEST_COOKIE, maybeRenewGuestCookie, parseCookieHeader, verifyGuestCookieValue } from './guestCookie.js';
import { SESSION_COOKIE, destroySession, parseSessionCookieValue, readSession } from './session.js';

/**
 * 请求身份：**只从 cookie / Redis 会话推导**，不读取任何客户端自报字段。
 *
 * 优先级（开发文档 §4.5.1）：有会话只认 `userId`；`guestId` 仅作为"待认领凭据"保留，
 * 不参与权限判定。没有会话时才用签名 `wb_gid` 作为游客身份。
 */
export type Identity = {
  userId: string | null;
  sessionId: string | null;
  loginMethod: 'password' | 'oauth:github' | 'oauth:google' | null;
  guestId: string | null;
  guestExp: number | null;
};

declare global {
  namespace Express {
    interface Request {
      identity?: Identity;
    }
  }
}

export const anonymousIdentity = (): Identity => ({
  userId: null,
  sessionId: null,
  loginMethod: null,
  guestId: null,
  guestExp: null,
});

/**
 * 会话有效性：`users.status` 非 `active`（软删/禁用）时不再认这张会话。
 *
 * 状态在 Redis 缓存 60s：这条查询原本每个带身份请求都要打一次 PG（通知/评论轮询、
 * 列表页同样命中）。冻结/注销本身会让 `authEpoch` +1，旧会话在下一次读取时立刻作废，
 * 所以缓存最多影响「状态落库到 epoch 递增」之间的极短窗口。
 * 数据库不可用时放行（fail-open），避免抖动把所有人踢下线。
 */
const AUTH_STATUS_TTL_SECONDS = 60;
const authStatusKey = (userId: string) => `authStatus:${userId}`;

async function isSessionUserActive(userId: string): Promise<boolean> {
  try {
    await ensureRedisConnected();
    const cached = await redis.get(authStatusKey(userId));
    if (cached !== null) return cached === 'active';
  } catch {
    /* Redis 不可用时直接查库，不影响判定 */
  }

  try {
    const { rows } = await pool.query<{ status: string }>('select status from users where id = $1', [userId]);
    const active = rows[0]?.status === 'active';
    await redis
      .set(authStatusKey(userId), active ? 'active' : 'disabled', 'EX', AUTH_STATUS_TTL_SECONDS)
      .catch(() => undefined);
    return active;
  } catch (err) {
    logger.warn({ err: err instanceof Error ? err.message : String(err), userId }, 'check user status failed');
    return true;
  }
}

/** 从原始 Cookie 头解析身份；WS 握手也复用这一条。 */
export async function resolveIdentityFromCookieHeader(cookieHeader: string | undefined): Promise<Identity> {
  const jar = parseCookieHeader(cookieHeader);
  const sid = parseSessionCookieValue(jar[SESSION_COOKIE]);
  let session = sid ? await readSession(sid) : null;
  // 软删/禁用账号：销毁会话并按未登录处理；仍持有 wb_gid 时降级为游客
  if (session && !(await isSessionUserActive(session.userId))) {
    if (sid) await destroySession(sid);
    session = null;
  }
  const guest = verifyGuestCookieValue(jar[GUEST_COOKIE]);

  return {
    userId: session?.userId ?? null,
    sessionId: sid,
    loginMethod: session?.loginMethod ?? null,
    guestId: guest?.guestId ?? null,
    guestExp: guest?.exp ?? null,
  };
}

/** 全局中间件：解析身份并挂到 `req.identity`（不签发新 cookie，签发由具体接口决定）。 */
export function attachIdentity(req: Request, res: Response, next: NextFunction): void {
  resolveIdentityFromCookieHeader(req.headers.cookie)
    .then((identity) => {
      req.identity = identity;
      if (identity.guestId && identity.guestExp) {
        maybeRenewGuestCookie(res, { guestId: identity.guestId, exp: identity.guestExp });
      }
      next();
    })
    .catch(next);
}

export function identityOf(req: Request): Identity {
  return req.identity ?? anonymousIdentity();
}

/** 账号接口的硬闸门：无会话一律 401。 */
export function requireUser(req: Request, _res: Response, next: NextFunction): void {
  const identity = identityOf(req);
  if (!identity.userId) {
    next(new AppError(401, 'UNAUTHENTICATED', 'login required'));
    return;
  }
  next();
}
