import type { Redis } from 'ioredis';
import { ensureRedisConnected, redis } from '../infra/redis.js';
import { isPresentationState, type PresentationState } from './presentation.js';

/**
 * 演示状态跨实例共享（Redis）。
 *
 * 事件本身走 Socket.IO adapter 扇出；这里只解决「新加入的观众如何知道当前在演示」，
 * 以及演示者与观众不在同一实例时的状态恢复。Redis 不可用时静默降级：
 * 演示事件仍在同实例内正常工作，只是跨实例新加入者看不到进行中的演示。
 */

const KEY_PREFIX = 'present:state:';
/** 6 小时：演示是短时行为，异常退出留下的记录最终会过期。 */
export const PRESENTATION_TTL_SECONDS = 6 * 60 * 60;
const RETRY_COOLDOWN_MS = 5_000;

export type PresentationStore = ReturnType<typeof createPresentationStore>;

export function createPresentationStore(client: Redis = redis) {
  let retryAfter = 0;
  const keyOf = (boardId: string) => `${KEY_PREFIX}${boardId}`;
  const cooling = () => Date.now() < retryAfter;
  const markDown = () => {
    retryAfter = Date.now() + RETRY_COOLDOWN_MS;
  };

  return {
    async save(state: PresentationState): Promise<void> {
      if (cooling()) return;
      try {
        await ensureRedisConnected();
        await client.set(keyOf(state.boardId), JSON.stringify(state), 'EX', PRESENTATION_TTL_SECONDS);
      } catch {
        markDown();
      }
    },

    async load(boardId: string): Promise<PresentationState | null> {
      if (cooling()) return null;
      try {
        await ensureRedisConnected();
        const raw = await client.get(keyOf(boardId));
        if (!raw) return null;
        const parsed: unknown = JSON.parse(raw);
        return isPresentationState(parsed) && parsed.boardId === boardId ? parsed : null;
      } catch {
        markDown();
        return null;
      }
    },

    async clear(boardId: string): Promise<void> {
      if (cooling()) return;
      try {
        await ensureRedisConnected();
        await client.del(keyOf(boardId));
      } catch {
        markDown();
      }
    },
  };
}
