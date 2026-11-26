import crypto from 'node:crypto';
import { DEFAULT_EDIT_CAPABILITIES, DEFAULT_READ_CAPABILITIES, SHARE_CAPABILITIES, type ShareCapability } from '@whiteboard/shared';
import { pool } from '../infra/db.js';
import { ensureRedisConnected, redis } from '../infra/redis.js';

/**
 * 分享链接（M5-2 创建/吊销，M5-3 能力位 + 授权会话）。
 *
 * - 明文 token 只在创建时返回一次；库里存 `sha256(token)`。
 * - 校验顺序：`share:v2:{tokenHash}` 缓存命中 → 直接判定；未命中 → 查 `share_links` 并回填。
 * - 吊销/改权限时同步删除缓存，下一次请求必然回落数据库，因此立即失效。
 * - `permission` 列保留为历史口径；真正的授权看 `capabilities`。
 * - 密码哈希**不进缓存**，只在换取分享会话时直接读库并做 argon2 校验。
 */

export type SharePermission = 'read' | 'edit';

export type ShareRecord = {
  linkId: string;
  boardId: string;
  permission: SharePermission;
  capabilities: ShareCapability[];
  /** epoch ms；null = 永久 */
  expiresAt: number | null;
  /** epoch ms；null = 未吊销 */
  revokedAt: number | null;
};

/** 换取会话时需要密码哈希，因此单独走 DB（不读缓存）。 */
export type ShareLinkWithSecret = ShareRecord & {
  passwordHash: string | null;
};

const SHARE_CACHE_TTL = 60; // 文档 §4.3：60s，吊销时主动删

const cacheKey = (tokenHash: string) => `share:v2:${tokenHash}`;

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function randomBase62(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) out += BASE62[crypto.randomInt(0, BASE62.length)];
  return out;
}

/** 32 字节随机 → `s_` + 43 位 base62（约 256 bit，足够抵抗枚举）。 */
export function generateShareToken(): string {
  return `s_${randomBase62(43)}`;
}

export function hashShareToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function capabilitiesForPermission(permission: SharePermission): ShareCapability[] {
  return permission === 'edit' ? [...DEFAULT_EDIT_CAPABILITIES] : [...DEFAULT_READ_CAPABILITIES];
}

/**
 * 归一化能力位：必须含 `view`，去重并按固定顺序输出。
 * 非法输入（未知值、缺少 view）返回 null，由调用方转 400。
 */
export function normalizeCapabilities(input: readonly string[]): ShareCapability[] | null {
  const unique = new Set<ShareCapability>();
  for (const item of input) {
    if (!(SHARE_CAPABILITIES as readonly string[]).includes(item)) return null;
    unique.add(item as ShareCapability);
  }
  if (!unique.has('view')) return null;
  return SHARE_CAPABILITIES.filter((capability) => unique.has(capability));
}

/** `permission` 只是展示口径：含 edit 能力即为 edit 链接。 */
export function permissionOfCapabilities(capabilities: readonly ShareCapability[]): SharePermission {
  return capabilities.includes('edit') ? 'edit' : 'read';
}

export async function writeShareCache(tokenHash: string, record: ShareRecord): Promise<void> {
  try {
    await ensureRedisConnected();
    await redis.set(cacheKey(tokenHash), JSON.stringify(record), 'EX', SHARE_CACHE_TTL);
  } catch {
    // 缓存不是权威来源；Redis 不可用时直接走数据库
  }
}

export async function invalidateShareCache(tokenHash: string): Promise<void> {
  try {
    await ensureRedisConnected();
    await redis.del(cacheKey(tokenHash));
  } catch (err) {
    console.warn('[share] 删除 share 缓存失败，将由 TTL 兜底', {
      err: err instanceof Error ? err.message : String(err),
    });
  }
}

export const isShareRecordUsable = (record: ShareRecord, boardId: string, nowMs: number): boolean =>
  record.boardId === boardId &&
  record.revokedAt === null &&
  (record.expiresAt === null || record.expiresAt > nowMs);

type ShareRow = {
  id: string;
  board_id: string;
  permission: SharePermission;
  capabilities: string[] | null;
  expires_at: Date | null;
  revoked_at: Date | null;
  password_hash?: string | null;
};

function rowToRecord(row: ShareRow): ShareRecord {
  return {
    linkId: row.id,
    boardId: row.board_id,
    permission: row.permission,
    // 历史行可能没有 capabilities（迁移前的缓存写入），按 permission 回退。
    capabilities: normalizeCapabilities(row.capabilities ?? []) ?? capabilitiesForPermission(row.permission),
    expiresAt: row.expires_at ? row.expires_at.getTime() : null,
    revokedAt: row.revoked_at ? row.revoked_at.getTime() : null,
  };
}

/** 按 token 哈希取记录（先缓存后 DB）。找不到返回 null。 */
export async function getShareRecordByHash(tokenHash: string): Promise<ShareRecord | null> {
  try {
    await ensureRedisConnected();
    const cached = await redis.get(cacheKey(tokenHash));
    if (cached) {
      const record = JSON.parse(cached) as ShareRecord;
      if (record.revokedAt !== null) return record;
      return record;
    }
  } catch {
    // 忽略缓存故障，继续查库
  }

  const { rows } = await pool.query<ShareRow>(
    'select id, board_id, permission, capabilities, expires_at, revoked_at from share_links where token_hash = $1',
    [tokenHash],
  );
  const row = rows[0];
  if (!row) return null;
  const record = rowToRecord(row);
  await writeShareCache(tokenHash, record);
  return record;
}

/**
 * 换取分享会话：需要密码哈希，直接查库。
 * 板不匹配也返回记录，由调用方统一按 404 处理（不暴露存在性）。
 */
export async function loadShareLinkByToken(token: string): Promise<ShareLinkWithSecret | null> {
  const tokenHash = hashShareToken(token);
  const { rows } = await pool.query<ShareRow>(
    `select id, board_id, permission, capabilities, expires_at, revoked_at, password_hash
       from share_links
      where token_hash = $1`,
    [tokenHash],
  );
  const row = rows[0];
  if (!row) return null;
  return { ...rowToRecord(row), passwordHash: row.password_hash ?? null };
}

/** 成功换取会话后更新“最近使用”与次数（fire-and-forget 由调用方决定）。 */
export async function touchShareLinkUse(linkId: string, ip: string | null, userAgent: string | null): Promise<void> {
  await pool.query(
    `update share_links
        set use_count = use_count + 1,
            last_used_at = now(),
            last_used_ip = $2,
            last_used_ua = $3
      where id = $1`,
    [linkId, ip, userAgent?.slice(0, 300) ?? null],
  );
}
