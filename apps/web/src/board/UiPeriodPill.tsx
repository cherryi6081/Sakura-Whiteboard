import { useEffect, useRef, useState } from "react";
import type { Period } from "../home/usePeriod";
import { useThemeClock } from "../theme/ThemeClock";
import { clockLabel } from "../theme/uiPeriod";

/**
 * 顶栏「时辰」胶囊。
 *
 * 显示当前有效时辰；点开可回到自动或手动选晨/昼/暮/夜。手动只改本机呈现，
 * 不写白板、不进协作流；到期由 ThemeClock 自动回自动并广播提示。
 */

const ORDER: Period[] = ["dawn", "day", "dusk", "night"];

const LABEL: Record<Period, string> = { dawn: "晨", day: "昼", dusk: "暮", night: "夜" };

const RANGE: Record<Period, string> = {
  dawn: "05:00–08:00",
  day: "08:00–16:00",
  dusk: "16:00–19:00",
  night: "19:00–05:00",
};

function PeriodIcon({ period }: { period: Period }) {
  if (period === "night") {
    return (
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.2 12.4A6.6 6.6 0 1 1 7.6 3.8a5.3 5.3 0 0 0 8.6 8.6Z" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="3.2" />
      <path d="M10 2.6v1.6M10 15.8v1.6M2.6 10h1.6M15.8 10h1.6M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" />
    </svg>
  );
}

export function UiPeriodPill() {
  const { period, autoPeriod, mode, expiresAt, setManual, setAuto } = useThemeClock();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // 点外面关闭；Esc 关闭并把焦点还给触发器
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // 打开时把焦点放到当前选中项，键盘用户不用先 Tab 一圈
  useEffect(() => {
    if (!open) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>('.wb-period__row[aria-checked="true"]')
      ?.focus();
  }, [open]);

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>(".wb-period__row") ?? [])];
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    items[(index + step + items.length) % items.length]?.focus();
  };

  const title =
    mode === "manual" && expiresAt
      ? `界面时辰：手动 · ${LABEL[period]}，${clockLabel(expiresAt)} 恢复自动`
      : `界面时辰：自动 · ${LABEL[period]}`;

  return (
    <div className="wb-period" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="wb-user-chip wb-period__trigger"
        data-testid="period-pill"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={title}
        title={title}
        onClick={() => setOpen((prev) => !prev)}
      >
        <PeriodIcon period={period} />
        <span className="wb-caption">时辰 · {LABEL[period]}</span>
        {mode === "manual" ? <span className="wb-period__mark" aria-hidden /> : null}
      </button>

      {open ? (
        <div className="wb-period__menu" role="menu" aria-label="界面时辰" onKeyDown={onMenuKeyDown}>
          <div className="wb-period__head">
            <b>界面时辰</b>
            <span>跟随本机 · 自动为「{LABEL[autoPeriod]}」</span>
          </div>

          <button
            type="button"
            role="menuitemradio"
            aria-checked={mode === "auto"}
            className="wb-period__row"
            data-testid="period-auto"
            onClick={() => {
              setAuto();
              setOpen(false);
            }}
          >
            <span className="wb-period__radio" aria-hidden />
            自动（本机时间）
            <span className="wb-period__hint">{LABEL[autoPeriod]}</span>
          </button>

          {ORDER.map((item) => (
            <button
              key={item}
              type="button"
              role="menuitemradio"
              aria-checked={mode === "manual" && period === item}
              className="wb-period__row"
              data-testid={`period-option-${item}`}
              onClick={() => {
                setManual(item);
                setOpen(false);
              }}
            >
              <span className="wb-period__radio" aria-hidden />
              {LABEL[item]}
              <span className="wb-period__hint">{RANGE[item]}</span>
            </button>
          ))}

          <div className="wb-period__foot">
            {mode === "manual" && expiresAt ? (
              <>
                手动到 <b>{clockLabel(expiresAt)}</b> 恢复自动，刷新后仍保留。
                <button
                  type="button"
                  className="wb-period__reset"
                  onClick={() => {
                    setAuto();
                    setOpen(false);
                  }}
                >
                  恢复自动
                </button>
              </>
            ) : (
              "跟随本机时间切换；手动选一档会在下一边界恢复自动。"
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
