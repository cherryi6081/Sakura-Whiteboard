/**
 * 动图预览的播放名额。
 *
 * 素材库一屏可能有几十个格子，每张动图都是 360×360 级别的逐帧解码。
 * 只让可视区域里的一部分同时播放，其余排队；滚出视口/面板关闭时归还名额，
 * 名额空出来再按优先级与进入顺序补给排队的格子。
 *
 * 整包预览、详情同主题小图这类小批量预览用 high，优先于网格。
 */
export type PlaybackHandle = {
  /** 停止播放并归还名额；重复调用只生效一次 */
  release: () => void;
};

export type PlaybackPriority = "high" | "normal";

type Waiter = {
  run: () => void;
  started: boolean;
  queue: Waiter[];
};

export function createPlaybackLimiter(max: number) {
  const limit = Math.max(1, Math.floor(max));
  let active = 0;
  const queues: Record<PlaybackPriority, Waiter[]> = { high: [], normal: [] };

  const takeNext = (): Waiter | undefined => queues.high.shift() ?? queues.normal.shift();

  const fill = () => {
    while (active < limit) {
      const next = takeNext();
      if (!next) break;
      active += 1;
      next.started = true;
      next.run();
    }
  };

  const request = (run: () => void, priority: PlaybackPriority = "normal"): PlaybackHandle => {
    const queue = queues[priority];
    const waiter: Waiter = { run, started: false, queue };
    queue.push(waiter);
    fill();
    let released = false;
    return {
      release: () => {
        if (released) return;
        released = true;
        if (waiter.started) {
          active = Math.max(0, active - 1);
        } else {
          const index = waiter.queue.indexOf(waiter);
          if (index >= 0) waiter.queue.splice(index, 1);
        }
        fill();
      },
    };
  };

  return { request };
}

/**
 * 预览区共用的播放上限。
 *
 * 侧栏一屏可视的「整包预览 8 张 + 网格约 16 张」正好落在上限内，正常浏览时
 * 所有可见动图都会播放；只有窗口特别大、可视格子远超一屏时才排队，避免同时
 * 解码几十张 360×360。
 */
export const gifPlayback = createPlaybackLimiter(24);
