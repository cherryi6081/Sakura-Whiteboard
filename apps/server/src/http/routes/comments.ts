import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { COMMENT_BODY_MAX } from '@whiteboard/shared';
import { pool } from '../../infra/db.js';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { createComment, listComments, type CommentAnchor } from '../../domain/comments.js';

/**
 * 画布评论 / 批注 REST（0025）。
 *
 * 权限完全复用 `resolveBoardAccess` + 能力位：
 * - 看评论：需要 `view`（所有能进板的人都具备）；
 * - 发评论 / 回复：需要 `comment`。登录成员默认全量能力；只读分享链接的
 *   默认能力位在本版本加入 `comment`，因此访客也能回复，而不是只能看。
 *
 * 锚点由客户端给出（元素 id 或场景坐标），回复一律继承根评论锚点。
 */

export const commentsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const numberSchema = z.number().finite().min(-1e7).max(1e7);

const anchorSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('element'),
    elementId: z.string().min(1).max(128),
    x: numberSchema,
    y: numberSchema,
    offsetX: numberSchema.optional(),
    offsetY: numberSchema.optional(),
  }),
  z.object({ type: z.literal('point'), x: numberSchema, y: numberSchema }),
]);

const createCommentSchema = z.object({
  body: z.string().trim().min(1).max(COMMENT_BODY_MAX),
  parentId: z.string().uuid().nullish(),
  /** 根评论必填；回复可省略（继承根锚点） */
  anchor: anchorSchema.optional(),
});

type AccessContext = {
  canComment: boolean;
  boardId: string;
};

async function requireAccess(req: Request, boardId: string): Promise<AccessContext> {
  const access = await resolveBoardAccess(boardId, identityOf(req), await shareSessionOf(req));
  if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');
  if (!access.capabilities.includes('view')) {
    throw new AppError(403, 'CAPABILITY_REQUIRED', '当前分享链接不允许查看评论');
  }
  return { canComment: access.capabilities.includes('comment'), boardId };
}

async function authorNameOf(req: Request): Promise<{ userId: string | null; guestId: string | null; name: string }> {
  const identity = identityOf(req);
  if (identity.userId) {
    const { rows } = await pool.query<{ display_name: string }>(
      'select display_name from users where id = $1',
      [identity.userId],
    );
    return { userId: identity.userId, guestId: null, name: rows[0]?.display_name?.trim() || '用户' };
  }
  const share = await shareSessionOf(req);
  const guestId = identity.guestId ?? (share ? `share:${share.sid}` : null);
  return { userId: null, guestId, name: share ? '访客' : '游客' };
}

/** `GET /api/boards/:id/comments` —— 列出整板评论（含已失效锚点）。 */
commentsRouter.get(
  '/boards/:id/comments',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    await requireAccess(req, boardId);
    res.json({ boardId, comments: await listComments(boardId) });
  }),
);

/** `POST /api/boards/:id/comments` —— 发起评论或回复。 */
commentsRouter.post(
  '/boards/:id/comments',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const access = await requireAccess(req, boardId);
    if (!access.canComment) {
      throw new AppError(403, 'CAPABILITY_REQUIRED', '当前分享链接不允许评论');
    }

    const body = createCommentSchema.parse(req.body ?? {});
    if (!body.parentId && !body.anchor) {
      throw new AppError(400, 'INVALID_INPUT', '根评论必须指定锚点');
    }

    const author = await authorNameOf(req);
    try {
      const comment = await createComment({
        boardId,
        body: body.body,
        parentId: body.parentId ?? null,
        anchor: body.anchor as CommentAnchor | undefined,
        userId: author.userId,
        guestId: author.guestId,
        authorName: author.name,
      });
      res.status(201).json({ comment });
    } catch (err) {
      if (err instanceof Error && err.message === 'parent_comment_not_found') {
        throw new AppError(404, 'NOT_FOUND', '要回复的评论不存在');
      }
      throw err;
    }
  }),
);
