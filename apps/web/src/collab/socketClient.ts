import { io, type Socket } from "socket.io-client";
import type { ElementOp, OpBatch } from "@whiteboard/shared";

/**
 * M2-C4 / M3：`/board` 命名空间的浏览器客户端。
 *
 * 连接地址不写死：走同源（开发期由 `vite.config.ts` 把 `/socket.io` 代理到
 * `VITE_API_TARGET`），生产环境由反向代理同源转发。
 *
 * 只做传输层：join/重连、事件回调、submit、cursor。合并与 LWW 在 `BoardCollab` 里。
 *
 * M3：每次连接都带上 `tabId`（每标签一条，sessionStorage）。
 * **M5-1：不再发送 `guestId`** —— 身份由服务端从 WS 握手的 HttpOnly 签名 cookie 推导，
 * 客户端自报值不再参与权限。presence 按服务端 identity 聚合，光标按连接广播。
 */

export type JoinRole = "owner" | "editor" | "viewer";

export type JoinedPayload = {
  /** 服务端板名：顶栏标题与导出文件名的唯一来源 */
  title?: string;
  self: {
    /** 本连接的 socket.id；合帧后光标广播含自己，客户端据此过滤 */
    connectionId?: string;
    identity: string;
    role: JoinRole;
    isGuest: boolean;
    color: string;
    /** 展示用昵称：登录用户取账号昵称，游客为「游客」 */
    displayName: string;
    viewOnly?: boolean;
    tabId?: string | null;
  };
  seq: number;
  resumed: boolean;
};

export type AckPayload = {
  opId: string;
  seq: number;
  stale: string[];
  duplicate: boolean;
  applied: boolean;
};

export type ApplyPayload = {
  boardId: string;
  seq: number;
  op: ElementOp;
  applied: boolean;
  stale: boolean;
  by: string;
};

export type RejectedPayload = {
  opId: string | null;
  reason: string;
  issues?: unknown;
  /** 服务端限流时给出的退避时长（RATE_LIMITED 才有） */
  retryAfterMs?: number;
};

/** P1-6：`ops:apply` 里的一条已落库 op（字段与单条 `op:apply` 对齐，省略 boardId/at） */
export type AppliedOpEntry = {
  seq: number;
  op: ElementOp;
  applied: boolean;
  stale: boolean;
  by: string;
};

/** P1-6：批量下行。一个上行批次最多对应一条，客户端合并后一次 updateScene。 */
export type ApplyBatchPayload = {
  boardId: string;
  ops: AppliedOpEntry[];
  at?: number;
};

/** P1-6：批量 ack，一条消息覆盖整批（与 `op:ack` 逐条等价，按 opId 幂等处理） */
export type AckBatchPayload = {
  boardId: string;
  acks: AckPayload[];
  at?: number;
};

export type PresenceUserPayload = {
  identity: string;
  color: string;
  displayName: string;
  avatarUrl: string | null;
  role: JoinRole;
  /** 最早一条连接的加入时间（服务端聚合）：空闲判定的基线 */
  joinedAt: number;
  connectionCount: number;
  tabIds: string[];
  connectionIds: string[];
};

export type PresenceStatePayload = {
  boardId: string;
  users: PresenceUserPayload[];
  totalConnections: number;
  at: number;
};

export type CursorPayload = {
  boardId: string;
  connectionId: string;
  clientId: string;
  tabId: string | null;
  identity: string;
  color: string;
  /** 展示用昵称；同色冲突时前端在该昵称后追加序号 */
  displayName: string;
  /** 该连接加入本板的时间，用于同色分组内的稳定排序 */
  joinedAt: number;
  /** Excalidraw 场景坐标（各端按自己的 zoom/scroll 还原，不是屏幕占比） */
  x: number;
  y: number;
};

/** 服务端每帧合并后的光标条目（`boardId` 提到帧头，条目里不再重复） */
export type CursorFrameEntry = Omit<CursorPayload, "boardId">;

export type CursorFramePayload = {
  boardId: string;
  cursors: CursorFrameEntry[];
  at: number;
};

/** 角色变更：房间内广播，客户端按 `identity` 过滤出自己 */
export type MemberRolePayload = {
  boardId: string;
  identity: string;
  role: JoinRole;
  at: number;
};

/** 被移出：只发给该身份的连接，随后服务端会断开它 */
export type MemberRemovedPayload = {
  boardId: string;
  identity: string;
  /** 移出来源：板级成员（默认）或整个空间 */
  scope?: "board" | "space";
  at: number;
};

/** 整板重置：回滚后服务端已把元素表改写成目标版本，客户端直接重载即可 */
export type BoardResetPayload = {
  boardId: string;
  seq: number;
  targetSeq?: number;
  by?: string;
  reason: "rollback";
  at: number;
};

/** 演示视口：Excalidraw 场景坐标（缩放 + 平移），观众端按自己的画布尺寸还原。 */
export type PresentationViewport = {
  zoom: number;
  scrollX: number;
  scrollY: number;
};

/** 演示开始 / 新加入者恢复的完整状态。 */
export type PresentationStartPayload = {
  boardId: string;
  presenterConnectionId: string;
  presenterIdentity: string;
  presenterDisplayName: string;
  frameIds: string[];
  index: number;
  frameId: string | null;
  startedAt: number;
  viewport: PresentationViewport | null;
  at: number;
};

export type PresentationFramePayload = {
  boardId: string;
  index: number;
  frameId: string | null;
  at: number;
};

export type PresentationViewportPayload = {
  boardId: string;
  viewport: PresentationViewport;
  at: number;
};

export type PresentationLaserPayload = {
  boardId: string;
  connectionId: string;
  x: number;
  y: number;
  active: boolean;
  color: string;
  at: number;
};

export type PresentationEndPayload = {
  boardId: string;
  reason?: string;
  at: number;
};

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

export type BoardSocketHandlers = {
  onStatus: (status: ConnectionStatus) => void;
  onJoined: (payload: JoinedPayload) => void;
  onJoinError: (code: string) => void;
  onAck: (payload: AckPayload) => void;
  onApply: (payload: ApplyPayload) => void;
  /** P1-6：批量下行（join 时声明 `batchedOps: true` 后服务端才会用） */
  onAckBatch?: (payload: AckBatchPayload) => void;
  onApplyBatch?: (payload: ApplyBatchPayload) => void;
  onRejected: (payload: RejectedPayload) => void;
  onPresence: (payload: PresenceStatePayload) => void;
  onCursorFrame: (payload: CursorFramePayload) => void;
  onMemberRole: (payload: MemberRolePayload) => void;
  onMemberRemoved: (payload: MemberRemovedPayload) => void;
  /** M5-3：分享链接被吊销 / 权限变更，服务端会先发这个事件再断开连接 */
  onShareEnded?: (payload: { reason: "revoked" | "changed" }) => void;
  /** 0024：有人执行了整板回滚，本地需要丢弃队列并重载快照 */
  onBoardReset?: (payload: BoardResetPayload) => void;
  /** 演示：开始 / 恢复、切换 Frame、视口、激光点、结束 */
  onPresentationStart?: (payload: PresentationStartPayload) => void;
  onPresentationFrame?: (payload: PresentationFramePayload) => void;
  onPresentationViewport?: (payload: PresentationViewportPayload) => void;
  onPresentationLaser?: (payload: PresentationLaserPayload) => void;
  onPresentationEnd?: (payload: PresentationEndPayload) => void;
};

export type BoardSocket = {
  socket: Socket;
  submit: (batch: OpBatch) => void;
  sendCursor: (x: number, y: number) => void;
  /** 演示控制（仅可编辑成员有效，服务端会再校验） */
  startPresentation: (frameIds: string[]) => void;
  endPresentation: () => void;
  gotoPresentationFrame: (index: number, frameId: string | null) => void;
  sendPresentationViewport: (viewport: PresentationViewport) => void;
  sendPresentationLaser: (x: number, y: number, active: boolean) => void;
  /** 调试/验收用：手动断开（会关闭自动重连），重新 `connect()` 后 join 会再次执行。 */
  disconnect: () => void;
  connect: () => void;
  close: () => void;
};

export function createBoardSocket(options: {
  boardId: string;
  clientId: string;
  viewOnly: boolean;
  tabId: string;
  /** @deprecated M5-3 起分享授权只认 `wb_share` cookie，token 不再进 join payload。 */
  shareToken?: string | null;
  handlers: BoardSocketHandlers;
}): BoardSocket {
  const { boardId, clientId, viewOnly, tabId, handlers } = options;

  // 同源连接；namespace 固定 `/board`。HttpOnly 分享会话 cookie 由浏览器自动带上。
  const socket = io("/board", {
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 600,
    reconnectionDelayMax: 4000,
    timeout: 8000,
    auth: { boardId, clientId, viewOnly, tabId },
  });

  const joinPayload = { boardId, clientId, viewOnly, tabId, batchedOps: true };
  const join = () => {
    socket.emit("join", joinPayload, (res: { ok?: boolean; code?: string } | undefined) => {
      if (!res?.ok) handlers.onJoinError(res?.code ?? "INTERNAL");
    });
  };

  socket.on("connect", () => {
    handlers.onStatus("connected");
    // 首次连接与每次自动重连都要重新 join（服务端 room 成员随 socket 生命周期）
    join();
  });
  socket.on("disconnect", () => handlers.onStatus("disconnected"));
  socket.on("connect_error", () => handlers.onStatus("disconnected"));

  socket.on("joined", handlers.onJoined);
  socket.on("join:error", (payload: { code?: string } | undefined) => handlers.onJoinError(payload?.code ?? "INTERNAL"));
  socket.on("op:ack", handlers.onAck);
  socket.on("op:apply", handlers.onApply);
  // P1-6：批量事件。服务端按 join 的能力位决定发哪一种；两种都保留一个版本周期。
  socket.on("ops:ack", (payload: AckBatchPayload | undefined) => {
    if (!payload || !Array.isArray(payload.acks)) return;
    handlers.onAckBatch?.(payload);
  });
  socket.on("ops:apply", (payload: ApplyBatchPayload | undefined) => {
    if (!payload || !Array.isArray(payload.ops)) return;
    handlers.onApplyBatch?.(payload);
  });
  socket.on("op:rejected", handlers.onRejected);
  socket.on("presence:state", handlers.onPresence);
  socket.on("presence:cursor:frame", handlers.onCursorFrame);
  socket.on("member:role", handlers.onMemberRole);
  socket.on("member:removed", handlers.onMemberRemoved);
  socket.on("share:ended", (payload: { reason?: "revoked" | "changed" }) => {
    handlers.onShareEnded?.({ reason: payload?.reason ?? "revoked" });
  });
  socket.on("board:reset", (payload: BoardResetPayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string") return;
    handlers.onBoardReset?.(payload);
  });
  socket.on("present:start", (payload: PresentationStartPayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string" || !Array.isArray(payload.frameIds)) return;
    handlers.onPresentationStart?.(payload);
  });
  socket.on("present:frame", (payload: PresentationFramePayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string") return;
    handlers.onPresentationFrame?.(payload);
  });
  socket.on("present:viewport", (payload: PresentationViewportPayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string" || !payload.viewport) return;
    handlers.onPresentationViewport?.(payload);
  });
  socket.on("present:laser:frame", (payload: PresentationLaserPayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string") return;
    handlers.onPresentationLaser?.(payload);
  });
  socket.on("present:end", (payload: PresentationEndPayload | undefined) => {
    if (!payload || typeof payload.boardId !== "string") return;
    handlers.onPresentationEnd?.(payload);
  });

  return {
    socket,
    submit(batch) {
      socket.emit("op:submit", batch);
    },
    sendCursor(x, y) {
      socket.emit("cursor:move", { x, y });
    },
    startPresentation(frameIds) {
      socket.emit("present:start", { frameIds });
    },
    endPresentation() {
      socket.emit("present:end", {});
    },
    gotoPresentationFrame(index, frameId) {
      socket.emit("present:goto", { index, frameId });
    },
    sendPresentationViewport(viewport) {
      socket.emit("present:viewport", viewport);
    },
    sendPresentationLaser(x, y, active) {
      socket.emit("present:laser", { x, y, active });
    },
    disconnect() {
      socket.disconnect();
    },
    connect() {
      socket.connect();
    },
    close() {
      socket.removeAllListeners();
      socket.disconnect();
    },
  };
}
