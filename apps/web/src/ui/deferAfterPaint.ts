/**
 * 把本地读盘、迁移、元数据登记这类非首屏工作排到首次绘制之后。
 *
 * 只依赖 `requestIdleCallback` 不够：页面加载期间也可能出现“空闲”窗口，
 * 回调会在 FCP 之前执行，把 localStorage 冷启动的读盘开销带回首屏关键路径。
 * 这里先等 Paint Timing 真正记录到首帧，再调度 idle；Observer 不可用时用定时器兜底。
 *
 * 返回取消函数，组件卸载 / effect 清理时调用。
 */
export function deferAfterPaint(task: () => void, idleTimeout = 3000): () => void {
  let cancelled = false;
  let scheduled = false;
  let idleId: number | null = null;
  let idleFallback: number | null = null;
  let paintFallback: number | null = null;
  let observer: PerformanceObserver | null = null;

  const schedule = () => {
    if (cancelled || scheduled) return;
    scheduled = true;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(task, { timeout: idleTimeout });
      return;
    }
    idleFallback = window.setTimeout(task, 0);
  };

  const afterPaint = () => {
    observer?.disconnect();
    observer = null;
    if (paintFallback !== null) {
      window.clearTimeout(paintFallback);
      paintFallback = null;
    }
    schedule();
  };

  let painted = false;
  try {
    painted = performance.getEntriesByType("paint").length > 0;
  } catch {
    painted = true;
  }

  if (painted) {
    schedule();
  } else {
    try {
      observer = new PerformanceObserver((list) => {
        if (list.getEntries().length > 0) afterPaint();
      });
      observer.observe({ type: "paint", buffered: true });
    } catch {
      afterPaint();
    }
    // Paint Timing / PerformanceObserver 不可用时兜底，保证任务最终会执行
    if (!painted) paintFallback = window.setTimeout(afterPaint, 1500);
  }

  return () => {
    cancelled = true;
    observer?.disconnect();
    if (idleId !== null) window.cancelIdleCallback(idleId);
    if (idleFallback !== null) window.clearTimeout(idleFallback);
    if (paintFallback !== null) window.clearTimeout(paintFallback);
  };
}
