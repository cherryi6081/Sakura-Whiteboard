import type { Namespace } from 'socket.io';

/**
 * REST → Socket.IO 的单向广播桥。
 *
 * 实时层由 `attachRealtime` 持有 `/board` namespace；少量 HTTP 写路径（目前只有
 * 公共临时板清空）也需要把结果按正常下行事件推给房间内客户端，因此在这里登记
 * 一个 namespace 引用，避免路由与实时层互相 import 造成循环依赖。
 *
 * 未挂载实时层（单测、纯 REST 环境）时静默跳过：落库已经完成，客户端下次 join
 * 补拉同样能拿到结果。
 */

let boardNamespace: Namespace | null = null;

export function bindBoardNamespace(ns: Namespace | null): void {
  boardNamespace = ns;
}

export function broadcastToBoard(boardId: string, event: string, payload: unknown): void {
  boardNamespace?.to(`board:${boardId}`).emit(event, payload as never);
}

/**
 * 分享链接被吊销 / 权限变更时，把仍在房间里的对应连接踢下线。
 *
 * 分享会话是 cookie 鉴权的，撤销链接后服务端已经拒绝新请求；但已 join 的 WS
 * 连接仍持有旧 role，所以这里按 `socket.data.shareLinkId` 精确断开，
 * 并通过 `serverSideEmit` 让其它实例也执行同样动作（多实例部署）。
 */
export type ShareKickReason = 'revoked' | 'changed';

export async function kickLocalShareSockets(
  ns: Namespace,
  boardId: string,
  linkId: string,
  reason: ShareKickReason,
): Promise<void> {
  const sockets = await ns.local.in(`board:${boardId}`).fetchSockets();
  for (const socket of sockets) {
    if (socket.data?.shareLinkId !== linkId) continue;
    socket.emit('share:ended', { reason });
    socket.disconnect(true);
  }
}

export function kickShareLinkSockets(boardId: string, linkId: string, reason: ShareKickReason): void {
  const ns = boardNamespace;
  if (!ns) return;
  ns.serverSideEmit('share:kick', { boardId, linkId, reason });
  void kickLocalShareSockets(ns, boardId, linkId, reason).catch(() => undefined);
}
