import { describe, expect, it } from 'vitest';
import { EMAIL_THROTTLE_MS, shouldSendEmail } from './notificationEmail.js';

describe('shouldSendEmail', () => {
  const now = 1_700_000_000_000;

  it('从未发送过时放行', () => {
    expect(shouldSendEmail(null, now)).toBe(true);
  });

  it('窗口内再次触发被压掉', () => {
    expect(shouldSendEmail(now - EMAIL_THROTTLE_MS + 1, now)).toBe(false);
  });

  it('刚好到窗口边界时放行', () => {
    expect(shouldSendEmail(now - EMAIL_THROTTLE_MS, now)).toBe(true);
  });

  it('支持自定义窗口', () => {
    expect(shouldSendEmail(now - 1000, now, 500)).toBe(true);
    expect(shouldSendEmail(now - 1000, now, 2000)).toBe(false);
  });
});
