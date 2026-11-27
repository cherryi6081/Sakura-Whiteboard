import express, { Router } from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { SHARE_CAPABILITIES } from '@whiteboard/shared';
import { pool } from '../../infra/db.js';
import { AppError } from '../middlewares/error.js';
import { boardIdSchema } from '../../domain/opPage.js';
import { identityOf } from '../../auth/identity.js';
import { resolveBoardAccess } from '../../domain/access.js';
import { buildPdfFromPng, clampPdfScale, isPngSignature, readPngPixelSizeOf, PDF_EXPORT_MAX_PIXELS } from '../../domain/pdfExport.js';
import {
  clientIp,
  pdfExportIdentityRule,
  pdfExportIpRule,
  rateLimitConsumeAll,
} from '../middlewares/rateLimit.js';
import {
  capabilitiesForPermission,
  generateShareToken,
  hashShareToken,
  invalidateShareCache,
  normalizeCapabilities,
  permissionOfCapabilities,
  writeShareCache,
  type SharePermission,
} from '../../domain/shareLinks.js';
import { hashPassword } from '../../auth/password.js';
import { shareSessionOf } from '../../auth/shareSession.js';
import { revokeShareSessionsForLink } from '../../auth/shareSession.js';
import { isAnomalous, logShareAccess, summarizeShareAccess } from '../../domain/shareAudit.js';
import { kickShareLinkSockets } from '../../realtime/boardBroadcast.js';

/**
 * 分享链接 REST（M5-2 创建/吊销，M5-3 能力位 + 密码 + 审计）。
 *
 * - 创建/列出/改/吊销都要求 **owner**（登录用户或游客本人）；token 不给管理权。
 * - 创建只在响应里返回一次明文 token，库里存 `sha256`；密码只存 argon2 哈希。
 * - 吊销置 `revoked_at`、删缓存、并**立刻清掉该链接的全部分享会话 + 踢掉在线连接**。
 * - 数据面（REST / WS）已改为只认 `wb_share` 会话 cookie；本文件只在创建时返回 token。
 */

export const sharesRouter = Router();

const handle =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

const DEFAULT_EXPIRES_DAYS = 7;
const MAX_EXPIRES_DAYS = 365;
/** 分享密码只做“转发门槛”，不承担账号密码强度要求；4 位起步、64 位封顶。 */
const SHARE_PASSWORD_MIN = 4;
const SHARE_PASSWORD_MAX = 64;

const capabilitiesSchema = z.array(z.enum(SHARE_CAPABILITIES)).min(1).max(SHARE_CAPABILITIES.length);

const createShareSchema = z.object({
  permission: z.enum(['read', 'edit']),
  /** 缺省 7 天；显式 `null` = 永久（owner 主动选择） */
  expiresInDays: z.number().int().min(1).max(MAX_EXPIRES_DAYS).nullable().optional(),
  /** 缺省按 permission 推导；显式传入时以能力位为准 */
  capabilities: capabilitiesSchema.optional(),
  /** 可选访问密码；`null` / 缺省表示不需要 */
  password: z.string().min(SHARE_PASSWORD_MIN).max(SHARE_PASSWORD_MAX).nullable().optional(),
  /** 备注名：便于在列表与撤销确认里识别（M5-3.1）；留空为 null */
  label: z.string().trim().max(60).nullable().optional(),
});

/** 短码指纹：取 token 哈希前 4 位十六进制，仅用于人工核对，不回推 token。 */
const shortCodeOf = (tokenHash: string): string => tokenHash.slice(0, 4).toLowerCase();

type AccessibleBoard = { id: string };

/** 解析 owner 权限；不存在/无权一律按 404 处理（不暴露存在性）。 */
export async function requireOwner(
  req: Request,
  boardId: string,
  action = '管理分享链接',
): Promise<AccessibleBoard> {
  const identity = identityOf(req);
  const access = await resolveBoardAccess(boardId, identity);
  if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');
  if (access.role !== 'owner') {
    throw new AppError(403, 'FORBIDDEN', `只有白板所有者可以${action}`);
  }
  return { id: boardId };
}

sharesRouter.post(
  '/boards/:id/share-links',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const { permission, expiresInDays, capabilities: requestedCaps, password, label: rawLabel } =
      createShareSchema.parse(req.body ?? {});
    await requireOwner(req, boardId);

    const capabilities = normalizeCapabilities(requestedCaps ?? capabilitiesForPermission(permission));
    if (!capabilities) throw new AppError(400, 'INVALID_INPUT', '能力位必须包含 view，且只能使用已定义的取值');

    const identity = identityOf(req);
    const token = generateShareToken();
    const tokenHash = hashShareToken(token);
    const days = expiresInDays === undefined ? DEFAULT_EXPIRES_DAYS : expiresInDays;
    const expiresAt = days === null ? null : new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const passwordHash = password ? await hashPassword(password) : null;
    const label = rawLabel?.trim() ? rawLabel.trim() : null;
    const storedPermission = permissionOfCapabilities(capabilities);

    const { rows } = await pool.query<{ id: string; created_at: Date }>(
      `insert into share_links
         (board_id, token_hash, permission, capabilities, password_hash, label, created_by, created_by_guest_id, expires_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       returning id, created_at`,
      [
        boardId,
        tokenHash,
        storedPermission,
        capabilities,
        passwordHash,
        label,
        identity.userId,
        identity.userId ? null : identity.guestId,
        expiresAt,
      ],
    );
    const row = rows[0];
    if (!row) throw new AppError(500, 'INTERNAL', 'share link insert returned no row');

    await writeShareCache(tokenHash, {
      linkId: row.id,
      boardId,
      permission: storedPermission,
      capabilities,
      expiresAt: expiresAt ? expiresAt.getTime() : null,
      revokedAt: null,
    });

    res.status(201).json({
      id: row.id,
      boardId,
      permission: storedPermission,
      capabilities,
      hasPassword: Boolean(passwordHash),
      label,
      shortCode: shortCodeOf(tokenHash),
      /** 唯一一次返回明文 token；之后所有接口只给 id */
      token,
      /**
       * 用 fragment 承载 token：fragment 不会随请求发给服务端（不进 access log / Referer），
       * 前端读取后立刻换取 `wb_share` 会话并清掉 hash。
       */
      url: `/board/${boardId}#share=${token}`,
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      createdAt: row.created_at.toISOString(),
    });
  }),
);

type ShareRow = {
  id: string;
  token_hash: string;
  permission: SharePermission;
  capabilities: string[] | null;
  has_password: boolean;
  label: string | null;
  expires_at: Date | null;
  revoked_at: Date | null;
  use_count: number;
  last_used_at: Date | null;
  last_used_ip: string | null;
  last_used_ua: string | null;
  created_at: Date;
  created_by: string | null;
  created_by_guest_id: string | null;
};

sharesRouter.get(
  '/boards/:id/share-links',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    await requireOwner(req, boardId);

    const { rows } = await pool.query<ShareRow>(
      `select id, token_hash, permission, capabilities, (password_hash is not null) as has_password, label,
              expires_at, revoked_at, use_count, last_used_at, last_used_ip, last_used_ua,
              created_at, created_by, created_by_guest_id
         from share_links
        where board_id = $1
        order by created_at desc
        limit 50`,
      [boardId],
    );

    const audit = await summarizeShareAccess(rows.map((row) => row.id));

    res.json({
      boardId,
      links: rows.map((row) => {
        const summary = audit.get(row.id);
        return {
          id: row.id,
          permission: row.permission,
          capabilities:
            normalizeCapabilities(row.capabilities ?? []) ?? capabilitiesForPermission(row.permission),
          hasPassword: row.has_password,
          /** 备注名；旧链接可能为 null，前端用 shortCode 兜底 */
          label: row.label,
          /** 短码指纹：口头/截图核对用，4 位十六进制，不泄露 token */
          shortCode: shortCodeOf(row.token_hash),
          expiresAt: row.expires_at ? row.expires_at.toISOString() : null,
          revokedAt: row.revoked_at ? row.revoked_at.toISOString() : null,
          useCount: row.use_count,
          createdAt: row.created_at.toISOString(),
          createdByType: row.created_by ? 'user' : 'guest',
          active:
            row.revoked_at === null &&
            (row.expires_at === null || row.expires_at.getTime() > Date.now()),
          lastUsedAt: row.last_used_at ? row.last_used_at.toISOString() : null,
          lastUsedIp: row.last_used_ip,
          lastUsedUserAgent: row.last_used_ua,
          audit: summary ?? null,
          anomaly: summary ? isAnomalous(summary) : false,
        };
      }),
    });
  }),
);

const patchShareSchema = z
  .object({
    permission: z.enum(['read', 'edit']).optional(),
    capabilities: capabilitiesSchema.optional(),
    /** undefined = 不改；null = 清除密码；字符串 = 设置新密码 */
    password: z.string().min(SHARE_PASSWORD_MIN).max(SHARE_PASSWORD_MAX).nullable().optional(),
    /** 备注名：undefined = 不改；null / 空串 = 清除 */
    label: z.string().trim().max(60).nullable().optional(),
  })
  .refine(
    (value) =>
      value.permission !== undefined ||
      value.capabilities !== undefined ||
      value.password !== undefined ||
      value.label !== undefined,
    { message: '至少修改一项：permission / capabilities / password / label' },
  );

/**
 * 改权限 / 密码：复用 owner 校验。
 *
 * - 能力位或密码变更后清 `share:` 缓存，并踢掉该链接的在线连接；
 * - 密码变更额外吊销该链接的所有分享会话（旧会话不能绕过新密码）。
 */
sharesRouter.patch(
  '/boards/:id/share-links/:linkId',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const linkId = z.string().uuid().parse(req.params.linkId);
    const body = patchShareSchema.parse(req.body ?? {});
    await requireOwner(req, boardId);

    const { rows } = await pool.query<{
      token_hash: string;
      permission: SharePermission;
      capabilities: string[] | null;
      password_hash: string | null;
      label: string | null;
    }>(
      `select token_hash, permission, capabilities, password_hash, label
         from share_links
        where id = $1 and board_id = $2 and revoked_at is null`,
      [linkId, boardId],
    );
    const current = rows[0];
    if (!current) throw new AppError(404, 'NOT_FOUND', 'share link not found');

    let capabilities = normalizeCapabilities(current.capabilities ?? []) ?? capabilitiesForPermission(current.permission);
    if (body.capabilities) {
      const normalized = normalizeCapabilities(body.capabilities);
      if (!normalized) throw new AppError(400, 'INVALID_INPUT', '能力位必须包含 view，且只能使用已定义的取值');
      capabilities = normalized;
    } else if (body.permission) {
      capabilities = capabilitiesForPermission(body.permission);
    }
    const permission = permissionOfCapabilities(capabilities);

    const passwordHash =
      body.password === undefined
        ? current.password_hash
        : body.password === null
          ? null
          : await hashPassword(body.password);
    const passwordChanged = body.password !== undefined;
    const label =
      body.label === undefined ? current.label : body.label?.trim() ? body.label.trim() : null;

    await pool.query(
      `update share_links
          set permission = $3, capabilities = $4, password_hash = $5, label = $6
        where id = $1 and board_id = $2`,
      [linkId, boardId, permission, capabilities, passwordHash, label],
    );

    // 只改备注名不应影响在线会话；只有权限位 / 密码变化才需要清缓存并踢线。
    const authChanged =
      body.permission !== undefined || body.capabilities !== undefined || body.password !== undefined;
    if (authChanged) {
      await invalidateShareCache(current.token_hash);
      if (passwordChanged) await revokeShareSessionsForLink(linkId);
      kickShareLinkSockets(boardId, linkId, 'changed');
    }

    res.json({
      id: linkId,
      boardId,
      permission,
      capabilities,
      hasPassword: Boolean(passwordHash),
      label,
      shortCode: shortCodeOf(current.token_hash),
    });
  }),
);

sharesRouter.delete(
  '/boards/:id/share-links/:linkId',
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const linkId = z.string().uuid().parse(req.params.linkId);
    await requireOwner(req, boardId);

    const { rows } = await pool.query<{ token_hash: string }>(
      `update share_links
          set revoked_at = coalesce(revoked_at, now())
        where id = $1 and board_id = $2
        returning token_hash`,
      [linkId, boardId],
    );
    const row = rows[0];
    if (!row) throw new AppError(404, 'NOT_FOUND', 'share link not found');

    // 顺序：删缓存 → 删会话 → 踢在线连接。下一次请求必然回落数据库看到 revoked_at。
    await invalidateShareCache(row.token_hash);
    await revokeShareSessionsForLink(linkId);
    kickShareLinkSockets(boardId, linkId, 'revoked');
    res.status(204).end();
  }),
);

/* ------------------------------------------------------------------------------------
 * PDF 导出（服务端）
 *
 * 客户端已经产出整张画布 + 16px 留白的 PNG（描边/字体/图片都按浏览器渲染结果），
 * 这里只做 PNG → 单页 PDF 的封装，因此不需要 Chromium 之类的浏览器二进制。
 *
 * 权限：能读这块板 **且具备 export 能力位**（登录成员默认具备；read 分享链接默认没有）。
 *
 * 防滥用：按「用户（游客按浏览器身份）+ IP」双闸门限流，阈值对齐实时通道 join。
 * 体积：仅本路由放宽到 32MB。
 * ------------------------------------------------------------------------------------ */

const PDF_EXPORT_MAX_BYTES = 32 * 1024 * 1024;
const PDF_EXPORT_MAX_MB = PDF_EXPORT_MAX_BYTES / (1024 * 1024);

/**
 * `express.raw` 的超限错误发生在进入业务 handler 之前，会绕过 handle()，
 * 这里包一层把它翻译成本路由专属的 413 文案。
 */
const rawPdfPng: RequestHandler = (req, res, next) => {
  express.raw({ type: () => true, limit: PDF_EXPORT_MAX_BYTES, inflate: false })(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if ((err as { type?: string }).type === 'entity.too.large') {
      next(
        new AppError(
          413,
          'FILE_TOO_LARGE',
          `导出文件过大（上限 ${PDF_EXPORT_MAX_MB}MB），请降低导出倍率后重试`,
        ),
      );
      return;
    }
    next(err);
  });
};

const pdfExportQuerySchema = z.object({
  scale: z.coerce.number().min(1).max(4).default(2),
});

sharesRouter.post(
  '/boards/:id/export/pdf',
  rawPdfPng,
  handle(async (req, res) => {
    const boardId = boardIdSchema.parse(req.params.id);
    const { scale } = pdfExportQuerySchema.parse(req.query);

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
    const wait = await rateLimitConsumeAll([pdfExportIdentityRule(identityKey), pdfExportIpRule(ip)]);
    if (wait !== null) {
      res.setHeader('Retry-After', String(wait));
      throw new AppError(429, 'TOO_MANY_ATTEMPTS', `导出太频繁，请 ${wait} 秒后再试`);
    }

    const access = await resolveBoardAccess(boardId, identity, await shareSessionOf(req));
    if (!access.ok) throw new AppError(404, 'NOT_FOUND', 'board not found');

    if (!access.capabilities.includes('export')) {
      if (access.shareLinkId) {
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
    if (access.shareLinkId) {
      logShareAccess({
        linkId: access.shareLinkId,
        boardId,
        action: 'export',
        outcome: 'granted',
        ip,
        userAgent: req.get('user-agent') ?? null,
      });
    }

    const bytes: unknown = req.body;
    if (!Buffer.isBuffer(bytes) || bytes.length === 0) {
      throw new AppError(400, 'INVALID_INPUT', '请求体必须是非空 PNG 二进制');
    }
    if (!isPngSignature(bytes)) {
      throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'PDF 导出只接受 PNG');
    }

    const pixels = readPngPixelSizeOf(bytes);
    if (!pixels) {
      throw new AppError(400, 'INVALID_INPUT', 'PNG 头非法或已截断，无法读取画布尺寸');
    }
    const totalPixels = pixels.width * pixels.height;
    if (totalPixels > PDF_EXPORT_MAX_PIXELS) {
      const actualMp = (totalPixels / 1_000_000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
      throw new AppError(
        413,
        'PIXEL_LIMIT_EXCEEDED',
        `导出画布像素超限：当前 ${actualMp}MP，上限 ${PDF_EXPORT_MAX_PIXELS / 1_000_000}MP；请降低导出倍率（建议改用 1 倍导出）`,
      );
    }

    let pdf: Uint8Array;
    try {
      pdf = await buildPdfFromPng(bytes, clampPdfScale(scale));
    } catch {
      throw new AppError(400, 'INVALID_INPUT', 'PNG 解析失败，无法生成 PDF');
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(pdf.byteLength));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).send(Buffer.from(pdf.buffer, pdf.byteOffset, pdf.byteLength));
  }),
);
