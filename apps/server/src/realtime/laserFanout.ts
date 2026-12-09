import { CURSOR_FRAME_FAST_MS } from './cursorFanout.js';

/**
 * 演示激光点合帧器。
 *
 * 与光标走同一套思路：演示者高频上报坐标，服务端在**固定窗口内只保留最新位置**，
 * 窗口结束时向房间发一帧，避免每个 pointermove 都触发一次 `emit` / Redis PUBLISH。
 * 演示者只有一个，按光标「小房间」档位（约 70fps）合帧，观感与不合并几乎一致。
 *
 * `active=false`（松开 / 离开画布）必须立即发出，否则观众端的激光点会滞留一帧以上。
 */

export type LaserFrameEntry = {
  connectionId: string;
  x: number;
  y: number;
  active: boolean;
  color: string;
  t?: number;
};

export type LaserFanout = {
  push(boardId: string, entry: LaserFrameEntry): void;
  /** 演示结束 / 演示者断线：清掉窗口并立即发出一次关闭帧 */
  clear(boardId: string): void;
};

export function createLaserFanout(
  emitFrame: (boardId: string, entry: LaserFrameEntry) => void,
  frameMs = CURSOR_FRAME_FAST_MS,
): LaserFanout {
  const rooms = new Map<string, { pending: LaserFrameEntry | null; timer: NodeJS.Timeout | null }>();

  const flush = (boardId: string): void => {
    const room = rooms.get(boardId);
    if (!room) return;
    room.timer = null;
    const entry = room.pending;
    room.pending = null;
    if (!entry) {
      rooms.delete(boardId);
      return;
    }
    emitFrame(boardId, entry);
    if (!entry.active || !room.pending) {
      rooms.delete(boardId);
      return;
    }
    schedule(boardId, room);
  };

  const schedule = (boardId: string, room: { pending: LaserFrameEntry | null; timer: NodeJS.Timeout | null }): void => {
    if (room.timer) return;
    room.timer = setTimeout(() => flush(boardId), frameMs);
    room.timer.unref?.();
  };

  return {
    push(boardId, entry) {
      let room = rooms.get(boardId);
      if (!room) {
        room = { pending: null, timer: null };
        rooms.set(boardId, room);
      }
      room.pending = entry;
      // 关闭帧立即发出：激光点必须在松开时立刻消失
      if (!entry.active) {
        if (room.timer) {
          clearTimeout(room.timer);
          room.timer = null;
        }
        flush(boardId);
        return;
      }
      schedule(boardId, room);
    },

    clear(boardId) {
      const room = rooms.get(boardId);
      if (!room) return;
      if (room.timer) {
        clearTimeout(room.timer);
        room.timer = null;
      }
      room.pending = null;
      rooms.delete(boardId);
    },
  };
}
