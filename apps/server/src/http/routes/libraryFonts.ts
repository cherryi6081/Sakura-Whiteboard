import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import { isLibraryFontSlug, libraryFontOfSlug, MAX_LIBRARY_FONTS } from '@whiteboard/shared';
import { identityOf, type Identity } from '../../auth/identity.js';
import { issueGuestCookie } from '../../auth/guestCookie.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { planFontBatch } from '../../domain/fontBatch.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { GUEST_BOARD_RETENTION_DAYS } from '../../domain/retention.js';
import { pool } from '../../infra/db.js';
import { storage, StorageError } from '../../infra/storage.js';
import { AppError } from '../middlewares/error.js';

/**
 * 素材册字体 → 账号收藏的持久化接口。
 *
 * 与素材包 / 目录项同一套身份语义：
 * - 登录：写 `user_library_fonts`，按 user_id 永久归属；
 * - 游客：写 `guest_library_fonts`，按签名 `wb_gid` 归属，30 天后由 guestGc 清理；
 * - 无身份：GET 返回空；POST 先签发游客 cookie 再写。
 *
 * 字体分块保存在服务端存储（`fonts/<slug>/...`），由下面的受保护 GET 提供；
 * 只有「已添加到账号」且同源的请求才能取到，不作为公开静态资源暴露。
 */

export const libraryFontsRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

function requireFontSlug(req: Request): string {
  const slug = req.params.slug;
  if (!slug || !isLibraryFontSlug(slug)) {
    throw new AppError(404, 'FONT_NOT_FOUND', 'unknown font');
  }
  return slug;
}

/**
 * 字体分块是懒加载的 `<link>`/`FontFace` 请求，拿不到 Origin，用 `Sec-Fetch-Site`
 * 拦外站热链；旧浏览器退化为 Referer 同源校验，直接地址栏访问两者都没有，放行。
 */
function isSameOriginFontRequest(req: Request): boolean {
  const site = req.get('sec-fetch-site');
  if (site) return site === 'same-origin' || site === 'none';
  const referer = req.get('referer');
  if (!referer) return true;
  try {
    const forwarded = req.get('x-forwarded-host')?.split(',')[0]?.trim();
    return new URL(referer).host === (forwarded || req.get('host'));
  } catch {
    return false;
  }
}

export type LibraryFontsReply = {
  scope: 'user' | 'guest' | 'none';
  items: Array<{ slug: string; addedAt: string }>;
  expiresAt: string | null;
};

/** 已添加的字体 slug；单独接口与 `/library/bootstrap` 共用同一份查询。 */
export async function loadLibraryFonts(identity: Identity): Promise<LibraryFontsReply> {
  if (identity.userId) {
    const { rows } = await pool.query<{ font_slug: string; added_at: string }>(
      `select font_slug, added_at::text as added_at
         from user_library_fonts
        where user_id = $1
        order by added_at`,
      [identity.userId],
    );
    return {
      scope: 'user',
      items: rows.map((row) => ({ slug: row.font_slug, addedAt: row.added_at })),
      expiresAt: null,
    };
  }

  if (identity.guestId) {
    await pool.query('delete from guest_library_fonts where guest_id = $1 and expires_at <= now()', [
      identity.guestId,
    ]);
    const { rows } = await pool.query<{ font_slug: string; added_at: string; expires_at: string }>(
      `select font_slug, added_at::text as added_at, expires_at::text as expires_at
         from guest_library_fonts
        where guest_id = $1 and expires_at > now()
        order by added_at`,
      [identity.guestId],
    );
    const expiresAt = rows.length
      ? rows.map((row) => row.expires_at).sort()[0] ?? null
      : null;
    return {
      scope: 'guest',
      items: rows.map((row) => ({ slug: row.font_slug, addedAt: row.added_at })),
      expiresAt,
    };
  }

  return { scope: 'none', items: [], expiresAt: null };
}

libraryFontsRouter.get(
  '/library/fonts',
  handle(async (req, res) => {
    res.json(await loadLibraryFonts(identityOf(req)));
  }),
);

const batchSchema = z.object({
  slugs: z.array(z.string().trim().min(1).max(128)).min(1).max(50),
});

/**
 * 串行化同一账号 / 游客的字体安装，保证「先数剩余名额、再插入」不会并发超装。
 * 锁随事务提交释放；`key` 里带身份类型，避免用户与游客哈希碰撞互相影响。
 */
async function withFontLock<T>(key: string, run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(hashtext($1))', [key]);
    const result = await run(client);
    await client.query('commit');
    return result;
  } catch (err) {
    await client.query('rollback').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

async function installUserFonts(userId: string, slugs: string[]) {
  return withFontLock(`library-fonts:user:${userId}`, async (client) => {
    const { rows: before } = await client.query<{ font_slug: string }>(
      'select font_slug from user_library_fonts where user_id = $1',
      [userId],
    );
    const plan = planFontBatch(
      slugs,
      before.map((row) => row.font_slug),
      MAX_LIBRARY_FONTS,
    );

    if (plan.install.length > 0) {
      await client.query(
        `insert into user_library_fonts (user_id, font_slug)
         select $1, unnest($2::text[])
         on conflict (user_id, font_slug) do nothing`,
        [userId, plan.install],
      );
    }

    const { rows } = await client.query<{ font_slug: string; added_at: string }>(
      `select font_slug, added_at::text as added_at
         from user_library_fonts
        where user_id = $1`,
      [userId],
    );
    const addedAt = new Map(rows.map((row) => [row.font_slug, row.added_at]));
    const used = rows.length;
    return {
      scope: 'user' as const,
      // 只回报本次请求的安装结果；并发单条添加抢到的同样算已存在，不重复报安装
      installed: plan.install
        .filter((slug) => addedAt.has(slug))
        .map((slug) => ({ slug, addedAt: addedAt.get(slug)! })),
      already: plan.already,
      blocked: plan.blocked,
      limit: MAX_LIBRARY_FONTS,
      used,
      remaining: Math.max(0, MAX_LIBRARY_FONTS - used),
      expiresAt: null,
    };
  });
}

async function installGuestFonts(guestId: string, slugs: string[]) {
  return withFontLock(`library-fonts:guest:${guestId}`, async (client) => {
    await client.query('delete from guest_library_fonts where guest_id = $1 and expires_at <= now()', [
      guestId,
    ]);
    const { rows: before } = await client.query<{ font_slug: string }>(
      `select font_slug from guest_library_fonts
        where guest_id = $1 and expires_at > now()`,
      [guestId],
    );
    const plan = planFontBatch(
      slugs,
      before.map((row) => row.font_slug),
      MAX_LIBRARY_FONTS,
    );

    if (plan.install.length > 0) {
      await client.query(
        `insert into guest_library_fonts (guest_id, font_slug, expires_at)
         select $1, unnest($2::text[]), now() + make_interval(days => $3)
         on conflict (guest_id, font_slug)
         do update set expires_at = excluded.expires_at`,
        [guestId, plan.install, GUEST_BOARD_RETENTION_DAYS],
      );
    }

    const { rows } = await client.query<{ font_slug: string; added_at: string; expires_at: string }>(
      `select font_slug, added_at::text as added_at, expires_at::text as expires_at
         from guest_library_fonts
        where guest_id = $1 and expires_at > now()`,
      [guestId],
    );
    const addedAt = new Map(rows.map((row) => [row.font_slug, row.added_at]));
    const used = rows.length;
    return {
      scope: 'guest' as const,
      installed: plan.install
        .filter((slug) => addedAt.has(slug))
        .map((slug) => ({ slug, addedAt: addedAt.get(slug)! })),
      already: plan.already,
      blocked: plan.blocked,
      limit: MAX_LIBRARY_FONTS,
      used,
      remaining: Math.max(0, MAX_LIBRARY_FONTS - used),
      expiresAt: rows.length ? rows.map((row) => row.expires_at).sort()[0] ?? null : null,
    };
  });
}

/**
 * 「一键补齐」：一次只安装画板实际用到、且当前账号还没有的字体。
 *
 * 顶到 20 款上限时不静默失败：返回 `blocked`（因上限未装）与 `used/limit`，
 * 前端据此明确告知缺哪几款、还剩多少名额。`scope` 语义与单条添加一致。
 */
libraryFontsRouter.post(
  '/library/fonts/batch',
  handle(async (req, res) => {
    const body = batchSchema.parse(req.body ?? {});
    const invalid = [...new Set(body.slugs.filter((slug) => !isLibraryFontSlug(slug)))];
    if (invalid.length > 0) {
      throw new AppError(400, 'UNKNOWN_FONT', `unknown font: ${invalid.join(', ')}`);
    }

    const slugs = [...new Set(body.slugs)];
    const identity = identityOf(req);
    if (identity.userId) {
      res.json(await installUserFonts(identity.userId, slugs));
      return;
    }

    const guestId = identity.guestId ?? issueGuestCookie(res);
    res.json(await installGuestFonts(guestId, slugs));
  }),
);

libraryFontsRouter.post(
  '/library/fonts/:slug',
  handle(async (req, res) => {
    const slug = requireFontSlug(req);
    const identity = identityOf(req);

    if (identity.userId) {
      await pool.query(
        `insert into user_library_fonts (user_id, font_slug)
         values ($1, $2)
         on conflict (user_id, font_slug) do nothing`,
        [identity.userId, slug],
      );
      const { rows } = await pool.query<{ added_at: string }>(
        `select added_at::text as added_at
           from user_library_fonts
          where user_id = $1 and font_slug = $2`,
        [identity.userId, slug],
      );
      res.json({ scope: 'user', added: true, addedAt: rows[0]?.added_at ?? null, expiresAt: null });
      return;
    }

    const guestId = identity.guestId ?? issueGuestCookie(res);
    const { rows } = await pool.query<{ added_at: string; expires_at: string }>(
      `insert into guest_library_fonts (guest_id, font_slug, expires_at)
       values ($1, $2, now() + make_interval(days => $3))
       on conflict (guest_id, font_slug)
       do update set expires_at = excluded.expires_at
       returning added_at::text as added_at, expires_at::text as expires_at`,
      [guestId, slug, GUEST_BOARD_RETENTION_DAYS],
    );
    res.json({
      scope: 'guest',
      added: true,
      addedAt: rows[0]?.added_at ?? null,
      expiresAt: rows[0]?.expires_at ?? null,
    });
  }),
);

libraryFontsRouter.delete(
  '/library/fonts/:slug',
  handle(async (req, res) => {
    const slug = req.params.slug;
    const identity = identityOf(req);
    if (identity.userId) {
      const { rowCount } = await pool.query(
        'delete from user_library_fonts where user_id = $1 and font_slug = $2',
        [identity.userId, slug],
      );
      res.json({ scope: 'user', removed: (rowCount ?? 0) > 0 });
      return;
    }
    if (identity.guestId) {
      const { rowCount } = await pool.query(
        'delete from guest_library_fonts where guest_id = $1 and font_slug = $2',
        [identity.guestId, slug],
      );
      res.json({ scope: 'guest', removed: (rowCount ?? 0) > 0 });
      return;
    }
    res.json({ scope: 'none', removed: false });
  }),
);

/**
 * 字体分块读取（受保护）。
 *
 * 判定顺序：白名单 slug/file → 有身份 → 已收藏该字体 → 同源 → 读存储。
 *
 * 为什么用 cookie 身份而不是签名 URL：字体地址在注册时一次性固定，会话里按需
 * 懒加载字形，短时效签名会让延迟加载失败；而 `Fonts.register` 不支持刷新地址。
 * cookie 还能随「移除字体」即时收回权限，比仅页面隐藏更彻底。
 */
/** 读取并回传一个字体分块；授权由调用方在进入前完成。 */
async function sendFontBytes(res: Response, slug: string, file: string): Promise<void> {
  let bytes: Buffer | null;
  try {
    bytes = await storage.read(`fonts/${slug}/${file}`);
  } catch (err) {
    if (err instanceof StorageError) {
      throw new AppError(503, 'STORAGE_UNAVAILABLE', 'font storage unavailable');
    }
    throw err;
  }
  if (!bytes) throw new AppError(404, 'FONT_NOT_FOUND', 'font bytes missing');

  res.setHeader('Content-Type', 'font/woff2');
  res.setHeader('Content-Length', String(bytes.length));
  // 分片文件名带 sha256：内容不会变，可长期强缓存；授权按 cookie 判定，保持 private
  res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.send(bytes);
}

libraryFontsRouter.get(
  '/library/fonts/:slug/files/:file',
  handle(async (req, res) => {
    const slug = requireFontSlug(req);
    const file = String(req.params.file ?? '');
    const font = libraryFontOfSlug(slug);
    const uri = `/api/library/fonts/${slug}/files/${file}`;
    if (!file || !font || !font.files.some((item) => item.uri === uri)) {
      throw new AppError(404, 'FONT_NOT_FOUND', 'unknown font file');
    }

    const identity = identityOf(req);
    if (identity.userId) {
      const { rowCount } = await pool.query(
        'select 1 from user_library_fonts where user_id = $1 and font_slug = $2 limit 1',
        [identity.userId, slug],
      );
      if (!rowCount) throw new AppError(403, 'FONT_NOT_OWNED', 'font not added to account');
    } else if (identity.guestId) {
      const { rowCount } = await pool.query(
        `select 1 from guest_library_fonts
          where guest_id = $1 and font_slug = $2 and expires_at > now()
          limit 1`,
        [identity.guestId, slug],
      );
      if (!rowCount) throw new AppError(403, 'FONT_NOT_OWNED', 'font not added to account');
    } else {
      throw new AppError(401, 'UNAUTHENTICATED', 'login or guest identity required');
    }

    if (!isSameOriginFontRequest(req)) {
      throw new AppError(403, 'FORBIDDEN', 'cross-site font request rejected');
    }

    await sendFontBytes(res, slug, file);
  }),
);

/**
 * 画板级字体分块：**不写入账号收藏，也不占 20 款上限**。
 *
 * 别人保存的板或旧快照里只有 `fontFamily` 数字 id，打开者账号里未必添加过对应字体。
 * 客户端从快照拿到的 id→slug 映射后走这里取字形，只要求「能读这块板」且
 * 「该字体确实被这块板的文本元素使用」，避免把素材册字体变成任意板可取的公开资源。
 *
 * 字体使用情况按板缓存 30 秒：一个字体常有几十个 unicode-range 分块，
 * 不能每块都查一次 elements 表。
 */
const FONT_USAGE_TTL_MS = 30_000;
const usedFontIdsByBoard = new Map<string, { ids: Set<number>; at: number }>();

async function boardUsesFont(boardId: string, fontId: number): Promise<boolean> {
  const cached = usedFontIdsByBoard.get(boardId);
  if (cached && Date.now() - cached.at < FONT_USAGE_TTL_MS) return cached.ids.has(fontId);

  const { rows } = await pool.query<{ font_family: string | null }>(
    `select distinct data->>'fontFamily' as font_family
       from elements
      where board_id = $1 and is_deleted = false and type = 'text'`,
    [boardId],
  );
  const ids = new Set<number>();
  for (const row of rows) {
    const id = Number(row.font_family);
    if (Number.isFinite(id)) ids.add(id);
  }
  usedFontIdsByBoard.set(boardId, { ids, at: Date.now() });
  // 只做有界缓存：超限时丢掉最早写入的一项，避免长期运行时无限增长
  if (usedFontIdsByBoard.size > 1000) {
    const oldest = usedFontIdsByBoard.keys().next().value;
    if (oldest) usedFontIdsByBoard.delete(oldest);
  }
  return ids.has(fontId);
}

libraryFontsRouter.get(
  '/boards/:id/fonts/:slug/files/:file',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const slug = requireFontSlug(req);
    const file = String(req.params.file ?? '');
    const font = libraryFontOfSlug(slug);
    if (!file || !font || !font.files.some((item) => item.name === file)) {
      throw new AppError(404, 'FONT_NOT_FOUND', 'unknown font file');
    }

    const access = await resolveBoardAccess(boardId, identityOf(req), await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');

    if (!isSameOriginFontRequest(req)) {
      throw new AppError(403, 'FORBIDDEN', 'cross-site font request rejected');
    }
    if (!(await boardUsesFont(boardId, font.excalidrawId))) {
      throw new AppError(403, 'FONT_NOT_IN_SCENE', 'font is not used by this board');
    }

    await sendFontBytes(res, slug, file);
  }),
);
