import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import {
  clientIp,
  aiImageIpRule,
  aiImageUserRule,
  rateLimitConsumeAll,
} from '../middlewares/rateLimit.js';
import { logger } from '../../infra/logger.js';
import {
  AI_IMAGE_PROMPT_MAX,
  AI_IMAGE_SIZES,
  AiImageError,
  aiImageStatus,
  generateZhipuImage,
  isAiImageConfigured,
} from '../../domain/zhipuImage.js';
import { persistImageAsset } from './assets.js';
import { sameOriginOnly } from './auth.js';

/**
 * AI 绘图 REST（智谱 CogView）。
 *
 * - `GET  /api/ai-images/status`：前端面板初始化，告知是否已配置与可选尺寸；
 * - `POST /api/boards/:id/ai-images`：按提示词生成图片并**直接落成白板资产**。
 *
 * 权限与普通图片上传同一口径：必须登录且对白板有编辑权（游客/只读不可用）。
 * 生成结果不直接返回第三方 URL，而是先在服务端下载、校验、入库，
 * 前端再用现有资产读取链路取回 dataURL 插入画布。
 */

export const aiImagesRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const generateSchema = z.object({
  prompt: z.string().trim().min(2, '提示词至少 2 个字符').max(AI_IMAGE_PROMPT_MAX),
  size: z.enum([...AI_IMAGE_SIZES] as [(typeof AI_IMAGE_SIZES)[number], ...(typeof AI_IMAGE_SIZES)[number][]]).default('1024x1024'),
});

function throwUpstream(err: AiImageError): never {
  switch (err.code) {
    case 'NOT_CONFIGURED':
      throw new AppError(503, 'AI_NOT_CONFIGURED', '服务端未配置 AI 绘图（缺少 ZHIPU_API_KEY）');
    case 'UPSTREAM_AUTH':
      throw new AppError(503, 'AI_AUTH_FAILED', 'AI 绘图凭证无效，请联系管理员检查 ZHIPU_API_KEY');
    case 'UPSTREAM_RATE_LIMITED':
      throw new AppError(429, 'AI_RATE_LIMITED', 'AI 绘图额度或频率已达上限，请稍后再试');
    case 'UPSTREAM_BAD_REQUEST':
      throw new AppError(400, 'AI_PROMPT_REJECTED', '提示词被生图服务拒绝，请调整后重试');
    case 'UPSTREAM_UNAVAILABLE':
      throw new AppError(502, 'AI_UPSTREAM', 'AI 绘图服务暂不可用，请稍后重试');
    case 'EMPTY_RESULT':
    case 'INVALID_IMAGE':
      throw new AppError(502, 'AI_BAD_RESPONSE', 'AI 绘图没有返回可用图片，请重试');
  }
}

aiImagesRouter.get('/ai-images/status', (_req, res) => {
  res.json(aiImageStatus());
});

aiImagesRouter.post(
  '/boards/:id/ai-images',
  sameOriginOnly,
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const identity = identityOf(req);

    if (!identity.userId) {
      throw new AppError(401, 'UNAUTHENTICATED', '登录后才能使用 AI 绘图');
    }

    const access = await resolveBoardAccess(boardId, identity, await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');
    if (access.role === 'viewer') {
      throw new AppError(403, 'FORBIDDEN', '只读白板上不能使用 AI 绘图');
    }

    if (!isAiImageConfigured()) {
      throw new AppError(503, 'AI_NOT_CONFIGURED', '服务端未配置 AI 绘图（缺少 ZHIPU_API_KEY）');
    }

    const wait = await rateLimitConsumeAll([
      aiImageUserRule(identity.userId),
      aiImageIpRule(clientIp(req)),
    ]);
    if (wait !== null) {
      res.setHeader('Retry-After', String(wait));
      throw new AppError(429, 'RATE_LIMITED', `AI 绘图太频繁，请 ${Math.ceil(wait / 60)} 分钟后再试`);
    }

    const body = generateSchema.parse(req.body ?? {});

    let generated: Awaited<ReturnType<typeof generateZhipuImage>>;
    try {
      generated = await generateZhipuImage({ prompt: body.prompt, size: body.size });
    } catch (err) {
      if (err instanceof AiImageError) {
        logger.warn({ code: err.code, boardId }, 'ai image generation failed');
        throwUpstream(err);
      }
      throw err;
    }

    const { asset, deduped } = await persistImageAsset({
      boardId,
      uploaderId: identity.userId,
      bytes: generated.bytes,
      detected: generated.detected,
    });

    res.status(deduped ? 200 : 201).json({ asset, deduped });
  }),
);
