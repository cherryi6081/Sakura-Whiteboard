/**
 * 白板 → 素材册（/library）→ 白板的界面状态快照。
 *
 * 素材册默认开在独立窗口，原画板不卸载，无需快照；只有弹窗被拦截、回退到
 * 同页跳转时 Excalidraw 才会重新挂载、侧栏回到默认收起。离开前按 boardId
 * 把「素材库侧栏是否打开 / 属性面板是否收起」记进 sessionStorage（同一标签页
 * 有效），返回同一块板时消费一次还原；没有快照（直接打开、换板、新标签页）
 * 就走原有默认。
 */
export type BoardUiSnapshot = {
  libraryOpen: boolean;
  inspectorCollapsed: boolean;
};

const KEY_PREFIX = "wb:uiSnapshot:";

const keyOf = (boardId: string) => `${KEY_PREFIX}${boardId}`;

export function saveBoardUiSnapshot(boardId: string, snapshot: BoardUiSnapshot): void {
  try {
    sessionStorage.setItem(keyOf(boardId), JSON.stringify(snapshot));
  } catch {
    /* 隐私模式下写不进去：返回时按默认收起处理 */
  }
}

export function readBoardUiSnapshot(boardId: string): BoardUiSnapshot | null {
  try {
    const raw = sessionStorage.getItem(keyOf(boardId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BoardUiSnapshot> | null;
    if (
      typeof parsed?.libraryOpen !== "boolean" ||
      typeof parsed?.inspectorCollapsed !== "boolean"
    ) {
      return null;
    }
    return {
      libraryOpen: parsed.libraryOpen,
      inspectorCollapsed: parsed.inspectorCollapsed,
    };
  } catch {
    return null;
  }
}

export function clearBoardUiSnapshot(boardId: string): void {
  try {
    sessionStorage.removeItem(keyOf(boardId));
  } catch {
    /* 读不到就无需清理 */
  }
}
