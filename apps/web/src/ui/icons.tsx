/** 极简线稿图标（1.5px，保持视觉方案 §3.2 的描边口径）。只画必要图标，不做图标墙。 */

type IconProps = { className?: string; size?: number };

const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true });

export function IconBell({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13 6 9z" />
      <path d="M10 18a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function IconComment({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M4 5.5h16v11H9l-4 3.5v-3.5H4z" />
      <path d="M8 10h8M8 13h5" />
    </svg>
  );
}

export function IconBack({ size = 18 }: IconProps) {  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function IconEye({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

export function IconEyeOff({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M4 5l16 14" />
      <path d="M9.6 6.4A10.7 10.7 0 0 1 12 6c6.4 0 10 6 10 6a17.3 17.3 0 0 1-3 3.5M6.3 8.1A17.4 17.4 0 0 0 2 12s3.6 6 10 6a11 11 0 0 0 3.9-.7" />
    </svg>
  );
}

export function IconPlus({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconBoard({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 9v11" />
    </svg>
  );
}

export function IconLock({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function IconClose({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconShare({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
    </svg>
  );
}

/** 导出：托盘 + 向下的箭头 */
export function IconDownload({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M12 4v10" />
      <path d="M8 10.5l4 4 4-4" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function IconMove({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M12 4v16M4 12h16" />
      <path d="M12 4l-2.4 2.4M12 4l2.4 2.4M12 20l-2.4-2.4M12 20l2.4-2.4" />
      <path d="M4 12l2.4-2.4M4 12l2.4 2.4M20 12l-2.4-2.4M20 12l-2.4 2.4" />
    </svg>
  );
}

export function IconCopy({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

export function IconAlert({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M12 4l8 14H4L12 4z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconImage({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="M21 16l-5-5-6 6-2-2-5 5" />
    </svg>
  );
}

/**
 * 素材库：沿用 Excalidraw 原生 `LibraryIcon`（tabler book）的几何与描边口径。
 * 原生那颗是 24 网格、stroke-width 2；这里内联同一份 path，只按按钮尺寸缩放，
 * 不再用更细的 1.5 描边，恢复胶囊化之前的外观。
 */
export function IconLibrary({ size = 16 }: IconProps) {
  return (
    <svg
      {...base(size)}
      className="wb-icon"
      style={{ width: size, height: size, strokeWidth: 2 }}
    >
      <path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6v13" />
      <path d="M12 6v13" />
      <path d="M21 6v13" />
    </svg>
  );
}

export function IconPin({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M9.5 3h5l-.9 4.6 3 3.2H7.4l3-3.2L9.5 3z" />
      <path d="M12 10.8V21" />
    </svg>
  );
}

export function IconPinOff({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M9.5 3h5l-.9 4.6 3 3.2H7.4l3-3.2L9.5 3z" />
      <path d="M12 10.8V21" />
      <path d="M4 4l16 16" />
    </svg>
  );
}

/** 归档：带盖的收纳盒 */
export function IconArchive({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
      <path d="M10 12h4" />
    </svg>
  );
}

export function IconRename({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L5.5 17v3z" />
      <path d="M14.5 6.5l3 3" />
    </svg>
  );
}

/** 花形标记：用在「置顶」胶囊上，和首页樱花同属一个造型语言 */
export function IconFlower({ size = 12 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      {/* 12px 下描边花瓣会糊成一团，用实心五瓣剪影 + 白芯，缩到 12px 仍能读出花形 */}
      <g fill="currentColor" stroke="none">
        <circle cx="12" cy="7.4" r="2.8" />
        <circle cx="16.4" cy="10.6" r="2.8" />
        <circle cx="14.7" cy="15.6" r="2.8" />
        <circle cx="9.3" cy="15.6" r="2.8" />
        <circle cx="7.6" cy="10.6" r="2.8" />
      </g>
      <circle cx="12" cy="12" r="1.5" style={{ fill: "var(--paper)" }} stroke="none" />
    </svg>
  );
}

export function IconArrowRight({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconTrash({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M4 7h16M10 4h4M6 7l1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

export function IconRestore({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M4 12a8 8 0 1 0 2.6-5.9" />
      <path d="M4 4v5h5" />
    </svg>
  );
}

export function IconHistory({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2" />
      <path d="M3.5 4.5v4.7h4.7" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

export function IconMore({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconUser({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

/** 退出登录：门框 + 向外的箭头 */
export function IconLogout({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10" />
      <path d="M14.5 8.5 18 12l-3.5 3.5" />
      <path d="M18 12H9" />
    </svg>
  );
}

export function IconCheck({ size = 12 }: IconProps) {
  return (
    <svg {...base(size)} className="wb-icon" style={{ width: size, height: size }}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

