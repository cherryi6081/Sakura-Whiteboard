/**
 * 从画板进入素材册 / 素材下载页的窗口策略。
 *
 * 素材册是独立页面：优先开新窗口（或新标签页），原窗口的画板保持不动，
 * 用户在素材册里添加/移除素材后切回画板即可看到。浏览器拦截弹窗时
 * `window.open` 返回 null，由调用方回退到当前页跳转（旧行为）。
 */
export function tryOpenLibraryWindow(href: string): Window | null {
  try {
    const win = window.open(href, "_blank");
    if (!win) return null;
    // 聚焦只是锦上添花：某些环境（弹窗拦截策略、自动化）会抛错，
    // 不能因此把「已成功开窗」误判成失败而回退整页跳转。
    try {
      win.focus();
    } catch {
      /* 忽略 */
    }
    return win;
  } catch {
    return null;
  }
}
