import express, { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import { logShareAccess } from '../../domain/shareAudit.js';
import {
  clientIp,
  exportJobIdentityRule,
  exportJobIpRule,
  rateLimitConsumeAll,
} from '../middlewares/rateLimit.js';
import {
  EXPORT_MAX_BYTES,
  ExportPayloadError,
  parseExportPayload,
} from '../../domain/exportPayload.js';
import {
  cleanupExpiredExportJobs,
  createExportJob,
  getExportJob,
  getExportJobFile,
  runExportJob,
  type ExportJobRecord,
} from '../../domain/exportJobStore.js';

/**
 * 异步导出 REST。
 *
 * - `POST /boards/:id/exports`：客户端把每页 PNG 按 WBEX 封装后一次提交，
 *   立即返回 202 + 任务 id，组装在 API 进程内异步执行；
 * - `GET  /boards/:id/exports/:jobId`：轮询状态/进度/失败原因；
 * - `GET  /boards/:id/exports/:jobId/file`：成功后在任意设备凭任务 id 取回结果。
 *
 * 权限沿用 `export` 能力位：能读板且具备导出能力的分享链接同样可用；
 * 任务下载时重新校验权限，分享链接被吊销后旧任务也会失效。
 */

export const exportsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

/** `express.raw` 的超限错误发生在进入业务 handler 之前，翻译成导出专属 413 文案。 */
const rawExportBody: RequestHandler = (req, res, next) => {
  express.raw({ type: () => true, limit: EXPORT_MAX_BYTES, inflate: false })(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if ((err as { type?: string }).type === 'entity.too.large') {
      next(
        new AppError(
          413,
          'FILE_TOO_LARGE',
          `导出数据过大（上限 ${EXPORT_MAX_BYTES / (1024 * 1024)}MB），请减少 Frame 数量或稍后重试`,
        ),
      );
      return;
    }
    next(err);
  });
};

const jobIdSchema = z.string().uuid();

/** 任务状态/结果允许的下载 URL 只在成功时给出。 */
function publicJob(job: ExportJobRecord) {
  return {
    id: job.id,
    boardId: job.board_id,
    format: job.format,
    scope: job.scope,
    status: job.status,
    progress: job.progress,
    pageCount: job.page_count,
    fileName: job.file_name,
    mimeType: job.mime_type,
    size: job.result_size,
    error: job.error_code
      ? { code: job.error_code, message: job.error_message ?? '导出失败' }
      : null,
    createdAt: job.created_at.toISOString(),
    updatedAt: job.updated_at.toISOString(),
    expiresAt: job.expires_at.toISOString(),
    downloadUrl:
      job.status === 'succeeded' ? `/api/boards/${job.board_id}/exports/${job.id}/file` : null,
  };
}

/** 读板 + `export` 能力位；`logAudit` 只在真正发起导出时记录，轮询不写审计。 */
async function requireExportAccess(req: Request, boardId: string, logAudit: boolean) {
  const ip = clientIp(req);
  const access = await resolveBoardAccess(boardId, identityOf(req), await shareSessionOf(req));
  if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');

  if (!access.capabilities.includes('export')) {
    if (logAudit && access.shareLinkId) {
      logShareAccess({
        linkId: access.shareLinkId,
        boardId,
        action: 'export',
        outcome: 'denied',
        ip,
        userAgent: req.get('user-agent') ?? null,
      });
    }
    throw new AppError(403, 'CAPABILITY_REQUIRED', '当前分享链接不允许导出');
  }

  if (logAudit && access.shareLinkId) {
    logShareAccess({
      linkId: access.shareLinkId,
      boardId,
      action: 'export',
      outcome: 'granted',
      ip,
      userAgent: req.get('user-agent') ?? null,
    });
  }
  return access;
}

exportsRouter.post(
  '/boards/:id/exports',
  rawExportBody,
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);

    // 与图片上传 / PDF 导出同一套 CSRF 口径：自定义头强制跨站请求走预检。
    if (req.get('x-wb-export') !== '1') {
      throw new AppError(403, 'FORBIDDEN', 'missing export intent header');
    }

    const identity = identityOf(req);
    const ip = clientIp(req);
    const identityKey = identity.userId
      ? `user:${identity.userId}`
      : identity.guestId
        ? `guest:${identity.guestId}`
        : `ip:${ip}`;
    const wait = await rateLimitConsumeAll([exportJobIdentityRule(identityKey), exportJobIpRule(ip)]);
    if (wait !== null) {
      res.setHeader('Retry-After', String(wait));
      throw new AppError(429, 'TOO_MANY_ATTEMPTS', `导出太频繁，请 ${wait} 秒后再试`);
    }

    const access = await requireExportAccess(req, boardId, true);

    const bytes: unknown = req.body;
    if (!Buffer.isBuffer(bytes) || bytes.length === 0) {
      throw new AppError(400, 'INVALID_INPUT', '请求体必须是非空导出数据');
    }

    let payload: ReturnType<typeof parseExportPayload>;
    try {
      payload = parseExportPayload(bytes);
    } catch (err) {
      if (err instanceof ExportPayloadError) {
        throw new AppError(err.status, err.code, err.message);
      }
      throw err;
    }

    await cleanupExpiredExportJobs();
    const job = await createExportJob({
      boardId,
      format: payload.format,
      scope: payload.scope,
      fileName: payload.fileName,
      pageCount: payload.pages.length,
      userId: identity.userId,
      guestId: identity.userId ? null : identity.guestId,
      shareLinkId: access.shareLinkId,
    });

    // 响应先回，组装在后台跑；用户此时可以离开页面。
    setImmediate(() => {
      void runExportJob(job.id, payload.format, payload.pages);
    });

    res.status(202).json({ job: publicJob(job) });
  }),
);

exportsRouter.get(
  '/boards/:id/exports/:jobId',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const jobId = jobIdSchema.parse(req.params.jobId);
    await requireExportAccess(req, boardId, false);

    const job = await getExportJob(boardId, jobId);
    if (!job) throw new AppError(404, 'NOT_FOUND', 'export job not found');
    res.json({ job: publicJob(job) });
  }),
);

exportsRouter.get(
  '/boards/:id/exports/:jobId/file',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const jobId = jobIdSchema.parse(req.params.jobId);
    await requireExportAccess(req, boardId, false);

    const file = await getExportJobFile(boardId, jobId);
    if (!file) throw new AppError(404, 'NOT_FOUND', 'export job not found');
    if (file.status !== 'succeeded' || !file.result_bytes) {
      throw new AppError(409, 'EXPORT_NOT_READY', '导出尚未完成或已失败');
    }

    const bytes = Buffer.isBuffer(file.result_bytes) ? file.result_bytes : Buffer.from(file.result_bytes);
    const asciiName =
      file.file_name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_') || 'export';
    const encodedName = encodeURIComponent(file.file_name);

    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Content-Length', String(bytes.byteLength));
    res.setHeader('Content-Disposition', `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).send(bytes);
  }),
);
