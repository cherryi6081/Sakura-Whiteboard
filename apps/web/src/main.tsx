import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "@excalidraw/excalidraw/index.css";
import "./styles/tokens.css";
import "./styles/ui.css";
import "./styles/pages.css";
import "./styles/excalidraw-theme.css";
import { RequireLogin } from "./auth/RequireLogin";
import { parseBoardRoute } from "./board/route";
import { ThemeClock } from "./theme/ThemeClock";
import { purgeExpiredCache } from "./store/cacheDb";

// M2-C5：启动时清掉 7 天未访问的本地缓存，避免 IndexedDB 永久泄漏
void purgeExpiredCache().catch((err) => console.warn("[cache] 过期清理失败", err));

/**
 * 路由级代码分割：每个页面单独成 chunk，入口只留框架与共用样式。
 * 收益（见 docs/素材册整页加载性能审计.md 第 4 项）：Excalidraw、three.js、
 * 画板列表与素材册目录都不再进首屏，入口原始体积约砍掉一半。
 * 代价：深链首开会多一次 chunk 往返，用 `RouteLoading` 顶住这段空白。
 */
const BoardPage = lazy(() =>
  import("./board/BoardPage").then((mod) => ({ default: mod.BoardPage })),
);
const AuthFlow = lazy(() =>
  import("./auth/AuthFlow").then((mod) => ({ default: mod.AuthFlow })),
);
const ForgotPasswordPage = lazy(() =>
  import("./auth/AccountSecurityPages").then((mod) => ({ default: mod.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import("./auth/AccountSecurityPages").then((mod) => ({ default: mod.ResetPasswordPage })),
);
const VerifyEmailPage = lazy(() =>
  import("./auth/AccountSecurityPages").then((mod) => ({ default: mod.VerifyEmailPage })),
);
const BoardsPage = lazy(() =>
  import("./boards/BoardsPage").then((mod) => ({ default: mod.BoardsPage })),
);
const TrashPage = lazy(() =>
  import("./boards/TrashPage").then((mod) => ({ default: mod.TrashPage })),
);
const JoinSpacePage = lazy(() =>
  import("./boards/JoinSpacePage").then((mod) => ({ default: mod.JoinSpacePage })),
);
const DownloadsPage = lazy(() =>
  import("./library/downloads/DownloadsPage").then((mod) => ({ default: mod.DownloadsPage })),
);
const LibraryPage = lazy(() =>
  import("./library/page/LibraryPage").then((mod) => ({ default: mod.LibraryPage })),
);
const HomePage = lazy(() => import("./home/HomePage").then((mod) => ({ default: mod.HomePage })));
const PhilosophyPage = lazy(() =>
  import("./info/PhilosophyPage").then((mod) => ({ default: mod.PhilosophyPage })),
);
const UsagePage = lazy(() =>
  import("./info/UsagePage").then((mod) => ({ default: mod.UsagePage })),
);
const SpikeApp = lazy(() => import("./spike/SpikeApp").then((mod) => ({ default: mod.SpikeApp })));

/**
 * chunk 未就绪时的占位：只用一个纸色底 + 加载环（样式都在首屏 CSS 里），
 * 不引入额外图片/字体，避免为了 loading 态再付一次往返。
 */
function RouteLoading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      style={{
        position: "fixed",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "var(--bg)",
      }}
    >
      <span className="wb-spinner wb-spinner--dark" aria-hidden />
    </div>
  );
}

// M3：白板身份**只从地址栏**取；这里不读 localStorage/"上次白板"，避免多标签互相抢板。
const route = parseBoardRoute(window.location.pathname, window.location.search);
/** `/library?scope=font` 直接落到「字体素材」分类（画板缺字体提示也走这个入口） */
const libraryScope =
  new URLSearchParams(window.location.search).get("scope") === "font" ? "font" : undefined;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeClock>
      <Suspense fallback={<RouteLoading />}>
        {route.kind === "board" ? (
          <BoardPage boardId={route.boardId} />
        ) : route.kind === "auth" ? (
          <AuthFlow mode={route.mode} next={route.next} from={route.from} />
        ) : route.kind === "forgot-password" ? (
          <ForgotPasswordPage />
        ) : route.kind === "reset-password" ? (
          <ResetPasswordPage token={route.token} />
        ) : route.kind === "verify-email" ? (
          <VerifyEmailPage token={route.token} />
        ) : route.kind === "boards" ? (
          <BoardsPage />
        ) : route.kind === "trash" ? (
          // 回收站是受限页：未登录跳到 /login 并带 returnTo；/boards 仍对游客开放
          <RequireLogin>
            <TrashPage />
          </RequireLogin>
        ) : route.kind === "join" ? (
          <JoinSpacePage token={route.token} />
        ) : route.kind === "philosophy" ? (
          <PhilosophyPage />
        ) : route.kind === "usage" ? (
          <UsagePage />
        ) : route.kind === "library" ? (
          <LibraryPage from={route.from} initialScope={libraryScope} />
        ) : route.kind === "library-fonts" ? (
          <LibraryPage from={route.from} initialScope="font" />
        ) : route.kind === "library-downloads" ? (
          <DownloadsPage from={route.from} />
        ) : route.kind === "spike" ? (
          <SpikeApp />
        ) : (
          <HomePage />
        )}
      </Suspense>
    </ThemeClock>
  </StrictMode>,
);
