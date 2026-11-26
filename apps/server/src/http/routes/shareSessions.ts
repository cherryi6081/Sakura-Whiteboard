import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import {
  hashShareToken,
  isShareRecordUsable,
  loadShareLinkByToken,
  permissionOfCapabilities,
  touchShareLinkUse,
} from '../../domain/shareLinks.js';
import { logShareAccess } from '../../domain/shareAudit.js';
import { verifyPassword } from '../../auth/password.js';
import {
  SHARE_SESSION_TTL_SECONDS,
  clearShareCookie,
  createShareSession,
  destroyShareSession,
  parseShareCookieValue,
  readShareSession,
} from '../../auth/shareSession.js';
import { parseCookieHeader } from '../../auth/guestCookie.js';
import { SHARE_COOKIE } from '../../auth/shareSession.js';
import { sameOriginOnly } from './auth.js';
import {
  clientIp,
  rateLimitClear,
  rateLimitConsumeAll,
  rateLimitRecord,
  rateLimitWait,
  shareExchangeIpRule,
  shareExchangeLinkRule,
  sharePasswordRule,
} from '../middlewares/rateLimit.js';

/**
 * 分享授权会话（M5-3，开发文档 §7.1.7）。
 *
 * `POST /api/share-sessions` 是 token 唯一“裸传”的入口：用链接 token（可选密码）
 * 换一个短时 HttpOnly cookie；之后 REST 与 WS 都只认这个 cookie。
 * `GET /current` 让刷新页面后的前端恢复能力位；`DELETE` 主动离开。
 */

export const shareSessionsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const exchangeSchema = z.object({
  boardId: boardIdSchema,
  token: z.string().min(8).max(128).optional(),
  password: z.string().min(1).max(128).optional(),
});

const currentSchema = z.object({ boardId: boardIdSchema });

/** token 仍允许从旧客户端的 `x-share-token` 头 / `?share=` 读取，一次换取后不再使用。 */
function tokenOf(req: Request, bodyToken: string | undefined): string | null {
  if (bodyToken) return bodyToken;
  const header = typeof req.headers['x-share-token'] === 'string' ? req.headers['x-share-token'] : null;
  if (header) return header;
  const query = typeof req.query.share === 'string' ? req.query.share : null;
  return query;
}

shareSessionsRouter.post(
  '/share-sessions',
  sameOriginOnly,
  handle(async (req, res) => {
    const body = exchangeSchema.parse(req.body ?? {});
    const token = tokenOf(req, body.token);
    const ip = clientIp(req);
    const userAgent = req.get('user-agent') ?? null;

    if (!token) throw new AppError(400, 'INVALID_INPUT', '缺少分享 token');
    const tokenHash = hashShareToken(token);

    const wait = await rateLimitConsumeAll([
      shareExchangeIpRule(ip),
      shareExchangeLinkRule(tokenHash),
    ]);
    if (wait !== null) {
      res.setHeader('Retry-After', String(wait));
      throw new AppError(429, 'TOO_MANY_ATTEMPTS', `尝试太频繁，请 ${wait} 秒后再试`);
    }

    const link = await loadShareLinkByToken(token);
    // 不存在 / 板不匹配 / 过期 / 吊销：统一 404，不暴露链接是否存在
    if (!link || link.boardId !== body.boardId || !isShareRecordUsable(link, body.boardId, Date.now())) {
      logShareAccess({
        linkId: link?.linkId ?? null,
        boardId: body.boardId,
        tokenHash,
        action: 'session',
        outcome: 'denied',
        ip,
        userAgent,
        detail: { reason: link ? 'unusable' : 'not_found' },
      });
      throw new AppError(404, 'NOT_FOUND', '分享链接无效或已失效');
    }

    if (link.passwordHash) {
      if (!body.password) {
        logShareAccess({
          linkId: link.linkId,
          boardId: link.boardId,
          tokenHash,
          action: 'session',
          outcome: 'password_required',
          ip,
          userAgent,
        });
        throw new AppError(401, 'SHARE_PASSWORD_REQUIRED', '该分享链接需要访问密码');
      }

      const passwordRule = sharePasswordRule(tokenHash);
      const passwordWait = await rateLimitWait([passwordRule]);
      if (passwordWait !== null) {
        res.setHeader('Retry-After', String(passwordWait));
        throw new AppError(429, 'TOO_MANY_ATTEMPTS', `密码错误次数过多，请 ${passwordWait} 秒后再试`);
      }

      const matched = await verifyPassword(link.passwordHash, body.password);
      if (!matched) {
        await rateLimitRecord([passwordRule]);
        logShareAccess({
          linkId: link.linkId,
          boardId: link.boardId,
          tokenHash,
          action: 'session',
          outcome: 'password_failed',
          ip,
          userAgent,
        });
        throw new AppError(401, 'INVALID_SHARE_PASSWORD', '访问密码不正确');
      }
      await rateLimitClear([passwordRule.key]);
    }

    const session = await createShareSession(
      {
        linkId: link.linkId,
        boardId: link.boardId,
        tokenHash,
        capabilities: link.capabilities,
      },
      res,
    );
    await touchShareLinkUse(link.linkId, ip, userAgent).catch(() => undefined);
    logShareAccess({
      linkId: link.linkId,
      boardId: link.boardId,
      tokenHash,
      sessionId: session.sid,
      action: 'session',
      outcome: 'granted',
      ip,
      userAgent,
      detail: { capabilities: link.capabilities },
    });

    res.status(201).json({
      boardId: link.boardId,
      permission: permissionOfCapabilities(link.capabilities),
      capabilities: link.capabilities,
      expiresAt: new Date(Date.now() + SHARE_SESSION_TTL_SECONDS * 1000).toISOString(),
    });
  }),
);

shareSessionsRouter.get(
  '/share-sessions/current',
  handle(async (req, res) => {
    const { boardId } = currentSchema.parse(req.query);
    const sid = parseShareCookieValue(parseCookieHeader(req.headers.cookie)[SHARE_COOKIE]);
    const session = sid ? await readShareSession(sid) : null;
    if (!session || session.boardId !== boardId) {
      res.json({ active: false });
      return;
    }
    res.json({
      active: true,
      boardId: session.boardId,
      permission: permissionOfCapabilities(session.capabilities),
      capabilities: session.capabilities,
    });
  }),
);

shareSessionsRouter.delete(
  '/share-sessions',
  sameOriginOnly,
  handle(async (req, res) => {
    const sid = parseShareCookieValue(parseCookieHeader(req.headers.cookie)[SHARE_COOKIE]);
    if (sid) await destroyShareSession(sid);
    res.append('Set-Cookie', clearShareCookie());
    res.status(204).end();
  }),
);
