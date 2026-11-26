import { ALL_CAPABILITIES, type ShareCapability } from '@whiteboard/shared';
import type { Identity } from '../auth/identity.js';
import type { ShareSessionData } from '../auth/shareSession.js';
import { pool } from '../infra/db.js';
import { getBoardForJoin, type BoardRow } from '../realtime/opStore.js';
import { resolveSpaceRole } from './spaceAccess.js';

/**
 * 统一的服务端授权（开发文档 §4.5.2 / §7.1.6，M5-3 起增加能力位）。
 *
 * **身份来源只有 `Identity` + 分享会话**；调用方不得再传客户端自报的
 * `guestId` / `role` / `permission`。规则：
 *
 * 1. 板不存在 / 已在回收站 → `not_found`（软删除后分享链接与协作者一律失效）；
 * 1.5. **公共临时板**（`is_public=true`）→ 任何人都是 `editor`，拥有全部能力位；
 * 2. **归入空间的板**：角色取 `space_members`；
 * 3. 无空间的旧板：会话用户是 `owner_id` → `owner`；
 * 4. **无会话**且签名游客是 `owner_guest_id` → `owner`；
 * 5. 会话用户是 `board_members` 成员 → `editor` / `viewer`；
 * 6. 其余**必须持有效分享会话**（cookie）：能力位来自链接记录，
 *    `edit` → editor，否则 viewer；能力位不具备时由各路由单独拒绝；
 * 7. 其它 → `forbidden`（REST 侧统一映射成 404，不暴露存在性）。
 *
 * 登录成员 / 所有者不受分享能力位约束（`ALL_CAPABILITIES`）；
 * `viewer` 成员只是不能写，仍可复制 / 导出 / 下载原图，保持既有行为。
 */

export type AccessRole = 'owner' | 'editor' | 'viewer';
export type AccessResult =
  | {
      ok: true;
      board: BoardRow;
      role: AccessRole;
      capabilities: ShareCapability[];
      /** 仅当授权来自分享会话时非空，供审计记录 */
      shareLinkId: string | null;
    }
  | { ok: false; reason: 'not_found' | 'forbidden' };

const ALL = [...ALL_CAPABILITIES];

export async function resolveBoardAccess(
  boardId: string,
  identity: Identity,
  shareSession?: ShareSessionData | null,
): Promise<AccessResult> {
  const board = await getBoardForJoin(boardId);
  if (!board || board.deleted_at) return { ok: false, reason: 'not_found' };

  // 公共临时板不归属任何账号/浏览器：所有身份一视同仁，直接可编辑
  if (board.is_public) return { ok: true, board, role: 'editor', capabilities: ALL, shareLinkId: null };

  // 空间成员优先：这是团队白板的唯一权限来源
  if (board.space_id && identity.userId) {
    const role = await resolveSpaceRole(board.space_id, identity.userId);
    if (role) return { ok: true, board, role, capabilities: ALL, shareLinkId: null };
  }

  if (!board.space_id && identity.userId && board.owner_id === identity.userId) {
    return { ok: true, board, role: 'owner', capabilities: ALL, shareLinkId: null };
  }
  if (!identity.userId && identity.guestId && board.owner_guest_id === identity.guestId) {
    return { ok: true, board, role: 'owner', capabilities: ALL, shareLinkId: null };
  }

  if (identity.userId) {
    const { rows } = await pool.query<{ role: 'editor' | 'viewer' }>(
      'select role from board_members where board_id = $1 and user_id = $2',
      [boardId, identity.userId],
    );
    const member = rows[0];
    if (member) return { ok: true, board, role: member.role, capabilities: ALL, shareLinkId: null };
  }

  // 分享会话必须与请求目标板一致；token 本身不再参与授权。
  if (shareSession && shareSession.boardId === boardId) {
    const role: AccessRole = shareSession.capabilities.includes('edit') ? 'editor' : 'viewer';
    return {
      ok: true,
      board,
      role,
      capabilities: [...shareSession.capabilities],
      shareLinkId: shareSession.linkId,
    };
  }

  return { ok: false, reason: 'forbidden' };
}
