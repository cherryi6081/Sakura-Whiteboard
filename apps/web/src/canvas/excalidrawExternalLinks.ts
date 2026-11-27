/**
 * Excalidraw 0.18.1 把一部分官方链接写死在组件里：
 * - 主菜单 Socials：GitHub / X / Discord（本项目在 BoardCanvas 里改成自组菜单项，不再使用 Socials）
 * - 帮助弹窗头部：文档 / 博客 / 「发现问题？提交反馈」 / YouTube
 *
 * 帮助弹窗没有可组合的插槽，只能等 portal 挂到 body 后做最小 DOM 兜底：
 * issues 链接换成本项目仓库；没有本项目对应渠道的官方站外链接（文档/博客/YouTube）隐藏。
 */
export const PROJECT_REPO_URL = "https://github.com/cherryi6081/Sakura-Whiteboard";
export const PROJECT_ISSUES_URL = `${PROJECT_REPO_URL}/issues`;

const OFFICIAL_ISSUES_URL = "https://github.com/excalidraw/excalidraw/issues";
/** 没有本项目对应渠道、也不该继续把人引到 Excalidraw 官方的站外入口 */
const OFFICIAL_ONLY_PREFIXES = [
  "https://docs.excalidraw.com",
  "https://plus.excalidraw.com",
  "https://youtube.com/@excalidraw",
];

function patchHelpDialog(root: ParentNode): void {
  const links = root.querySelectorAll<HTMLAnchorElement>(".HelpDialog__header a");
  for (const link of links) {
    const href = link.getAttribute("href") ?? "";
    if (href === OFFICIAL_ISSUES_URL) {
      link.href = PROJECT_ISSUES_URL;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      continue;
    }
    if (OFFICIAL_ONLY_PREFIXES.some((prefix) => href.startsWith(prefix))) {
      // 用 inline style 而不是 hidden：.HelpDialog__btn 自带 display:flex 会盖掉 [hidden]
      link.style.display = "none";
    }
  }
}

/** 库的 ItemLink 固定 rel="noreferrer"，这里补齐 noopener，保持新标签页隔离。 */
function patchMenuLinks(root: ParentNode): void {
  const links = root.querySelectorAll<HTMLAnchorElement>(`a[href="${PROJECT_REPO_URL}"]`);
  for (const link of links) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}

/** 在 body 上观察帮助弹窗/主菜单的挂载；返回清理函数。 */
export function installExcalidrawExternalLinks(): () => void {
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const el = node as Element;
        if (el.matches(".HelpDialog") || el.querySelector(".HelpDialog")) {
          patchHelpDialog(el);
        }
        if (el.matches('[data-testid="dropdown-menu"]') || el.querySelector('[data-testid="dropdown-menu"]')) {
          patchMenuLinks(el);
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  patchHelpDialog(document);
  patchMenuLinks(document);
  return () => observer.disconnect();
}
