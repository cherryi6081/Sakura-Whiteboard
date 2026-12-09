import { describe, expect, it } from "vitest";
import type { LibraryFont } from "@whiteboard/shared";
import { boardFontFileUrl, withBoardFontUris } from "./boardFontUrls";

const FONT: LibraryFont = {
  slug: "sakura-hand",
  excalidrawId: 10000,
  name: "樱花手写",
  family: "Sakura Hand",
  category: "hand",
  styles: ["Regular"],
  formats: "WOFF2",
  bytes: 1024,
  files: [{ name: "1-abcd.woff2", uri: "/api/library/fonts/sakura-hand/files/1-abcd.woff2" }],
  metrics: { unitsPerEm: 1000, ascender: 800, descender: -200, lineHeight: 1.25 },
};

describe("画板级字体地址", () => {
  it("按 boardId / slug / 文件名生成站内地址并转义路径段", () => {
    expect(boardFontFileUrl("board_1", "sakura-hand", "1-abcd.woff2")).toBe(
      "/api/boards/board_1/fonts/sakura-hand/files/1-abcd.woff2",
    );
    expect(boardFontFileUrl("b/1", "a b", "1 x.woff2")).toBe(
      "/api/boards/b%2F1/fonts/a%20b/files/1%20x.woff2",
    );
  });

  it("只替换文件地址，family / metrics 等渲染信息保持不变", () => {
    const changed = withBoardFontUris(FONT, "board_1");
    expect(changed).not.toBe(FONT);
    expect(changed.family).toBe(FONT.family);
    expect(changed.metrics).toEqual(FONT.metrics);
    expect(changed.files[0]!.uri).toBe(
      "/api/boards/board_1/fonts/sakura-hand/files/1-abcd.woff2",
    );
    // 原条目不被修改：账号字体路径不能被子画板请求污染
    expect(FONT.files[0]!.uri).toBe("/api/library/fonts/sakura-hand/files/1-abcd.woff2");
  });
});
