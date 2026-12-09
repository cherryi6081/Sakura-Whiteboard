import { describe, expect, it } from "vitest";
import { isRestrictedPath, parseBoardRoute } from "./route";

describe("parseBoardRoute", () => {
  it("只从路径解析 boardId", () => {
    expect(parseBoardRoute("/board/m3_board_001")).toEqual({ kind: "board", boardId: "m3_board_001" });
    expect(parseBoardRoute("/board/m3_board_001/")).toEqual({ kind: "board", boardId: "m3_board_001" });
  });

  it("回收站是独立路由，不落到列表页", () => {
    expect(parseBoardRoute("/boards/trash")).toEqual({ kind: "trash" });
    expect(parseBoardRoute("/boards/trash/")).toEqual({ kind: "trash" });
    expect(parseBoardRoute("/boards")).toEqual({ kind: "boards" });
  });

  it("邀请链接是独立路由，token 不合法则回首页", () => {
    expect(parseBoardRoute("/join/AbCdEfGhIjKlMnOpQrStUvWx")).toEqual({
      kind: "join",
      token: "AbCdEfGhIjKlMnOpQrStUvWx",
    });
    expect(parseBoardRoute("/join/short")).toEqual({ kind: "index" });
  });

  it("登录页回跳：returnTo 优先，旧 next 兼容，站外地址一律丢弃", () => {
    expect(parseBoardRoute("/login", "?returnTo=%2Fboards%2Ftrash")).toEqual({
      kind: "auth",
      mode: "login",
      next: "/boards/trash",
      from: null,
    });
    expect(parseBoardRoute("/register", "?next=%2Fboards%2Ftrash")).toEqual({
      kind: "auth",
      mode: "register",
      next: "/boards/trash",
      from: null,
    });
    // returnTo 非法时回退到 next
    expect(parseBoardRoute("/login", "?returnTo=https%3A%2F%2Fevil.example&next=%2Fboards")).toEqual({
      kind: "auth",
      mode: "login",
      next: "/boards",
      from: null,
    });
    expect(parseBoardRoute("/login", "?returnTo=%2F%2Fevil.example")).toEqual({
      kind: "auth",
      mode: "login",
      next: null,
      from: null,
    });
    expect(parseBoardRoute("/login", "?returnTo=%2Flogin")).toEqual({
      kind: "auth",
      mode: "login",
      next: null,
      from: null,
    });
  });

  it("登录来源只认 from=board，其它值按缺失处理", () => {
    expect(parseBoardRoute("/login", "?next=%2Fboard%2Fabc123456789&from=board")).toEqual({
      kind: "auth",
      mode: "login",
      next: "/board/abc123456789",
      from: "board",
    });
    expect(parseBoardRoute("/register", "?next=%2Fboards&from=home")).toEqual({
      kind: "auth",
      mode: "register",
      next: "/boards",
      from: null,
    });
    expect(parseBoardRoute("/login", "?from=BOARD")).toEqual({
      kind: "auth",
      mode: "login",
      next: null,
      from: null,
    });
    expect(parseBoardRoute("/login", "?from=board%20")).toEqual({
      kind: "auth",
      mode: "login",
      next: null,
      from: null,
    });
  });

  it("素材库是独立路由，from 只接受站内路径", () => {
    expect(parseBoardRoute("/library")).toEqual({ kind: "library", from: null });
    expect(parseBoardRoute("/library/")).toEqual({ kind: "library", from: null });
    expect(parseBoardRoute("/library", "?from=%2Fboard%2Fabc123456789")).toEqual({
      kind: "library",
      from: "/board/abc123456789",
    });
    expect(parseBoardRoute("/library", "?from=https%3A%2F%2Fevil.example")).toEqual({
      kind: "library",
      from: null,
    });
    // 主题总览仍然走原路由，不被 /library 抢走
    expect(parseBoardRoute("/library/downloads")).toEqual({ kind: "library-downloads", from: null });
    // 字体素材页与素材册同级，from 同样只接受站内路径
    expect(parseBoardRoute("/library/fonts")).toEqual({ kind: "library-fonts", from: null });
    expect(parseBoardRoute("/library/fonts/", "?from=%2Fboard%2Fabc123456789")).toEqual({
      kind: "library-fonts",
      from: "/board/abc123456789",
    });
    expect(parseBoardRoute("/library/fonts", "?from=https%3A%2F%2Fevil.example")).toEqual({
      kind: "library-fonts",
      from: null,
    });
  });

  it("受限页判定只认回收站（/boards 保持开放）", () => {
    expect(isRestrictedPath("/boards/trash")).toBe(true);
    expect(isRestrictedPath("/boards/trash/?x=1")).toBe(true);
    expect(isRestrictedPath("/boards")).toBe(false);
    expect(isRestrictedPath("/boards/trashcan")).toBe(false);
    expect(isRestrictedPath("/board/m3_board_001")).toBe(false);
  });

  it("长度/字符集不符时回到首页，不做任何存储回退", () => {    expect(parseBoardRoute("/board/short")).toEqual({ kind: "index" });
    expect(parseBoardRoute("/board/m3 board 001")).toEqual({ kind: "index" });
    expect(parseBoardRoute("/")).toEqual({ kind: "index" });
    // 旧入口仍然只认地址栏里的 board 参数
    expect(parseBoardRoute("/", "?board=m3_board_001")).toEqual({ kind: "spike" });
    expect(parseBoardRoute("/spike", "?board=m3_board_001")).toEqual({ kind: "spike" });
  });
});
