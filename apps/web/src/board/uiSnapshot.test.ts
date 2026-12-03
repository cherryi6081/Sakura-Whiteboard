import { beforeEach, describe, expect, it } from "vitest";
import {
  clearBoardUiSnapshot,
  readBoardUiSnapshot,
  saveBoardUiSnapshot,
} from "./uiSnapshot";

/** node 环境没有 sessionStorage，这里给一个最小实现 */
const store = new Map<string, string>();
Object.defineProperty(globalThis, "sessionStorage", {
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  },
  configurable: true,
});

beforeEach(() => store.clear());

describe("白板界面快照", () => {
  it("按 boardId 存取，互不串板", () => {
    saveBoardUiSnapshot("board_aaaaaa", { libraryOpen: true, inspectorCollapsed: true });
    saveBoardUiSnapshot("board_bbbbbb", { libraryOpen: false, inspectorCollapsed: false });
    expect(readBoardUiSnapshot("board_aaaaaa")).toEqual({
      libraryOpen: true,
      inspectorCollapsed: true,
    });
    expect(readBoardUiSnapshot("board_bbbbbb")).toEqual({
      libraryOpen: false,
      inspectorCollapsed: false,
    });
  });

  it("没有或格式不对时返回 null（走默认）", () => {
    expect(readBoardUiSnapshot("board_missing")).toBeNull();
    sessionStorage.setItem("wb:uiSnapshot:board_bad", "{not json");
    expect(readBoardUiSnapshot("board_bad")).toBeNull();
    sessionStorage.setItem(
      "wb:uiSnapshot:board_partial",
      JSON.stringify({ libraryOpen: true }),
    );
    expect(readBoardUiSnapshot("board_partial")).toBeNull();
  });

  it("消费后清理，下次进板回到默认", () => {
    saveBoardUiSnapshot("board_cccccc", { libraryOpen: true, inspectorCollapsed: false });
    clearBoardUiSnapshot("board_cccccc");
    expect(readBoardUiSnapshot("board_cccccc")).toBeNull();
  });
});
