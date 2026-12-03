import { useEffect, useState } from "react";

export type Period = "dawn" | "day" | "dusk" | "night";

/** 时辰边界（本地时间的整点）：黎明 5、白天 8、黄昏 16、夜 19 */
export const PERIOD_BOUNDARY_HOURS = [5, 8, 16, 19] as const;

/** 按本地时间判定时辰：黎明 5–8、白天 8–16、黄昏 16–19、其余为夜 */
export function resolvePeriod(hour: number): Period {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 16) return "day";
  if (hour >= 16 && hour < 19) return "dusk";
  return "night";
}

/** 距离 `from` 最近的下一个时辰边界（绝对毫秒时间戳） */
export function nextBoundaryAt(from: number): number {
  const base = new Date(from);
  const hour = base.getHours();
  for (const h of PERIOD_BOUNDARY_HOURS) {
    if (h > hour) {
      const next = new Date(base);
      next.setHours(h, 0, 0, 0);
      return next.getTime();
    }
  }
  // 当天边界都过了：落到明天 05:00
  const next = new Date(base);
  next.setDate(next.getDate() + 1);
  next.setHours(5, 0, 0, 0);
  return next.getTime();
}

/** 跟随本机时钟的时辰：对准边界触发一次，60 秒轮询只作休眠/节流的兜底 */
export function usePeriod(): Period {
  const [period, setPeriod] = useState<Period>(() => resolvePeriod(new Date().getHours()));

  useEffect(() => {
    let timer: number | null = null;

    const schedule = () => {
      const delay = Math.max(1000, nextBoundaryAt(Date.now()) - Date.now() + 1000);
      timer = window.setTimeout(() => {
        setPeriod(resolvePeriod(new Date().getHours()));
        schedule();
      }, delay);
    };

    schedule();
    const fallback = window.setInterval(
      () => setPeriod(resolvePeriod(new Date().getHours())),
      60_000,
    );

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.clearInterval(fallback);
    };
  }, []);

  return period;
}
