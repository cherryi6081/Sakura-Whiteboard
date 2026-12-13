/**
 * 素材册首屏状态聚合加载。
 *
 * 原来素材册一进页并发打 4 个接口（已添加目录项 / 公开包 / 我的包 / 已添加字体），
 * 现在合并成 1 个 `/api/library/bootstrap`，由页面在首帧绘制后触发：
 * 首帧前不再有这几次请求跟入口 JS / CSS 抢带宽，也少 3 次 RTT。
 *
 * 单独接口仍然保留：画板侧栏、登录态切换后的强制刷新走的还是各自的 loader。
 */
import { applyInstalledFonts, loadInstalledFonts } from "./fonts/installedFonts";
import { applyInstalledThemes, loadInstalledThemes } from "./installedCatalog";
import { fetchLibraryBootstrap } from "./libraryBootstrapApi";
import { applyPublishedPacks, loadMyPublishedPacks } from "./publishedPacks";

let inflight: Promise<void> | null = null;
let requestSeq = 0;

export function loadLibraryBootstrap(force = false): Promise<void> {
  if (inflight && !force) return inflight;
  const seq = ++requestSeq;
  inflight = (async () => {
    const result = await fetchLibraryBootstrap();
    if (seq !== requestSeq) return;
    if (!result.ok) {
      // 聚合接口异常时退回各自的单独接口，页面不至于空着
      console.warn("[library] bootstrap 失败，改用单独接口", result.code);
      await Promise.all([loadInstalledThemes(true), loadMyPublishedPacks(true), loadInstalledFonts(true)]);
      return;
    }
    // 顺序有依赖：已添加的目录项里可能包含公开包，先落公开包再落目录项
    applyPublishedPacks(result.data.packs ?? [], result.data.mine ?? []);
    applyInstalledFonts(result.data.fonts);
    await applyInstalledThemes(result.data.themes, () => seq !== requestSeq);
  })().finally(() => {
    if (seq === requestSeq) inflight = null;
  });
  return inflight;
}
