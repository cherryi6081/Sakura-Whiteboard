import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { resolvePeriod, usePeriod, type Period } from "../home/usePeriod";
import { deferAfterPaint } from "../ui/deferAfterPaint";
import {
  UI_PERIOD_EXPIRED_EVENT,
  UI_PERIOD_STORAGE_KEY,
  clockLabel,
  clearUiPeriodCookie,
  clearUiPeriodPref,
  markUiPeriodCookieMigrated,
  migrateLegacyDarkPeriod,
  readUiPeriodPrefFromCookie,
  readUiPeriodPrefFromStorage,
  writeManualPeriod,
  writeUiPeriodCookie,
  type UiPeriodMode,
  type UiPeriodPref,
} from "./uiPeriod";

/**
 * 全站唯一的「时辰钟」。
 *
 * 首页原有的 usePeriod 是唯一时间源，这里只调用一次，然后把结果同时做四件事：
 *   1. 写 <html data-period>：真实时辰，喂首页天空（手动覆盖不改变它）；
 *   2. 写 <html data-ui-period>：覆盖后的有效时辰，喂应用页 chrome；
 *   3. 写 <html data-theme="light|night">：只给「表面色板」用的派生属性，
 *      避免每个页面都写四档选择器；
 *   4. 跨档时开一个 3 秒的 data-theme-shift 窗口：ui.css / pages.css 里所有
 *      「只在这个窗口生效」的 2.8s 颜色过渡挂在这个属性上，平时不拖慢 hover。
 *
 * 写在 <html> 而不是某个页面根节点：toast、遮罩、确认弹窗、Excalidraw 自己的
 * DOM 都会挂到 body 或更外层，写在 .wb-page 上会有节点继承不到 token。
 */

export type ThemeClockValue = {
  /** 覆盖后的有效时辰：应用页界面读这个 */
  period: Period;
  /** 本机时钟判定的真实时辰：首页天空读这个 */
  autoPeriod: Period;
  mode: UiPeriodMode;
  /** 手动覆盖的失效时刻（毫秒时间戳）；auto 时为 null */
  expiresAt: number | null;
  setManual: (period: Period) => void;
  setAuto: () => void;
};

const DEFAULT_VALUE: ThemeClockValue = {
  period: "day",
  autoPeriod: "day",
  mode: "auto",
  expiresAt: null,
  setManual: () => {},
  setAuto: () => {},
};

const ClockContext = createContext<ThemeClockValue>(DEFAULT_VALUE);

/** 页面只读当前有效时辰（应用页 chrome 用这个） */
export function useThemePeriod(): Period {
  return useContext(ClockContext).period;
}

/** 真实时辰：首页天空只认它，手动覆盖不改变首页 */
export function useAutoPeriod(): Period {
  return useContext(ClockContext).autoPeriod;
}

/** 需要完整状态（覆盖模式 / 到期时刻 / 手动切换）时用这个 */
export function useThemeClock(): ThemeClockValue {
  return useContext(ClockContext);
}

/** 过渡窗口比 2.8s 略长，保证最后一帧的过渡能走完 */
const SHIFT_MS = 3000;

const themeOf = (period: Period) => (period === "night" ? "night" : "light");

/**
 * 首帧只读 Cookie 快路径。升级后第一次访问还没有 Cookie 时先按自动档渲染，
 * 旧 pref 由挂载后的空闲迁移补上（可能闪一次，方案已知并接受）。
 */
function initialPref(): UiPeriodPref | null {
  return readUiPeriodPrefFromCookie();
}

export function ThemeClock({ children }: { children: React.ReactNode }) {
  const autoPeriod = usePeriod();
  const [pref, setPref] = useState<UiPeriodPref | null>(initialPref);
  const prevPeriod = useRef<Period | null>(null);

  const period: Period = pref?.period ?? autoPeriod;

  /**
   * 旧用户迁移：没有主题 Cookie 时在空闲时回落到 localStorage 旧键，
   * 把结果镜像成 Cookie 供下一次首帧使用。迁移本身不改主题；
   * 只有旧 pref 生效时才会从自动档切到手动档（升级首次访问允许闪一次）。
   */
  useEffect(() => {
    let cancelled = false;
    const migrate = () => {
      if (cancelled) return;
      try {
        if (readUiPeriodPrefFromCookie()) return;
        migrateLegacyDarkPeriod(resolvePeriod(new Date().getHours()));
        // 旧深色偏好迁移可能刚写入 Cookie
        const next = readUiPeriodPrefFromCookie() ?? readUiPeriodPrefFromStorage();
        if (next) {
          writeUiPeriodCookie(next);
          setPref(next);
          return;
        }
        markUiPeriodCookieMigrated();
      } catch {
        markUiPeriodCookieMigrated();
      }
    };

    // 等首帧真正绘制后再跑，避免 localStorage 冷启动把开销带回 FCP
    const cancel = deferAfterPaint(migrate);
    return () => {
      cancelled = true;
      cancel();
    };
  }, []);

  /** 手动选一档：立即生效，写到下一边界（不足 30 分钟则顺延） */
  const setManual = useCallback((next: Period) => {
    setPref(writeManualPeriod(next));
  }, []);

  /** 恢复自动：清掉本机偏好 */
  const setAuto = useCallback(() => {
    clearUiPeriodPref();
    setPref(null);
  }, []);

  // 到期自动回 auto，并广播一条提示；提前 expiring 时同一标签页也能收到
  useEffect(() => {
    if (!pref) return;
    const fire = () => {
      const label = clockLabel(pref.expiresAt);
      clearUiPeriodPref();
      setPref(null);
      window.dispatchEvent(new CustomEvent(UI_PERIOD_EXPIRED_EVENT, { detail: { label } }));
    };
    const remaining = pref.expiresAt - Date.now();
    if (remaining <= 0) {
      fire();
      return;
    }
    const timer = window.setTimeout(fire, remaining);
    return () => window.clearTimeout(timer);
  }, [pref]);

  // 其他标签页改了偏好：跟着更新（不触发 toast），并把 Cookie 镜像同步给首帧
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === UI_PERIOD_STORAGE_KEY) {
        const next = readUiPeriodPrefFromStorage();
        if (next) writeUiPeriodCookie(next);
        else clearUiPeriodCookie();
        setPref(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // useLayoutEffect：在首次绘制前写入，刷新页面不会先闪一帧白天
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.period = autoPeriod;
    root.dataset.uiPeriod = period;
    root.dataset.theme = themeOf(period);
  }, [autoPeriod, period]);

  useEffect(() => {
    // 用前值比较而不是「首次挂载」标记：StrictMode 下 effect 会跑两遍，
    // 用标记会在开发环境每次挂载都误开 3s 过渡窗口（虽然颜色没变看不出，
    // 但会把 hover 的 120ms 过渡暂时拖成 2.8s）。
    if (prevPeriod.current === null) {
      prevPeriod.current = period;
      return;
    }
    if (prevPeriod.current === period) return;
    prevPeriod.current = period;

    // reduce 下不做过渡：和首页 skyClock 的 snap() 一致，跨档瞬间完成
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.dataset.themeShift = "";
    const timer = window.setTimeout(() => {
      delete root.dataset.themeShift;
    }, SHIFT_MS);

    return () => {
      window.clearTimeout(timer);
      delete root.dataset.themeShift;
    };
  }, [period]);

  const value = useMemo<ThemeClockValue>(
    () => ({
      period,
      autoPeriod,
      mode: pref ? "manual" : "auto",
      expiresAt: pref?.expiresAt ?? null,
      setManual,
      setAuto,
    }),
    [period, autoPeriod, pref, setManual, setAuto],
  );

  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}
