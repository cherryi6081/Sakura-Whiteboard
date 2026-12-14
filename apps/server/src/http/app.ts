import '../load-env.js';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import express from 'express';
import compression from 'compression';
import { config } from '../config.js';
import { healthRouter } from './routes/health.js';
import { boardsRouter } from './routes/boards.js';
import { authRouter } from './routes/auth.js';
import { accountSecurityRouter } from './routes/accountSecurity.js';
import { guestRouter } from './routes/guest.js';
import { sharesRouter } from './routes/shares.js';
import { exportsRouter } from './routes/exports.js';
import { shareSessionsRouter } from './routes/shareSessions.js';
import { boardMembersRouter } from './routes/boardMembers.js';
import { editRequestsRouter } from './routes/editRequests.js';
import { copyBoardRouter } from './routes/copyBoard.js';
import { boardThumbnailsRouter } from './routes/boardThumbnails.js';
import { assetsRouter } from './routes/assets.js';
import { aiImagesRouter } from './routes/aiImages.js';
import { aiDiagramsRouter } from './routes/aiDiagrams.js';
import { avatarRouter } from './routes/avatar.js';
import { trashRouter } from './routes/trash.js';
import { historyRouter } from './routes/history.js';
import { spacesRouter } from './routes/spaces.js';
import { libraryThemesRouter } from './routes/libraryThemes.js';
import { libraryFontsRouter } from './routes/libraryFonts.js';
import { libraryPacksRouter } from './routes/libraryPacks.js';
import { libraryBootstrapRouter } from './routes/libraryBootstrap.js';
import { commentsRouter } from './routes/comments.js';
import { notificationsRouter } from './routes/notifications.js';
import { attachIdentity } from '../auth/identity.js';
import { errorHandler, notFound } from './middlewares/error.js';
import { securityHeaders } from './middlewares/securityHeaders.js';

/** 文件名不含内容 hash 的静态图目录：只给一天强缓存（重新导入会同名覆盖） */
const STATIC_DAY_PREFIXES = [
  '/handbook/',
  '/handbook-thumbs/',
  '/handbook-covers/',
  '/catalog/',
  '/template-covers/',
  '/emoji/',
  '/emoji-packs/',
  '/font-previews/',
];

/**
 * 生产镜像里前端由 API 同源托管（`WEB_DIST` 指向构建产物）。
 * 好处：cookie 同源、无需 Vite 代理、`--scale api=2` 每个实例都能直接出页面。
 * 开发环境不设该变量，交回 Vite dev server。
 */
function mountWeb(app: express.Express) {
  if (!config.WEB_DIST) return;
  const dist = resolve(process.cwd(), config.WEB_DIST);
  const indexHtml = join(dist, 'index.html');
  if (!existsSync(indexHtml)) {
    console.warn('[web] WEB_DIST 指向的目录没有 index.html，仅提供 API', { dist });
    return;
  }
  app.use(
    express.static(dist, {
      index: false,
      setHeaders(res, filePath) {
        const rel = filePath.slice(dist.length).replace(/\\/g, '/');
        // 构建产物文件名带内容 hash：一年强缓存，回访不再发请求
        if (rel.startsWith('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          return;
        }
        // 素材图/缩略图是「包目录 + 序号」命名，重新导入会同名覆盖，
        // 所以只给一天强缓存 + ETag，避免长期看到旧图。
        if (STATIC_DAY_PREFIXES.some((prefix) => rel.startsWith(prefix))) {
          res.setHeader('Cache-Control', 'public, max-age=86400');
        }
      },
    }),
  );
  app.get('*', (req, res, next) => {
    // /api 与 /socket.io（含其 404）继续走 JSON 错误契约，不能被 SPA fallback 吞掉
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexHtml, (err) => {
      if (err) next(err);
    });
  });
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // 压缩必须自己兜底：线上只有 Express 静态托管，没有前置反代/CDN。
  // `compression` 会按 Content-Type 跳过 png/webp/woff2/zip/pdf 等已压缩格式，
  // 导出下载（zip/pdf）与流式响应原样透传，只压缩 JS/CSS/HTML/JSON 这类文本。
  app.use(compression());
  // 安全头最先挂：静态页、API、错误响应都能带上（路由级 CSP 可覆盖这里的基础值）
  app.use(securityHeaders);
  app.use(express.json({ limit: '64kb' }));
  // 身份只从签名 cookie / Redis 会话推导（M5-1）；所有 /api 路由共享同一个 req.identity
  app.use('/api', attachIdentity);

  app.use('/api', healthRouter);
  app.use('/api', authRouter);
  app.use('/api', accountSecurityRouter);
  app.use('/api', avatarRouter);
  app.use('/api', guestRouter);
  app.use('/api', sharesRouter);
  // 异步导出任务：/boards/:id/exports 需要在 boardsRouter 之前匹配
  app.use('/api', exportsRouter);
  app.use('/api', shareSessionsRouter);
  app.use('/api', boardMembersRouter);
  app.use('/api', editRequestsRouter);
  app.use('/api', copyBoardRouter);
  app.use('/api', boardThumbnailsRouter);
  app.use('/api', assetsRouter);
  // AI 绘图：/boards/:id/ai-images 需要在 boardsRouter 之前挂载
  app.use('/api', aiImagesRouter);
  // AI 可编辑图表：/boards/:id/ai-diagrams 同样需要在 boardsRouter 之前挂载
  app.use('/api', aiDiagramsRouter);
  // 必须在 boardsRouter 之前：/boards/trash 不能被 /boards/:id 抢先解析
  app.use('/api', trashRouter);
  app.use('/api', spacesRouter);
  app.use('/api', libraryThemesRouter);
  app.use('/api', libraryFontsRouter);
  app.use('/api', libraryPacksRouter);
  // 素材册首屏聚合：一次往返拿齐已添加目录项 / 公开包 / 我的包 / 已添加字体
  app.use('/api', libraryBootstrapRouter);
  app.use('/api', notificationsRouter);
  // 评论：/boards/:id/comments 需要在 boardsRouter 之前匹配
  app.use('/api', commentsRouter);
  // 版本历史：/boards/:id/history 需要在 boardsRouter 之前匹配
  app.use('/api', historyRouter);
  app.use('/api', boardsRouter);

  mountWeb(app);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
