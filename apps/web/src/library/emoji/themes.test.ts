import { readFile } from "node:fs/promises";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { assetOfFileId, assetOfId } from "./themes";
import { loadCatalogTheme } from "./handbookCatalog";

/**
 * 画布元素只记素材 id / fileId。目录包被移除或用户没有重新添加时，
 * 重开画板仍要能从目录里找回静态原图，不能留下灰底破图。
 *
 * 目录按包拆成 `public/catalog/<slug>.json`：测试里把 fetch 指到本地产物，
 * 并预加载被反查的包（运行时由 `assetOfId` 反解 slug 后补拉）。
 */
describe("目录素材反查", () => {
  beforeAll(async () => {
    vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
      const slug = /\/catalog\/([a-z0-9-]+)\.json$/.exec(String(input))?.[1];
      if (!slug) return new Response("", { status: 404 });
      try {
        const text = await readFile(
          new URL(`../../../public/catalog/${slug}.json`, import.meta.url),
          "utf8",
        );
        return new Response(text, { status: 200, headers: { "content-type": "application/json" } });
      } catch {
        return new Response("", { status: 404 });
      }
    });
    await loadCatalogTheme("ribbon-bows");
  });

  it("未添加到内置时仍能按 id 找回历史元素引用的目录素材", () => {
    const asset = assetOfId("sakura.emoji.ribbon-bows.003");
    expect(asset?.file).toBe("handbook/ribbon-bows/003.webp");
  });

  it("未添加到内置时仍能按 fileId 找回历史元素引用的目录素材", () => {
    const asset = assetOfFileId("emoji_sakura_emoji_ribbon-bows_047");
    expect(asset?.file).toBe("handbook/ribbon-bows/047.webp");
  });
});
