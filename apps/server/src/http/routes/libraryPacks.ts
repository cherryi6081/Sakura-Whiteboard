import { Router } from 'express';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { ASSET_MIME_TYPES, LIMITS, publishedLibrarySlugOf } from '@whiteboard/shared';
import { identityOf, type Identity } from '../../auth/identity.js';
import { pool } from '../../infra/db.js';
import { storage, StorageError } from '../../infra/storage.js';
import { detectImage } from '../../domain/imageFile.js';
import { AppError } from '../middlewares/error.js';

/**
 * 用户公开素材包：发布、上传、上下线与读取。
 *
 * 链路：本地导入包 → `POST /library/packs` 建草稿/复用记录 → 逐张
 * `PUT /library/packs/:id/assets/:seq` 上传原图 → `PATCH` 置为 published。
 * 素材册列表与「我的包」状态都以数据库为准，前端不做假数据。
 *
 * 权限：发布/上传/上下线只允许包主；读取公开包不需要登录，已下线但
 * 仍被他人添加的包，对添加过的人保持可读。
 */

export const libraryPacksRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const rawImage = express.raw({ type: () => true, limit: LIMITS.assetMaxBytes, inflate: false });

const PACK_COLUMNS = `p.id, p.owner_id, p.local_slug, p.title, p.author, p.description,
  p.kind, p.tags, p.formats, p.animated, p.asset_count, p.status,
  p.published_at::text as published_at, p.created_at::text as created_at,
  p.updated_at::text as updated_at`;

type PackRow = {
  id: string;
  owner_id: string;
  local_slug: string;
  title: string;
  author: string;
  description: string;
  kind: 'emoji' | 'sticker';
  tags: string[];
  formats: string;
  animated: boolean;
  asset_count: number;
  status: 'draft' | 'published' | 'unlisted';
  published_at: string | null;
  created_at: string;
  updated_at: string;
  add_count?: number;
  mine?: boolean;
};

type AssetRow = {
  seq: number;
  name: string;
  short_name: string;
  source_file: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  hash: string;
  frames: number;
  duration_ms: number;
  animated: boolean;
  storage_key: string | null;
  uploaded_at: string | null;
};

function requireUser(req: Request): Identity & { userId: string } {
  const identity = identityOf(req);
  if (!identity.userId) throw new AppError(401, 'UNAUTHENTICATED', '公开素材包需要登录');
  return identity as Identity & { userId: string };
}

async function loadPack(id: string): Promise<PackRow | null> {
  const { rows } = await pool.query<PackRow>(
    `select ${PACK_COLUMNS} from library_packs p where p.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

async function requireOwnedPack(req: Request, id: string): Promise<PackRow> {
  const identity = requireUser(req);
  const pack = await loadPack(id);
  if (!pack || pack.owner_id !== identity.userId) {
    throw new AppError(404, 'PACK_NOT_FOUND', '素材包不存在');
  }
  return pack;
}

function formatOf(mime: string): 'png' | 'gif' | 'webp' | 'jpg' {
  if (mime === 'image/gif') return 'gif';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'image/jpeg') return 'jpg';
  return 'png';
}

function storageKeyOf(packId: string, seq: number, sha256: string, format: string): string {
  return `library/${packId}/${seq}-${sha256}.${format}`;
}

async function packViews(rows: PackRow[]): Promise<
  Array<{
    id: string;
    slug: string;
    localSlug: string;
    title: string;
    author: string;
    description: string;
    kind: 'emoji' | 'sticker';
    tags: string[];
    formats: string;
    animated: boolean;
    count: number;
    bytes: number;
    addCount: number;
    status: PackRow['status'];
    mine: boolean;
    publishedAt: string | null;
    updatedAt: string;
    assets: Array<{
      seq: number;
      name: string;
      shortName: string;
      sourceFile: string;
      format: string;
      width: number;
      height: number;
      bytes: number;
      hash: string;
      frames: number;
      durationMs: number;
      animated: boolean;
      uploaded: boolean;
      url: string;
    }>;
  }>
> {
  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);
  const { rows: assets } = await pool.query<AssetRow & { pack_id: string }>(
    `select pack_id, seq, name, short_name, source_file, format, width, height, bytes, hash,
            frames, duration_ms, animated, storage_key, uploaded_at::text as uploaded_at
       from library_pack_assets
      where pack_id = any($1::uuid[])
      order by pack_id, seq`,
    [ids],
  );
  const byPack = new Map<string, AssetRow[]>();
  for (const asset of assets) {
    const list = byPack.get(asset.pack_id) ?? [];
    list.push(asset);
    byPack.set(asset.pack_id, list);
  }
  return rows.map((row) => {
    const list = byPack.get(row.id) ?? [];
    return {
      id: row.id,
      slug: publishedLibrarySlugOf(row.id),
      localSlug: row.local_slug,
      title: row.title,
      author: row.author,
      description: row.description,
      kind: row.kind,
      tags: row.tags,
      formats: row.formats,
      animated: row.animated,
      count: row.asset_count,
      bytes: list.reduce((sum, asset) => sum + asset.bytes, 0),
      addCount: Number(row.add_count ?? 0),
      status: row.status,
      mine: Boolean(row.mine),
      publishedAt: row.published_at,
      updatedAt: row.updated_at,
      assets: list.map((asset) => ({
        seq: asset.seq,
        name: asset.name,
        shortName: asset.short_name,
        sourceFile: asset.source_file,
        format: asset.format,
        width: asset.width,
        height: asset.height,
        bytes: asset.bytes,
        hash: asset.hash,
        frames: asset.frames,
        durationMs: asset.duration_ms,
        animated: asset.animated,
        uploaded: Boolean(asset.storage_key && asset.uploaded_at),
        url: `/api/library/packs/${row.id}/assets/${asset.seq}/raw`,
      })),
    };
  });
}

const createSchema = z.object({
  localSlug: z.string().min(1).max(120),
  title: z.string().min(1).max(60),
  description: z.string().max(2000).default(''),
  tags: z.array(z.string().min(1).max(24)).max(8).default([]),
  kind: z.enum(['emoji', 'sticker']).default('sticker'),
  formats: z.string().max(80).default(''),
  animated: z.boolean().default(false),
  assetCount: z.number().int().min(1).max(5000),
});

const statusSchema = z.object({
  status: z.enum(['published', 'unlisted']),
});

/** 公开包列表：已公开的全部包 + 当前身份已添加、即使已下线的包。 */
export async function loadPublicPacks(identity: Identity) {
  const { rows } = await pool.query<PackRow>(
    `select ${PACK_COLUMNS},
            (select count(*)::int from library_pack_adds a where a.pack_id = p.id) as add_count,
            false as mine
       from library_packs p
      where p.status = 'published'
         or ($1::uuid is not null and exists (
               select 1 from library_pack_adds a
                where a.pack_id = p.id and a.user_id = $1::uuid))
         or ($2::text is not null and exists (
               select 1 from library_pack_adds a
                where a.pack_id = p.id and a.guest_id = $2::text))
      order by coalesce(p.published_at, p.updated_at) desc, p.created_at desc`,
    [identity.userId, identity.guestId],
  );
  return packViews(rows);
}

/** 我的包：包含草稿/已下线，供「我的包」显示公开状态。 */
export async function loadMinePacks(userId: string) {
  const { rows } = await pool.query<PackRow>(
    `select ${PACK_COLUMNS},
            (select count(*)::int from library_pack_adds a where a.pack_id = p.id) as add_count,
            true as mine
       from library_packs p
      where p.owner_id = $1
      order by p.updated_at desc`,
    [userId],
  );
  return packViews(rows);
}

libraryPacksRouter.get(
  '/library/packs',
  handle(async (req, res) => {
    res.json({ packs: await loadPublicPacks(identityOf(req)) });
  }),
);

libraryPacksRouter.get(
  '/library/packs/mine',
  handle(async (req, res) => {
    const identity = requireUser(req);
    res.json({ packs: await loadMinePacks(identity.userId) });
  }),
);

/** 新建/复用公开记录；重复发布同一本地包时更新元数据并保留已上传素材。 */
libraryPacksRouter.post(
  '/library/packs',
  handle(async (req, res) => {
    const identity = requireUser(req);
    const input = createSchema.parse(req.body);
    const { rows: users } = await pool.query<{ display_name: string }>(
      'select display_name from users where id = $1',
      [identity.userId],
    );
    const author = users[0]?.display_name ?? 'Sakura 用户';

    const { rows } = await pool.query<PackRow>(
      `insert into library_packs
         (owner_id, local_slug, title, author, description, kind, tags, formats, animated, asset_count)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       on conflict (owner_id, local_slug) do update set
         title = excluded.title,
         author = excluded.author,
         description = excluded.description,
         kind = excluded.kind,
         tags = excluded.tags,
         formats = excluded.formats,
         animated = excluded.animated,
         asset_count = excluded.asset_count,
         updated_at = now()
       returning ${PACK_COLUMNS.replaceAll('p.', '')}`,
      [
        identity.userId,
        input.localSlug,
        input.title,
        author,
        input.description,
        input.kind,
        input.tags,
        input.formats,
        input.animated,
        input.assetCount,
      ],
    );
    const pack = rows[0]!;

    // 重新发布时素材数量变少：删掉多余行与对应对象
    const { rows: stale } = await pool.query<{ storage_key: string }>(
      `delete from library_pack_assets where pack_id = $1 and seq > $2 returning storage_key`,
      [pack.id, input.assetCount],
    );
    await Promise.allSettled(
      stale.map((row) => (row.storage_key ? storage.delete(row.storage_key) : Promise.resolve())),
    );

    const [view] = await packViews([{ ...pack, mine: true }]);
    res.status(201).json({ pack: view });
  }),
);

/** 上传单张原图；图片尺寸/类型以服务端魔数解析为准。 */
libraryPacksRouter.put(
  '/library/packs/:id/assets/:seq',
  rawImage,
  handle(async (req, res) => {
    if (req.get('x-wb-upload') !== '1') {
      throw new AppError(403, 'FORBIDDEN', 'missing upload intent header');
    }
    const pack = await requireOwnedPack(req, req.params.id ?? '');
    const seq = Number(req.params.seq);
    if (!Number.isInteger(seq) || seq < 1 || seq > pack.asset_count) {
      throw new AppError(400, 'INVALID_INPUT', '素材序号超出范围');
    }

    const declared = String(req.headers['content-type'] ?? '')
      .split(';')[0]!
      .trim()
      .toLowerCase();
    if (!(ASSET_MIME_TYPES as readonly string[]).includes(declared)) {
      throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', `仅支持 ${ASSET_MIME_TYPES.join(' / ')}`);
    }
    const bytes: unknown = req.body;
    if (!Buffer.isBuffer(bytes) || bytes.length === 0) {
      throw new AppError(400, 'INVALID_INPUT', '请求体必须是非空图片二进制');
    }
    if (bytes.length > LIMITS.assetMaxBytes) {
      throw new AppError(413, 'FILE_TOO_LARGE', `单张图片上限 ${LIMITS.assetMaxBytes / 1024 / 1024}MB`);
    }
    const detected = detectImage(bytes);
    if (!detected || detected.mime !== declared) {
      throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', '文件内容不是受支持的图片格式');
    }

    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const format = formatOf(detected.mime);
    const storageKey = storageKeyOf(pack.id, seq, sha256, format);
    const name = String(req.query.name ?? `素材 ${seq}`).slice(0, 120);
    const shortName = String(req.query.shortName ?? name).slice(0, 60);
    const sourceFile = String(req.query.sourceFile ?? '').slice(0, 200);
    const hash = String(req.query.hash ?? sha256).slice(0, 128);
    const frames = Math.max(1, Math.min(10000, Number(req.query.frames ?? 1) || 1));
    const durationMs = Math.max(0, Math.min(600000, Number(req.query.durationMs ?? 0) || 0));

    const { rows: previous } = await pool.query<{ storage_key: string | null }>(
      'select storage_key from library_pack_assets where pack_id = $1 and seq = $2',
      [pack.id, seq],
    );

    try {
      await storage.put(storageKey, bytes);
    } catch (err) {
      const message = err instanceof StorageError ? '图片存储服务不可用，请稍后重试' : '图片存储写入失败';
      throw new AppError(503, 'STORAGE_UNAVAILABLE', message);
    }

    await pool.query(
      `insert into library_pack_assets
         (pack_id, seq, name, short_name, source_file, format, width, height, bytes, hash,
          frames, duration_ms, animated, storage_key, uploaded_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, now())
       on conflict (pack_id, seq) do update set
         name = excluded.name,
         short_name = excluded.short_name,
         source_file = excluded.source_file,
         format = excluded.format,
         width = excluded.width,
         height = excluded.height,
         bytes = excluded.bytes,
         hash = excluded.hash,
         frames = excluded.frames,
         duration_ms = excluded.duration_ms,
         animated = excluded.animated,
         storage_key = excluded.storage_key,
         uploaded_at = now()`,
      [
        pack.id,
        seq,
        name,
        shortName,
        sourceFile,
        format,
        detected.width,
        detected.height,
        bytes.length,
        hash,
        frames,
        durationMs,
        detected.mime === 'image/gif',
        storageKey,
      ],
    );

    const oldKey = previous[0]?.storage_key;
    if (oldKey && oldKey !== storageKey) {
      await storage.delete(oldKey).catch(() => undefined);
    }

    res.json({ packId: pack.id, seq, uploaded: true });
  }),
);

/** 上/下架。公开前要求所有声明的素材都已上传。 */
libraryPacksRouter.patch(
  '/library/packs/:id',
  handle(async (req, res) => {
    const pack = await requireOwnedPack(req, req.params.id ?? '');
    const { status } = statusSchema.parse(req.body);

    if (status === 'published') {
      const { rows } = await pool.query<{ total: number; uploaded: number }>(
        `select count(*)::int as total,
                count(*) filter (where uploaded_at is not null)::int as uploaded
           from library_pack_assets
          where pack_id = $1`,
        [pack.id],
      );
      const total = Number(rows[0]?.total ?? 0);
      const uploaded = Number(rows[0]?.uploaded ?? 0);
      if (total < pack.asset_count || uploaded < pack.asset_count) {
        throw new AppError(400, 'PACK_INCOMPLETE', '素材还没有全部上传完成');
      }
    }

    const { rows } = await pool.query<PackRow>(
      `update library_packs
          set status = $2,
              published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end,
              updated_at = now()
        where id = $1
        returning ${PACK_COLUMNS.replaceAll('p.', '')}`,
      [pack.id, status],
    );
    const [view] = await packViews([{ ...rows[0]!, mine: true }]);
    res.json({ pack: view });
  }),
);

/** 删除公开记录（主要用于发布失败后的草稿清理）。 */
libraryPacksRouter.delete(
  '/library/packs/:id',
  handle(async (req, res) => {
    const pack = await requireOwnedPack(req, req.params.id ?? '');
    const { rows: assets } = await pool.query<{ storage_key: string | null }>(
      'select storage_key from library_pack_assets where pack_id = $1',
      [pack.id],
    );
    const slug = publishedLibrarySlugOf(pack.id);
    await pool.query('delete from library_packs where id = $1', [pack.id]);
    await pool.query('delete from user_library_themes where theme_slug = $1', [slug]);
    await pool.query('delete from guest_library_themes where theme_slug = $1', [slug]);
    await Promise.allSettled(
      assets.map((row) => (row.storage_key ? storage.delete(row.storage_key) : Promise.resolve())),
    );
    res.json({ deleted: true });
  }),
);

/** 公开图片读取：公开包任何人可读；下线后仅包主与添加过的人可读。 */
libraryPacksRouter.get(
  '/library/packs/:id/assets/:seq/raw',
  handle(async (req, res) => {
    const packId = String(req.params.id ?? '');
    const seq = Number(req.params.seq);
    if (!Number.isInteger(seq) || seq < 1) throw new AppError(404, 'NOT_FOUND', 'asset not found');

    const { rows } = await pool.query<
      PackRow & { storage_key: string | null; mime: string }
    >(
      `select ${PACK_COLUMNS}, a.storage_key, a.format as mime
         from library_packs p
         join library_pack_assets a on a.pack_id = p.id and a.seq = $2
        where p.id = $1`,
      [packId, seq],
    );
    const pack = rows[0];
    if (!pack || !pack.storage_key) throw new AppError(404, 'NOT_FOUND', 'asset not found');

    const identity = identityOf(req);
    if (pack.status !== 'published') {
      const installed = await pool.query(
        `select 1 from library_pack_adds
          where pack_id = $1
            and (($2::uuid is not null and user_id = $2::uuid)
              or ($3::text is not null and guest_id = $3::text))
          limit 1`,
        [pack.id, identity.userId, identity.guestId],
      );
      if (pack.owner_id !== identity.userId && !installed.rowCount) {
        throw new AppError(404, 'NOT_FOUND', 'asset not found');
      }
    }

    let bytes: Buffer | null;
    try {
      bytes = await storage.read(pack.storage_key);
    } catch {
      throw new AppError(503, 'STORAGE_UNAVAILABLE', '图片存储服务不可用，请稍后重试');
    }
    if (!bytes) throw new AppError(404, 'NOT_FOUND', 'asset bytes missing');

    const mime = pack.mime === 'jpg' ? 'image/jpeg' : `image/${pack.mime}`;
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Length', String(bytes.length));
    res.setHeader('Cache-Control', pack.status === 'published' ? 'public, max-age=300' : 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.send(bytes);
  }),
);
