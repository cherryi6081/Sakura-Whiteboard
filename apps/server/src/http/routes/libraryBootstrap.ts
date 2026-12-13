import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { identityOf } from '../../auth/identity.js';
import { loadLibraryFonts } from './libraryFonts.js';
import { loadMinePacks, loadPublicPacks } from './libraryPacks.js';
import { loadLibraryThemes } from './libraryThemes.js';

/**
 * 素材册首屏的聚合接口。
 *
 * 素材册一进页要同时知道「已添加的目录项」「公开包」「我的包」「已添加的字体」，
 * 原来拆成 4 个请求并发打出去，白白多 3 次 RTT，而且这 4 个请求都排在
 * 入口 JS / CSS 前面抢带宽。这里合并成一次往返，四条查询在服务端并行，
 * 返回结构与各自单独接口完全一致，前端把结果直接塞进对应的 store。
 *
 * 单独接口仍然保留：画板侧栏、登录态切换后的强制刷新都还在用。
 */

export const libraryBootstrapRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

libraryBootstrapRouter.get(
  '/library/bootstrap',
  handle(async (req, res) => {
    const identity = identityOf(req);
    const [themes, fonts, packs, mine] = await Promise.all([
      loadLibraryThemes(identity),
      loadLibraryFonts(identity),
      loadPublicPacks(identity),
      // 「我的包」只对登录用户有意义；游客/匿名直接给空，省一次必然 401 的往返
      identity.userId ? loadMinePacks(identity.userId) : Promise.resolve([]),
    ]);
    res.json({ themes, fonts, packs, mine });
  }),
);
