import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLaserFanout, type LaserFrameEntry } from './laserFanout.js';

const entry = (x: number, active = true): LaserFrameEntry => ({
  connectionId: 'sock-1',
  x,
  y: 1,
  active,
  color: '#ff2d55',
});

describe('createLaserFanout', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('同一窗口内只保留最新位置', () => {
    vi.useFakeTimers();
    const frames: LaserFrameEntry[] = [];
    const fanout = createLaserFanout((_boardId, frame) => frames.push(frame), 20);
    fanout.push('b1', entry(1));
    fanout.push('b1', entry(2));
    vi.advanceTimersByTime(19);
    expect(frames).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(frames).toHaveLength(1);
    expect(frames[0]?.x).toBe(2);
  });

  it('关闭帧立即发出，不用等窗口', () => {
    vi.useFakeTimers();
    const frames: LaserFrameEntry[] = [];
    const fanout = createLaserFanout((_boardId, frame) => frames.push(frame), 20);
    fanout.push('b1', entry(5, false));
    expect(frames).toHaveLength(1);
    expect(frames[0]?.active).toBe(false);
  });
});
