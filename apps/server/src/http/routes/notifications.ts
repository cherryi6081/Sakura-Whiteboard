import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { NOTIFICATION_KINDS } from '@whiteboard/shared';
import { AppError } from '../middlewares/error.js';
import { identityOf } from '../../auth/identity.js';
import {
  listNotificationPreferences,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  setNotificationPreference,
  unreadNotificationCount,
} from '../../domain/notifications.js';

/**
 * 通知中心 REST（0025）。
 *
 * 只对登录用户开放：游客没有账号收件箱（顶栏也不渲染铃铛）。
 * 列表返回来源板 / 空间、时间、已读态和可直接跳转的 `targetUrl`。
 */

export const notificationsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  offset: z.coerce.number().int().min(0).default(0),
});

const idSchema = z.string().uuid();

const kindSchema = z.enum(NOTIFICATION_KINDS);

const preferenceSchema = z
  .object({
    kind: kindSchema,
    inApp: z.boolean().optional(),
    email: z.boolean().optional(),
  })
  .refine((value) => value.inApp !== undefined || value.email !== undefined, {
    message: '至少修改一项：inApp / email',
  });

function requireUser(req: Request): string {
  const { userId } = identityOf(req);
  if (!userId) throw new AppError(401, 'UNAUTHENTICATED', '登录后才有通知中心');
  return userId;
}

/** `GET /api/notifications` —— 分页列表 + 未读数。 */
notificationsRouter.get(
  '/notifications',
  handle(async (req, res) => {
    const userId = requireUser(req);
    const { limit, offset } = listQuerySchema.parse(req.query);
    res.json(await listNotifications(userId, { limit, offset }));
  }),
);

/** `GET /api/notifications/unread-count` —— 顶栏轮询用的轻量接口。 */
notificationsRouter.get(
  '/notifications/unread-count',
  handle(async (req, res) => {
    const userId = requireUser(req);
    res.json({ unreadCount: await unreadNotificationCount(userId) });
  }),
);

/** `POST /api/notifications/:id/read` —— 标记单条已读（幂等）。 */
notificationsRouter.post(
  '/notifications/:id/read',
  handle(async (req, res) => {
    const userId = requireUser(req);
    const id = idSchema.parse(req.params.id);
    const ok = await markNotificationRead(userId, id);
    if (!ok) throw new AppError(404, 'NOT_FOUND', '通知不存在');
    res.json({ id, read: true });
  }),
);

/** `POST /api/notifications/read-all` —— 全部标记已读。 */
notificationsRouter.post(
  '/notifications/read-all',
  handle(async (req, res) => {
    const userId = requireUser(req);
    const updated = await markAllNotificationsRead(userId);
    res.json({ updated });
  }),
);

/** `GET /api/notifications/preferences` —— 按类型返回站内 / 邮件开关。 */
notificationsRouter.get(
  '/notifications/preferences',
  handle(async (req, res) => {
    const userId = requireUser(req);
    res.json({ preferences: await listNotificationPreferences(userId) });
  }),
);

/** `PUT /api/notifications/preferences` —— 关闭 / 打开某一类通知。 */
notificationsRouter.put(
  '/notifications/preferences',
  handle(async (req, res) => {
    const userId = requireUser(req);
    const body = preferenceSchema.parse(req.body ?? {});
    const preference = await setNotificationPreference(userId, body.kind, {
      inApp: body.inApp,
      email: body.email,
    });
    res.json({ preference });
  }),
);
