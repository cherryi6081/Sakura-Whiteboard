import { describe, expect, it } from 'vitest';
import { SESSION_TTL_SECONDS, shouldRenewSession } from './session.js';

describe('shouldRenewSession', () => {
  it('剩余有效期过半时不续期，避免每个请求都写 Redis', () => {
    expect(shouldRenewSession(SESSION_TTL_SECONDS)).toBe(false);
    expect(shouldRenewSession(SESSION_TTL_SECONDS / 2)).toBe(false);
    expect(shouldRenewSession(SESSION_TTL_SECONDS * 0.9)).toBe(false);
  });

  it('剩余不足一半时续期', () => {
    expect(shouldRenewSession(SESSION_TTL_SECONDS / 2 - 1)).toBe(true);
    expect(shouldRenewSession(3600)).toBe(true);
    expect(shouldRenewSession(0)).toBe(true);
  });

  it('没有过期时间（TTL=-1）时补一次续期', () => {
    expect(shouldRenewSession(-1)).toBe(true);
  });

  it('取不到 TTL 时不续期', () => {
    expect(shouldRenewSession(Number.NaN)).toBe(false);
  });
});
