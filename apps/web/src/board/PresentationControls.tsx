import {
  moveFrameOrder,
  presentationFrameLabel,
  type PresentationFrame,
} from "./presentationFrames";
import "./presentation.css";

/**
 * 演示启动面板：列出画布上的 Frame，允许上移 / 下移得到自定义播放顺序。
 * 只做排序与启动，真正的演示状态由服务端下发给所有在线观众。
 */
export function PresentationSetup({
  frames,
  order,
  onOrderChange,
  onStart,
  onClose,
}: {
  frames: PresentationFrame[];
  order: string[];
  onOrderChange: (order: string[]) => void;
  onStart: () => void;
  onClose: () => void;
}) {
  const ordered = order.length
    ? frames
        .slice()
        .sort((a, b) => {
          const ai = order.indexOf(a.id);
          const bi = order.indexOf(b.id);
          return (ai < 0 ? Number.MAX_SAFE_INTEGER : ai) - (bi < 0 ? Number.MAX_SAFE_INTEGER : bi);
        })
    : frames;

  const move = (index: number, delta: number) => onOrderChange(moveFrameOrder(order, index, delta));

  return (
    <div
      className="wb-present-setup"
      role="dialog"
      aria-modal="true"
      aria-label="开始演示"
      data-testid="present-setup"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="wb-present-setup__card">
        <div className="wb-present-setup__head">
          <span className="wb-present-setup__title">开始演示</span>
          <span className="wb-present-setup__hint">{frames.length} 个 Frame</span>
        </div>
        <p className="wb-present-setup__hint">
          {frames.length === 0
            ? "画布上还没有 Frame。按 F 选择「框架」工具画出每一页，再回来开始演示。"
            : "按下面的顺序逐个播放；用 ↑ ↓ 调整顺序。观众会收到同一套 Frame 与视角。"}
        </p>
        <div className="wb-present-setup__list" data-testid="present-frame-list">
          {ordered.length === 0 ? (
            <div className="wb-present-setup__empty">还没有可播放的 Frame</div>
          ) : (
            ordered.map((frame, index) => (
              <div className="wb-present-setup__row" key={frame.id} data-testid="present-frame-row">
                <span className="wb-present-setup__index">{index + 1}</span>
                <span className="wb-present-setup__name" title={presentationFrameLabel(frame, index)}>
                  {presentationFrameLabel(frame, index)}
                </span>
                <button
                  type="button"
                  className="wb-present-setup__move"
                  aria-label="上移"
                  title="上移"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="wb-present-setup__move"
                  aria-label="下移"
                  title="下移"
                  disabled={index === ordered.length - 1}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </button>
              </div>
            ))
          )}
        </div>
        <div className="wb-present-setup__actions">
          <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={onClose}>
            取消
          </button>
          <button
            className="wb-btn wb-btn--primary wb-btn--pill"
            type="button"
            data-testid="present-start"
            disabled={ordered.length === 0}
            onClick={onStart}
          >
            开始演示
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 演示条：演示者看到上一页 / 下一页 / 激光 / 结束；观众看到进度与「跟随」开关。
 */
export function PresentationBar({
  mode,
  presenterName,
  index,
  total,
  frameName,
  laserOn = false,
  following = false,
  onPrev,
  onNext,
  onToggleLaser,
  onToggleFollow,
  onExit,
}: {
  mode: "presenter" | "viewer";
  presenterName: string;
  index: number;
  total: number;
  frameName: string;
  laserOn?: boolean;
  following?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onToggleLaser?: () => void;
  onToggleFollow?: () => void;
  onExit?: () => void;
}) {
  return (
    <div className="wb-present-bar" data-testid="present-bar" data-mode={mode}>
      <span className="wb-present-bar__who" title={presenterName}>
        {mode === "presenter" ? "正在演示" : `${presenterName} 正在演示`}
      </span>
      <span className="wb-present-bar__sep" aria-hidden />
      <span className="wb-present-bar__frame" data-testid="present-frame-progress">
        {total > 0 ? index + 1 : 0} / {total}
      </span>
      <span className="wb-present-bar__name" title={frameName}>
        {frameName}
      </span>
      <span className="wb-present-bar__sep" aria-hidden />
      {mode === "presenter" ? (
        <>
          <button
            className="wb-present-bar__btn"
            type="button"
            data-testid="present-prev"
            disabled={index <= 0}
            onClick={onPrev}
          >
            上一页
          </button>
          <button
            className="wb-present-bar__btn"
            type="button"
            data-testid="present-next"
            disabled={index >= total - 1}
            onClick={onNext}
          >
            下一页
          </button>
          <button
            className="wb-present-bar__btn"
            type="button"
            aria-pressed={laserOn}
            data-testid="present-laser"
            onClick={onToggleLaser}
          >
            激光笔
          </button>
          <button
            className="wb-present-bar__btn wb-present-bar__btn--primary"
            type="button"
            data-testid="present-exit"
            onClick={onExit}
          >
            结束
          </button>
        </>
      ) : (
        <button
          className="wb-present-bar__btn"
          type="button"
          aria-pressed={following}
          data-testid="present-follow"
          onClick={onToggleFollow}
        >
          {following ? "跟随中" : "跟随演示者"}
        </button>
      )}
    </div>
  );
}
