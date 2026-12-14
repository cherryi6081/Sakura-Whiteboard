import { z } from 'zod';

export * from './password.js';
export * from './spaces.js';
export * from './capacity.js';
export * from './libraryCatalog.js';
export * from './libraryFontMeta.js';
export * from './libraryFonts.js';
export * from './aiDiagram.js';
export * from './lww.js';
export * from './sceneReplay.js';

export const BOARD_ROLES = ['owner', 'editor', 'viewer'] as const;
export type BoardRole = (typeof BOARD_ROLES)[number];

export const SHARE_PERMISSIONS = ['read', 'edit'] as const;
export type SharePermission = (typeof SHARE_PERMISSIONS)[number];

/**
 * 分享链接能力位（M5-3）。`permission` 只保留为历史列与展示口径，
 * 真正的授权判定一律看能力位：
 * - `view`：读画布（快照 / op 补拉 / 缩略图 / 图片预览）
 * - `edit`：写 op
 * - `copy`：把整板复制到自己的空间
 * - `export`：服务端 PDF 导出
 * - `download`：取图片原图（无此位时只能拿预览态签名）
 * - `comment`：查看 / 发表评论与回复（只读链接默认具备，不再只能「只看」）
 */
export const SHARE_CAPABILITIES = ['view', 'edit', 'copy', 'export', 'download', 'comment'] as const;
export type ShareCapability = (typeof SHARE_CAPABILITIES)[number];

export const DEFAULT_READ_CAPABILITIES: readonly ShareCapability[] = ['view', 'comment'];
export const DEFAULT_EDIT_CAPABILITIES: readonly ShareCapability[] = [
  'view',
  'edit',
  'copy',
  'export',
  'download',
  'comment',
];
/** 登录成员 / 所有者：不受分享能力位约束。 */
export const ALL_CAPABILITIES: readonly ShareCapability[] = DEFAULT_EDIT_CAPABILITIES;

export const OP_KINDS = ['upsert', 'delete', 'zindex'] as const;
export type OpKind = (typeof OP_KINDS)[number];

/* ------------------------------------------------------------------------------------
 * 评论 / 批注 + 通知中心
 * ------------------------------------------------------------------------------------ */

export const COMMENT_ANCHOR_TYPES = ['element', 'point'] as const;
export type CommentAnchorType = (typeof COMMENT_ANCHOR_TYPES)[number];

export const COMMENT_BODY_MAX = 2000;

export const NOTIFICATION_KINDS = [
  'comment',
  'reply',
  'mention',
  'board_invite',
  'space_invite',
  'edit_request',
  'permission_change',
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const NOTIFICATION_KIND_LABEL: Record<NotificationKind, string> = {
  comment: '新评论',
  reply: '新回复',
  mention: '有人 @ 我',
  board_invite: '白板邀请',
  space_invite: '空间邀请',
  edit_request: '编辑申请',
  permission_change: '权限变更',
};

/**
 * 与 `0026_presentation_frames.sql` 中 `elements.type` 的 check 约束保持一致。
 * `image` 是 v1.1 图片元素，元素本身只存 `fileId`（= assets.id），不存 base64；
 * `frame` 是演示模式的画框元素（0026 起落库），子元素仍使用各自类型 + `frameId`。
 */
export const ELEMENT_TYPES = [
  'rectangle',
  'ellipse',
  'diamond',
  'arrow',
  'text',
  'freedraw',
  'note',
  'image',
  'frame',
] as const;

export const LIMITS = {
  /** 单条 op 载荷上限（字节） */
  opPayloadBytes: 64 * 1024,
  /** 单次批量补发上限 */
  opBatchMax: 100,
  /** 补拉分页上限 */
  opsPageMax: 500,
  /** 超过该 gap 直接整板重载 */
  resyncThreshold: 500,
  /** 白板 ID 长度与字符集 */
  boardIdPattern: /^[A-Za-z0-9_-]{12}$/,
  /** 白板标题上限（建板与改名共用，前后端同源） */
  boardTitleMax: 80,
  /** 单张图片上限 5MB（与 `0004_assets.sql` 的 check 一致） */
  assetMaxBytes: 5 * 1024 * 1024,
  /** 头像上限 2MB：只用于 48px 展示，没必要放开到白板图片那么大 */
  avatarMaxBytes: 2 * 1024 * 1024,
  /** 单板图片总量上限 50MB */
  assetBoardQuotaBytes: 50 * 1024 * 1024,
} as const;

/** 图片白名单：不收 SVG（避免内嵌脚本造成存储型 XSS）。顺序即错误提示里的可用类型。 */
export const ASSET_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;
export type AssetMime = (typeof ASSET_MIME_TYPES)[number];

export const ERROR_CODES = {
  NOT_FOUND: 'NOT_FOUND',
  INVALID_INPUT: 'INVALID_INPUT',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  LINK_EXPIRED: 'LINK_EXPIRED',
  ROLE_CHANGED: 'ROLE_CHANGED',
  RATE_LIMITED: 'RATE_LIMITED',
  NO_PERMISSION: 'NO_PERMISSION',
  KICKED: 'KICKED',
  INTERNAL: 'INTERNAL',
  /* 图片资产（v1.1）：语义化的上传失败口径，前端据此给可重试/不可重试的提示 */
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  UNSUPPORTED_MEDIA_TYPE: 'UNSUPPORTED_MEDIA_TYPE',
  BOARD_QUOTA_EXCEEDED: 'BOARD_QUOTA_EXCEEDED',
  STORAGE_UNAVAILABLE: 'STORAGE_UNAVAILABLE',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/* ------------------------------------------------------------------------------------
 * 元素级 op 协议：zod schema 为唯一来源，类型一律 `z.infer` 派生。
 *
 * 约定：
 * - `upsert`：整块元素覆盖写；`baseVersion` 为客户端上次看到的版本，新建时为 null。
 * - `delete`：墓碑语义（`is_deleted=true` + 新版本），不物理删除，删除也参与 LWW。
 * - `versionNonce`：同版本时的决胜位（**小者胜**，见文档 §2.4）。
 * - `opId`：客户端生成（UUID），服务端以它做 Redis 幂等键。
 * ------------------------------------------------------------------------------------ */

export const elementTypeSchema = z.enum(ELEMENT_TYPES);
export type ElementType = z.infer<typeof elementTypeSchema>;

/** 派生 op 时的"上一帧"快照，不含渲染数据。 */
export const elementSnapshotSchema = z.object({
  id: z.string().min(1).max(128),
  type: elementTypeSchema.optional(),
  version: z.number().int().positive(),
  versionNonce: z.number().int().nonnegative(),
  isDeleted: z.boolean(),
});
export type ElementSnapshot = z.infer<typeof elementSnapshotSchema>;

const opBaseShape = {
  opId: z.string().min(1).max(64),
  id: z.string().min(1).max(128),
  type: elementTypeSchema,
  baseVersion: z.number().int().nonnegative().nullable(),
  version: z.number().int().positive(),
  versionNonce: z.number().int().nonnegative(),
};

export const elementUpsertOpSchema = z.object({
  ...opBaseShape,
  kind: z.literal('upsert'),
  /** 整块元素（Excalidraw 元素对象），落库到 `elements.data`。 */
  data: z.record(z.unknown()),
  /** 分数索引字符串，落库到 `elements.zindex_key`。 */
  zindexKey: z.string().min(1).max(256),
});
export type ElementUpsertOp = z.infer<typeof elementUpsertOpSchema>;

export const elementDeleteOpSchema = z.object({
  ...opBaseShape,
  kind: z.literal('delete'),
  baseVersion: z.number().int().nonnegative(),
});
export type ElementDeleteOp = z.infer<typeof elementDeleteOpSchema>;

export const elementOpSchema = z.discriminatedUnion('kind', [elementUpsertOpSchema, elementDeleteOpSchema]);
export type ElementOp = z.infer<typeof elementOpSchema>;

/** 一次上行批量：同 id 只保留最后一条（C2 的 batcher 保证，服务端按 opId 再幂等）。 */
export const opSubmitSchema = z.object({
  boardId: z.string().regex(LIMITS.boardIdPattern),
  clientId: z.string().min(1).max(64),
  ops: z.array(elementOpSchema).min(1).max(LIMITS.opBatchMax),
});
export type OpBatch = z.infer<typeof opSubmitSchema>;
