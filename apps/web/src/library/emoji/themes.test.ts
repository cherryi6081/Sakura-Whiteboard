import { beforeAll, describe, expect, it } from "vitest";
import { assetOfFileId, assetOfId } from "./themes";
import { loadCatalogThemes } from "./handbookCatalog";

/**
 * 画布元素只记素材 id / fileId。目录包被移除或用户没有重新添加时，
 * 重开画板仍要能从完整目录里找回静态原图，不能留下灰底破图。
 */
describe("目录素材反查", () => {
  // 目录按需加载：反查前先确保完整目录已就绪
  beforeAll(async () => {
    await loadCatalogThemes();
  });

  it("未添加到内置时仍能按 id 找回历史元素引用的目录素材", () => {
    const asset = assetOfId("sakura.emoji.ribbon-bows.003");
    expect(asset?.file).toBe("handbook/ribbon-bows/003.webp");
  });

  it("未添加到内置时仍能按 fileId 找回历史元素引用的目录素材", () => {
    const asset = assetOfFileId("emoji_sakura_emoji_ribbon-bows_047");
    expect(asset?.file).toBe("handbook/ribbon-bows/047.png");
  });
});
