import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../../infra/db.js';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { listBoardHistory } from '../../domain/boardHistoryStore.js';
import { rollbackBoard, RollbackError } from '../../domain/boardRollback.js';

/**
 * 版本历史与回滚（0024）。
 *
 * - `GET /api/boards/:id/history`：任何能读到这块板的人都能看（含只读 / 分享访客）；
 *   支持 `elementId` 只看某个元素的改动，游标 `beforeSeq` 向后翻页。
 * - `POST /api/boards/:id/history/rollback`：仅 owner / editor；只读成员与只读分享链接 403。
 *   回滚写入的 op 与普通 op 同一个 seq 空间，回滚事件本身也进入历史。
 */

export const historyRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  beforeSeq: z.coerce.number().int().min(0).optional(),
  elementId: z.string().min(1).max(128).optional(),
});

const rollbackBodySchema = z.object({
  targetSeq: z.coerce.number().int().min(1),
});

historyRouter.get(
  '/boards/:id/history',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const { limit, beforeSeq, elementId } = historyQuerySchema.parse(req.query);
    const access = await resolveBoardAccess(boardId, identityOf(req), await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');

    const page = await listBoardHistory(boardId, {
      limit,
      beforeSeq: beforeSeq ?? null,
      elementId: elementId ?? null,
    });
    res.json(page);
  }),
);

historyRouter.post(
  '/boards/:id/history/rollback',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const { targetSeq } = rollbackBodySchema.parse(req.body ?? {});
    const identity = identityOf(req);
    const access = await resolveBoardAccess(boardId, identity, await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');
    if (access.role === 'viewer') throw new AppError(403, 'FORBIDDEN', '只读成员不能回滚白板');
    if (targetSeq > access.board.last_seq) {
      throw new AppError(400, 'INVALID_TARGET_SEQ', '回滚时间点不在该板的历史范围内');
    }

    let actorName = '游客';
    if (identity.userId) {
      const { rows } = await pool.query<{ display_name: string | null }>(
        'select display_name from users where id = $1',
        [identity.userId],
      );
      actorName = rows[0]?.display_name?.trim() || '用户';
    }

    try {
      const result = await rollbackBoard(boardId, targetSeq, {
        userId: identity.userId,
        guestId: identity.guestId,
        name: actorName,
      });
      res.json({ boardId, ...result, actorName });
    } catch (err) {
      if (err instanceof RollbackError) throw new AppError(err.status, err.code, err.message);
      throw err;
    }
  }),
);
