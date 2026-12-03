import { describe, expect, it } from "vitest";
import { createPlaybackLimiter } from "./playback";

describe("动图播放限流", () => {
  it("超过上限后排队，归还名额按先后顺序补位", () => {
    const limiter = createPlaybackLimiter(2);
    const started: string[] = [];
    const a = limiter.request(() => started.push("a"));
    const b = limiter.request(() => started.push("b"));
    limiter.request(() => started.push("c"));
    expect(started).toEqual(["a", "b"]);

    a.release();
    expect(started).toEqual(["a", "b", "c"]);

    b.release();
  });

  it("排队中的请求取消后不会启动，名额直接给下一个", () => {
    const limiter = createPlaybackLimiter(1);
    const started: string[] = [];
    const first = limiter.request(() => started.push("first"));
    const cancelled = limiter.request(() => started.push("cancelled"));
    limiter.request(() => started.push("next"));
    expect(started).toEqual(["first"]);

    cancelled.release();
    expect(started).toEqual(["first"]);

    first.release();
    expect(started).toEqual(["first", "next"]);
  });

  it("重复 release 只归还一次名额", () => {
    const limiter = createPlaybackLimiter(1);
    const started: string[] = [];
    const first = limiter.request(() => started.push("first"));
    limiter.request(() => started.push("second"));
    first.release();
    first.release();
    expect(started).toEqual(["first", "second"]);
  });

  it("high 优先级排在普通队列之前", () => {
    const limiter = createPlaybackLimiter(1);
    const started: string[] = [];
    const running = limiter.request(() => started.push("running"));
    limiter.request(() => started.push("normal"));
    limiter.request(() => started.push("high"), "high");
    running.release();
    expect(started).toEqual(["running", "high"]);
  });
});
