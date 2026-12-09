import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import {
  AI_DIAGRAM_PROMPT_MAX,
  aiDiagramKindSchema,
  type AiDiagramPlan,
} from '@whiteboard/shared';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import {
  clientIp,
  aiDiagramIpRule,
  aiDiagramUserRule,
  rateLimitConsumeAll,
} from '../middlewares/rateLimit.js';
import { logger } from '../../infra/logger.js';
import {
  AiDiagramError,
  aiDiagramStatus,
  generateZhipuDiagram,
  isAiDiagramConfigured,
} from '../../domain/aiDiagram.js';
import { layoutDiagram } from '../../domain/aiDiagramLayout.js';
import { sameOriginOnly } from './auth.js';

/**
 * AI 可编辑图表 REST（智谱 GLM）。
 *
 * - `GET  /api/ai-diagrams/status`：前端面板初始化，告知是否已配置、支持类型与提示词上限；
 * - `POST /api/boards/:id/ai-diagrams`：按提示词生成**节点 + 连线**语义结构，
 *   服务端完成校验与布局后返回坐标 plan；前端转成原生 Excalidraw 元素插入画布。
 *
 * 权限与位图生成同一口径：必须登录且对白板有编辑权（游客/只读不可用）。
 * 失败（上游不可用 / 模型输出不合规 / 布局失败）不会返回半成品 plan。
 */

export const aiDiagramsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const generateSchema = z.object({
  prompt: z.string().trim().min(2, '提示词至少 2 个字符').max(AI_DIAGRAM_PROMPT_MAX),
  kind: aiDiagramKindSchema,
});

function throwUpstream(err: AiDiagramError): never {
  switch (err.code) {
    case 'NOT_CONFIGURED':
      throw new AppError(503, 'AI_NOT_CONFIGURED', '服务端未配置 AI 图表（缺少 ZHIPU_API_KEY）');
    case 'UPSTREAM_AUTH':
      throw new AppError(503, 'AI_AUTH_FAILED', 'AI 图表凭证无效，请联系管理员检查 ZHIPU_API_KEY');
    case 'UPSTREAM_RATE_LIMITED':
      throw new AppError(429, 'AI_RATE_LIMITED', 'AI 图表额度或频率已达上限，请稍后再试');
    case 'UPSTREAM_BAD_REQUEST':
      throw new AppError(400, 'AI_PROMPT_REJECTED', '提示词被图表服务拒绝，请调整后重试');
    case 'UPSTREAM_UNAVAILABLE':
      throw new AppError(502, 'AI_UPSTREAM', 'AI 图表服务暂不可用，请稍后重试');
    case 'EMPTY_RESULT':
      throw new AppError(502, 'AI_BAD_RESPONSE', 'AI 图表没有返回内容，请重试');
    case 'INVALID_MODEL_OUTPUT':
      throw new AppError(502, 'AI_DIAGRAM_INVALID', '模型没有返回合规的图表结构，请重试');
  }
}

aiDiagramsRouter.get('/ai-diagrams/status', (_req, res) => {
  res.json(aiDiagramStatus());
});

aiDiagramsRouter.post(
  '/boards/:id/ai-diagrams',
  sameOriginOnly,
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const identity = identityOf(req);

    if (!identity.userId) {
      throw new AppError(401, 'UNAUTHENTICATED', '登录后才能使用 AI 图表');
    }

    const access = await resolveBoardAccess(boardId, identity, await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');
    if (access.role === 'viewer') {
      throw new AppError(403, 'FORBIDDEN', '只读白板上不能使用 AI 图表');
    }

    if (!isAiDiagramConfigured()) {
      throw new AppError(503, 'AI_NOT_CONFIGURED', '服务端未配置 AI 图表（缺少 ZHIPU_API_KEY）');
    }

    const wait = await rateLimitConsumeAll([
      aiDiagramUserRule(identity.userId),
      aiDiagramIpRule(clientIp(req)),
    ]);
    if (wait !== null) {
      res.setHeader('Retry-After', String(wait));
      throw new AppError(429, 'RATE_LIMITED', `AI 图表生成太频繁，请 ${Math.ceil(wait / 60)} 分钟后再试`);
    }

    const body = generateSchema.parse(req.body ?? {});

    let spec: Awaited<ReturnType<typeof generateZhipuDiagram>>;
    try {
      spec = await generateZhipuDiagram({ prompt: body.prompt, kind: body.kind });
    } catch (err) {
      if (err instanceof AiDiagramError) {
        logger.warn({ code: err.code, boardId, kind: body.kind }, 'ai diagram generation failed');
        throwUpstream(err);
      }
      throw err;
    }

    let plan: AiDiagramPlan;
    try {
      plan = layoutDiagram(spec);
    } catch (err) {
      logger.warn(
        { boardId, kind: body.kind, reason: err instanceof Error ? err.message : String(err) },
        'ai diagram layout failed',
      );
      throw new AppError(502, 'AI_DIAGRAM_INVALID', '图表布局失败，请重试');
    }

    res.status(200).json({ plan });
  }),
);
