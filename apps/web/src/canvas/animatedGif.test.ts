import { describe, expect, it } from "vitest";
import { canvasFileEntry, filesForStaticRender, getGifSource } from "./animatedGif";

describe("animatedGif 分层注册", () => {
  it("动图注册给画布时换成透明占位，真实字节留给叠加层", () => {
    const entry = canvasFileEntry({
      id: "gif_a",
      mimeType: "image/gif",
      dataURL: "data:image/gif;base64,AAAA",
      created: 1,
    });
    expect(entry.mimeType).toBe("image/png");
    expect(entry.dataURL.startsWith("data:image/png;base64,")).toBe(true);
    expect(entry.dataURL.length).toBeLessThan(200);
    expect(entry.created).toBe(1);
    expect(getGifSource("gif_a")).toEqual({
      mimeType: "image/gif",
      dataURL: "data:image/gif;base64,AAAA",
    });
  });

  it("非动图原样返回，不写注册表", () => {
    const source = { id: "png_a", mimeType: "image/png", dataURL: "data:image/png;base64,CCCC" };
    expect(canvasFileEntry(source)).toBe(source);
    expect(getGifSource("png_a")).toBeNull();
  });

  it("静态导出换回真实动图字节，且不修改原 files 对象", () => {
    canvasFileEntry({ id: "gif_b", mimeType: "image/gif", dataURL: "data:image/gif;base64,BBBB" });
    const files = {
      gif_b: { id: "gif_b", mimeType: "image/png", dataURL: "data:image/png;base64,PLACEHOLDER" },
      png_b: { id: "png_b", mimeType: "image/png", dataURL: "data:image/png;base64,PNG" },
    };

    const out = filesForStaticRender(files);
    expect(out.gif_b.mimeType).toBe("image/gif");
    expect(out.gif_b.dataURL).toBe("data:image/gif;base64,BBBB");
    expect(out.png_b).toBe(files.png_b);
    // 原对象保持画布侧的透明占位
    expect(files.gif_b.mimeType).toBe("image/png");
  });
});
