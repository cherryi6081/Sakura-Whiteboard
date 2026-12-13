import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { isLibraryCatalogSlug, libraryPackIdOfSlug } from '@whiteboard/shared';
import { identityOf, type Identity } from '../../auth/identity.js';
import { issueGuestCookie } from '../../auth/guestCookie.js';
import { GUEST_BOARD_RETENTION_DAYS } from '../../domain/retention.js';
import { pool } from '../../infra/db.js';
import { AppError } from '../middlewares/error.js';

/**
 * 素材库目录项 → 内置素材的持久化接口。
 *
 * 身份只从 cookie / 会话推导（`identityOf`）：
 * - 登录：写 `user_library_themes`，按 user_id 永久归属；
 * - 游客：写 `guest_library_themes`，按签名 `wb_gid` 归属，30 天后由 guestGc 清理；
 * - 无身份：GET 返回空；POST 先签发游客 cookie 再写。
 *
 * 服务端只认白名单 slug，原图由前端从静态资源加载。
 */

export const libraryThemesRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

type Scope = 'user' | 'guest' | 'none';

function scopeOf(req: Request): Scope {
  const identity = identityOf(req);
  if (identity.userId) return 'user';
  if (identity.guestId) return 'guest';
  return 'none';
}

export type LibraryThemesReply = {
  scope: Scope;
  items: Array<{ slug: string; addedAt: string }>;
  expiresAt: string | null;
};

/** 已添加的目录项 slug；单独接口与 `/library/bootstrap` 共用同一份查询。 */
export async function loadLibraryThemes(identity: Identity): Promise<LibraryThemesReply> {
  if (identity.userId) {
    const { rows } = await pool.query<{ theme_slug: string; added_at: string }>(
      `select theme_slug, added_at::text as added_at
         from user_library_themes
        where user_id = $1
        order by added_at`,
      [identity.userId],
    );
    return {
      scope: 'user',
      items: rows.map((row) => ({ slug: row.theme_slug, addedAt: row.added_at })),
      expiresAt: null,
    };
  }

  if (identity.guestId) {
    await pool.query('delete from guest_library_themes where guest_id = $1 and expires_at <= now()', [
      identity.guestId,
    ]);
    const { rows } = await pool.query<{ theme_slug: string; added_at: string; expires_at: string }>(
      `select theme_slug, added_at::text as added_at, expires_at::text as expires_at
         from guest_library_themes
        where guest_id = $1 and expires_at > now()
        order by added_at`,
      [identity.guestId],
    );
    const expiresAt = rows.length
      ? rows.map((row) => row.expires_at).sort()[0] ?? null
      : null;
    return {
      scope: 'guest',
      items: rows.map((row) => ({ slug: row.theme_slug, addedAt: row.added_at })),
      expiresAt,
    };
  }

  return { scope: 'none', items: [], expiresAt: null };
}

libraryThemesRouter.get(
  '/library/themes',
  handle(async (req, res) => {
    res.json(await loadLibraryThemes(identityOf(req)));
  }),
);

libraryThemesRouter.post(
  '/library/themes/:slug',
  handle(async (req, res) => {
    const { slug } = req.params;
    const publishedId = slug ? libraryPackIdOfSlug(slug) : null;
    if (publishedId) {
      // 用户公开包：必须仍在架；添加记录同时写入 library_pack_adds，供卡片计数。
      const { rows: packs } = await pool.query<{ id: string }>(
        `select id from library_packs where id = $1 and status = 'published'`,
        [publishedId],
      );
      if (!packs[0]) throw new AppError(404, 'THEME_NOT_FOUND', 'unknown theme');

      const identity = identityOf(req);
      if (identity.userId) {
        await pool.query(
          `insert into library_pack_adds (pack_id, user_id) values ($1, $2)
           on conflict do nothing`,
          [publishedId, identity.userId],
        );
        await pool.query(
          `insert into user_library_themes (user_id, theme_slug) values ($1, $2)
           on conflict (user_id, theme_slug) do nothing`,
          [identity.userId, slug],
        );
        const { rows } = await pool.query<{ added_at: string }>(
          `select added_at::text as added_at
             from user_library_themes
            where user_id = $1 and theme_slug = $2`,
          [identity.userId, slug],
        );
        res.json({ scope: 'user', added: true, addedAt: rows[0]?.added_at ?? null, expiresAt: null });
        return;
      }

      const guestId = identity.guestId ?? issueGuestCookie(res);
      await pool.query(
        `insert into library_pack_adds (pack_id, guest_id) values ($1, $2)
         on conflict do nothing`,
        [publishedId, guestId],
      );
      const { rows } = await pool.query<{ added_at: string; expires_at: string }>(
        `insert into guest_library_themes (guest_id, theme_slug, expires_at)
         values ($1, $2, now() + make_interval(days => $3))
         on conflict (guest_id, theme_slug)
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
      return;
    }

    if (!slug || !isLibraryCatalogSlug(slug)) {
      throw new AppError(404, 'THEME_NOT_FOUND', 'unknown theme');
    }

    const identity = identityOf(req);
    if (identity.userId) {
      await pool.query(
        `insert into user_library_themes (user_id, theme_slug)
         values ($1, $2)
         on conflict (user_id, theme_slug) do nothing`,
        [identity.userId, slug],
      );
      const { rows } = await pool.query<{ added_at: string }>(
        `select added_at::text as added_at
           from user_library_themes
          where user_id = $1 and theme_slug = $2`,
        [identity.userId, slug],
      );
      res.json({ scope: 'user', added: true, addedAt: rows[0]?.added_at ?? null, expiresAt: null });
      return;
    }

    const guestId = identity.guestId ?? issueGuestCookie(res);
    const { rows } = await pool.query<{ added_at: string; expires_at: string }>(
      `insert into guest_library_themes (guest_id, theme_slug, expires_at)
       values ($1, $2, now() + make_interval(days => $3))
       on conflict (guest_id, theme_slug)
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

libraryThemesRouter.delete(
  '/library/themes/:slug',
  handle(async (req, res) => {
    const slug = req.params.slug;
    const publishedId = slug ? libraryPackIdOfSlug(slug) : null;
    const identity = identityOf(req);
    if (publishedId) {
      if (identity.userId) {
        await pool.query('delete from library_pack_adds where pack_id = $1 and user_id = $2', [
          publishedId,
          identity.userId,
        ]);
      } else if (identity.guestId) {
        await pool.query('delete from library_pack_adds where pack_id = $1 and guest_id = $2', [
          publishedId,
          identity.guestId,
        ]);
      }
    }
    if (identity.userId) {
      const { rowCount } = await pool.query(
        'delete from user_library_themes where user_id = $1 and theme_slug = $2',
        [identity.userId, slug],
      );
      res.json({ scope: 'user', removed: (rowCount ?? 0) > 0 });
      return;
    }
    if (identity.guestId) {
      const { rowCount } = await pool.query(
        'delete from guest_library_themes where guest_id = $1 and theme_slug = $2',
        [identity.guestId, slug],
      );
      res.json({ scope: 'guest', removed: (rowCount ?? 0) > 0 });
      return;
    }
    res.json({ scope: 'none', removed: false });
  }),
);

