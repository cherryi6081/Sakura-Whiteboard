import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { sceneCoordsToViewportCoords, viewportCoordsToSceneCoords } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI, NormalizedZoomValue } from "@excalidraw/excalidraw/types";
import { AI_DIAGRAM_KIND_LABEL, PUBLIC_BOARD_ID, type ElementOp } from "@whiteboard/shared";
import { BoardCanvas, type BoardCanvasHandle } from "../canvas/BoardCanvas";
import { EditorToolRail } from "../canvas/EditorToolRail";
import type { CollabSnapshot } from "../collab/BoardCollab";
import { GuestBadge, SaveToAccountBanner } from "../auth/GuestBadge";
import { ClaimDialog } from "../auth/ClaimDialog";
import { PublicBoardSaveDialog } from "./PublicBoardSaveDialog";
import { migrateGuestLocalData } from "../auth/claimLocalData";
import {
  clearClaimIntentFromBoard,
  hasUnpromptedClaimIntent,
  markClaimIntentFromBoard,
  markClaimIntentPrompted,
} from "../auth/claimIntent";
import {
  ensurePublicBoardOpen,
  markPublicSaveAsked,
  markPublicSaveLogin,
  settlePublicSaveLogin,
  shouldOfferPublicSave,
} from "../auth/publicBoardSave";
import {
  GUEST_OWNER,
  ownerTag,
  recordRecentBoard,
  setActiveOwner,
  titleOf,
  userOwner,
  type RecentOwner,
} from "../boards/recentBoards";
import { markBoardOpened, removeBoardThumbnail, uploadBoardThumbnail } from "../boards/boardsApi";
import { fetchClaimPreview, request, type ClaimPreview } from "../auth/authApi";
import { captureBoardThumb, peekBoardThumb, scheduleThumbCapture } from "../boards/boardThumb";
import { readBoardThumb } from "../store/cacheDb";
import {
  IconAlert,
  IconBack,
  IconCheck,
  IconComment,
  IconCopy,
  IconDownload,
  IconHistory,
  IconImage,
  IconLibrary,
  IconLock,
  IconShare,
  IconUser,
} from "../ui/icons";
import { UserMark } from "../ui/UserMark";
import { PresencePanel } from "./PresencePanel";
import { PresentationBar, PresentationSetup } from "./PresentationControls";
import {
  clampPresentationZoom,
  collectPresentationFrames,
  orderPresentationFrames,
  planFrameViewport,
  presentationFrameLabel,
  viewportChanged,
} from "./presentationFrames";
import { UiPeriodPill } from "./UiPeriodPill";
import { useThemePeriod } from "../theme/ThemeClock";
import { UI_PERIOD_EXPIRED_EVENT } from "../theme/uiPeriod";
import { ShareDrawer } from "./ShareDrawer";
import { HistoryDrawer } from "./HistoryDrawer";
import { exchangeShareSession, fetchShareSession, type ShareCapability } from "./shareSessionApi";
import { CopyBoardDialog } from "./CopyBoardDialog";
import { CloudLoadDialog } from "./CloudLoadDialog";
import { AiDrawDialog } from "./AiDrawDialog";
import { AiDiagramDialog } from "./AiDiagramDialog";
import { CommentsPanel } from "./CommentsPanel";
import { fetchComments, type BoardComment, type CommentAnchorInput } from "./commentsApi";
import { elementAnchorOffset, hitTestElement, markerScenePosition } from "./commentAnchor";
import { NotificationBell } from "../notifications/NotificationBell";
import {
  fetchEditRequests,
  fetchMyEditRequest,
  requestEditAccess,
  type EditRequest,
} from "./accessRequestApi";
import { createBoardStore, type BoardStore, type BoardStoreSnapshot } from "./createBoardStore";
import { loadBoardScene, type BoardScene } from "./loadScene";
import { measureVisibleCanvas, sceneBounds, useFitViewportOnResize } from "./fitViewport";
import { clearBoardUiSnapshot, readBoardUiSnapshot } from "./uiSnapshot";
import { exportBoard } from "./exportBoard";
import type { ExportFormat } from "./exportPlan";
import {
  downloadExportJobFile,
  exportJobLabel,
  fetchExportJob,
  forgetExportJob,
  readLatestExportJob,
  rememberExportJob,
  type ExportJobView,
} from "./exportJobsApi";
import { resolveBackHref } from "./backTarget";
import { buildCursorLabels } from "./cursorLabels";
import { useImageUpload } from "./useImageUpload";
import { insertEmojiAsset, insertEmojiPack, prepareEmojiUpload } from "../library/emoji/assets";
import { assetOfId, listThemes } from "../library/emoji/themes";
import { TEMPLATES } from "../library/templates";
import { COMPONENTS } from "../library/components";
import { insertTemplates } from "../library/templates/insert";
import { buildPacks } from "../library/page/libraryPageModel";
import { packOfSeed, takeNewBoardSeed, templateOfSeed } from "../boards/newBoardTemplates";
import { fetchAssetAsDataUrl, precheckImageFile, uploadBoardAsset } from "../canvas/assetApi";

/** 右侧属性列宽度（与 CSS 的 --wb-inspector-w 保持一致） */
const INSPECTOR_WIDTH = 272;
/** 库的移动端断点（MQ_MAX_WIDTH_PORTRAIT / MQ_MAX_HEIGHT_LANDSCAPE / MQ_MAX_WIDTH_LANDSCAPE）：
 *  编辑区 <730，或高度 <500 且宽度 <1000 时，库切到 excalidraw--mobile，属性面板整块不渲染 */
const EXCALIDRAW_MOBILE_WIDTH = 730;
const EXCALIDRAW_MOBILE_HEIGHT = 500;
const EXCALIDRAW_MOBILE_LANDSCAPE_WIDTH = 1000;

type SceneElementSummary = {
  id: string;
  type: string;
  version: number;
  versionNonce: number;
  x: number;
  y: number;
  isDeleted: boolean;
};

type BoardTiming = {
  startedAt: number;
  sceneReadyAt?: number;
  cacheLoadMs?: number;
  canvasReadyAt?: number;
  joinedAt?: number;
  syncedAt?: number;
};

type BoardWindow = {
  boardId: string;
  sceneIds: () => string[];
  sceneElements: () => SceneElementSummary[];
  ready: boolean;
  /** C2 起可用：已 flush 的 op 批次，用于验收"拖一次 = 1 条 upsert" */
  opBatches: ElementOp[][];
  lastOps: () => ElementOp[];
  /** C4：协作连接/角色/队列的实时快照 */
  collab: () => CollabSnapshot | null;
  /** v1.1：画布已装载的图片文件 id（= assets.id），用于验收"对端拿到字节" */
  files: () => string[];
  /** v1.1：文件装载详情（mime / dataURL 长度），用于排查破图 */
  fileInfo: () => Array<{ id: string; mime: string; dataUrlLength: number }>;
  /** M3：tabId / guestId / Web Locks 写者 / 失效通知 / presence / 光标 */
  store: () => BoardStoreSnapshot | null;
  tab: () => {
    tabId: string;
    guestId: string;
    supported: boolean;
    regenerated: boolean;
    retiredConnections: number;
    events: BoardStoreSnapshot["tabEvents"];
  } | null;
  writer: () => (BoardStoreSnapshot["writer"] & { idbName?: string }) | null;
  presence: () => NonNullable<CollabSnapshot["presence"]> | null;
  cursors: () => NonNullable<CollabSnapshot["cursors"]>;
  invalidations: () => BoardStoreSnapshot["invalidation"] | null;
  /** M3：运行期重新握手（复制标签检测；返回是否重生成与检测日志） */
  recheckTabIdentity: () => Promise<{
    previous: string | null;
    tabId: string;
    changed: boolean;
    regenerated: boolean;
    events: BoardStoreSnapshot["tabEvents"];
  }> | null;
  /** C5：首帧来源与各阶段耗时（缓存先行验收） */
  sceneSource: () => BoardScene["source"];
  timing: BoardTiming;
  /** C5：IndexedDB 结构/复合键/localStorage 断言 */
  cache: () => ReturnType<BoardStore["cacheInfo"]>;
  syncNow: () => void;
  socketDisconnect: () => void;
  socketConnect: () => void;
  /** 远端光标验收：当前视口（场景坐标 ↔ client 坐标的换算参数） */
  viewport: () => {
    zoom: number;
    scrollX: number;
    scrollY: number;
    offsetLeft: number;
    offsetTop: number;
  } | null;
  /** 远端光标验收：直接设定视口；正常交互路径不调用 */
  setViewport: (view: { zoom?: number; scrollX?: number; scrollY?: number }) => void;
};

declare global {
  interface Window {
    __board?: BoardWindow;
  }
}

/** 协作角色在界面上的中文名，与空间切换器保持同一口径 */
const ROLE_TEXT: Record<string, string> = {
  owner: "所有者",
  editor: "编辑者",
  viewer: "只读",
  unknown: "未知",
};

/** 上传链路要求 dataURL 与元素同帧写入，避免"元素有了但文件没有"的闪烁 */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("读取图片失败"));
    reader.readAsDataURL(blob);
  });
}

export function BoardPage({ boardId }: { boardId: string }) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const bridgeRef = useRef<BoardCanvasHandle | null>(null);
  /** 首帧缩略图每次进板只排一次（画布 API 可能因 StrictMode 重放两次） */
  const thumbScheduledRef = useRef(false);
  /** 当前身份标签（`guest` / `user:<id>`）：身份握手完成前为 null，缩略图读写一律跳过 */
  const ownerTagRef = useRef<string | null>(null);
  /** 编辑后的重拍防抖：连续落笔只在停笔后导出一次 */
  const thumbRefreshTimerRef = useRef<number | null>(null);
  const storeRef = useRef<BoardStore | null>(null);
  /** 光标层覆盖的画布容器：场景坐标换算成 client 坐标后要减掉它的视口偏移 */
  const canvasAreaRef = useRef<HTMLDivElement | null>(null);
  const [canvasBox, setCanvasBox] = useState({ left: 0, top: 0, width: 0, height: 0 });
  /** 本地平移/缩放时强制重渲染光标层：远端光标静止时也要跟着视口走 */
  const [, setViewportTick] = useState(0);
  /** 房间里有远端光标时才订阅视口变化，避免单人编辑时每次平移都重渲染整页 */
  const hasRemoteCursorsRef = useRef(false);
  const [scene, setScene] = useState<BoardScene | null>(null);
  const [storeState, setStoreState] = useState<BoardStoreSnapshot | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(() => readBannerDismissed());
  const [shareOpen, setShareOpen] = useState(false);
  /** 版本历史抽屉：所有能读板的人都能打开，回滚按钮按角色隐藏 */
  const [historyOpen, setHistoryOpen] = useState(false);
  /**
   * 评论 / 批注（0025）：面板、画布点选锚点与锚点浮标。
   * 通知跳转带 `?comment=<id>` 时默认打开面板并高亮对应串。
   */
  const initialCommentId = useMemo(() => new URLSearchParams(window.location.search).get("comment"), []);
  const [commentsOpen, setCommentsOpen] = useState(() => Boolean(initialCommentId));
  const [comments, setComments] = useState<BoardComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentDraftAnchor, setCommentDraftAnchor] = useState<CommentAnchorInput | null>(null);
  const [commentPickMode, setCommentPickMode] = useState(false);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(initialCommentId);
  /** 从通知跳转进来只自动定位一次，之后用户手动缩放 / 平移不再抢视口 */
  const autoLocatedCommentRef = useRef<string | null>(null);
  /** 锚点浮标要跟随元素移动 / 视口平移：低频重渲染一次，重算屏幕坐标 */
  const [, setCommentTick] = useState(0);
  /** 顶栏头像栈是「在线协作者」列表视图的入口；面板本身只展示 presence，不参与分享流程 */
  const [presenceOpen, setPresenceOpen] = useState(false);
  const presenceAnchorRef = useRef<HTMLButtonElement | null>(null);
  const presenceUserCount = storeState?.collab?.presence?.users.length ?? 0;

  // 连接断开 / 名单清空时收起面板，避免入口消失后留下一个悬空弹层
  useEffect(() => {
    if (presenceUserCount === 0) setPresenceOpen(false);
  }, [presenceUserCount]);
  /** 云端载入弹窗（入口在库主菜单「打开…」旁边） */
  const [cloudOpen, setCloudOpen] = useState(false);
  /** 复制到我的空间弹窗（只对非所有者的登录用户开放） */
  const [copyOpen, setCopyOpen] = useState(false);
  /** 我在当前板的编辑申请（刷新后恢复「已申请 / 已批准」状态） */
  const [editRequest, setEditRequest] = useState<EditRequest | null>(null);
  const [applyBusy, setApplyBusy] = useState(false);
  /** 所有者：待处理编辑申请数，显示在分享按钮上的角标 */
  const [pendingEditRequests, setPendingEditRequests] = useState(0);
  /** 画布 API 提到 state：竖工具条要拿它 setActiveTool（ref 变化不会触发重渲染） */
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  /** 当前工具/工具锁/选中数/素材库侧栏开合：驱动竖工具条高亮与顶栏 Library 胶囊的按下态 */
  const [uiState, setUiState] = useState({
    tool: "selection",
    locked: false,
    selected: 0,
    library: false,
    /** 文本/线性元素正在编辑：此时选区为空，但库仍会渲染属性面板 */
    editing: false,
  });
  /**
   * 从素材册/下载页返回时带回的界面快照：只在本次进板首帧应用一次。
   * 有快照时属性面板按快照恢复（否则会先按全局偏好闪一下再被改掉）。
   */
  const [restoredUi] = useState(() => readBoardUiSnapshot(boardId));
  /** 右侧 272 列的折叠：收起后画布回到整宽，偏好写入 localStorage */
  const [inspectorCollapsed, setInspectorCollapsed] = useState(() =>
    restoredUi ? restoredUi.inspectorCollapsed : readInspectorCollapsed(),
  );
  /** 轮询闭包里读最新的折叠态，避免把整个 interval 跟着状态重建 */
  const inspectorCollapsedRef = useRef(inspectorCollapsed);
  inspectorCollapsedRef.current = inspectorCollapsed;
  /** 上一次轮询看到的编辑态元素 id：只在「开始一次新编辑」时展开面板 */
  const editingIdRef = useRef<string | null>(null);
  /** 上一次轮询看到的选区（排序后的 id 串）：换选/增选/空→非空时展开 */
  const selectionKeyRef = useRef("");
  /** 画布上最近一次按下：用于识别「重新点选已选中的元素」这类不改变选区的动作 */
  const canvasPointerRef = useRef(false);

  const toggleInspector = useCallback(() => {
    setInspectorCollapsed((prev) => {
      writeInspectorCollapsed(!prev);
      return !prev;
    });
  }, []);

  /**
   * 素材库是库自带的浮动侧栏：点它以外的地方会被 useOutsideClick 关掉。
   * 右侧属性面板与素材库同屏共存，点属性面板不该连累素材库，
   * 所以给属性面板补上库的豁免标记（它由库渲染，只能在运行时补属性）。
   */
  useEffect(() => {
    const mark = () => {
      const panel = document.querySelector<HTMLElement>(".App-menu__left");
      if (!panel) return;
      panel.setAttribute("data-prevent-outside-click", "true");
      // 属性面板由库渲染，夜间配色作用域用 dataset 标记，只翻这一块岛
      panel.dataset.wbIsland = "1";
    };
    mark();
    const frame = requestAnimationFrame(mark);
    return () => cancelAnimationFrame(frame);
  }, [api, uiState.selected, uiState.library, inspectorCollapsed]);

  // 宽度变化后让库重算画布尺寸（滚轮缩放/元素命中都依赖 viewport 偏移）
  useEffect(() => {
    if (!api) return;
    const frame = requestAnimationFrame(() => {
      api.refresh();
      // 库刷新完 offsetLeft/Top 才是新值，强制重画一次光标层
      setViewportTick((tick) => tick + 1);
    });
    return () => cancelAnimationFrame(frame);
  }, [api, inspectorCollapsed]);

  // 光标层铺满画布容器：容器位置/尺寸变化（属性面板开合、窗口缩放）后重新量一次，
  // 否则场景坐标换算出的 client 坐标会带上容器偏移。
  useEffect(() => {
    const node = canvasAreaRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setCanvasBox((prev) =>
        prev.left === rect.left &&
        prev.top === rect.top &&
        prev.width === rect.width &&
        prev.height === rect.height
          ? prev
          : { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      );
    };
    measure();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [api]);

  // 容器尺寸变化 / 素材库或属性面板开合后，把内容重新 fit 回可视区（空画布、交互中自动跳过）

  // 本地滚轮平移/缩放时，远端光标位置也要按新视口重算（它们可能静止不动）
  useEffect(() => {
    if (!api) return;
    return api.onScrollChange(() => {
      if (hasRemoteCursorsRef.current) setViewportTick((tick) => tick + 1);
    });
  }, [api]);

  /**
   * 接管原生「滚动回到内容」。
   *
   * 原生 `calculateScrollCenter` 有两处问题：
   * - 居中用的是 `appState.width`（整个 `.excalidraw` 的宽度），悬浮在画布右侧的
   *   素材库侧栏（294px）没有被扣掉，内容会偏到可视中心右边；
   * - 内容比视口大（放大后很常见）时会退回 `getClosestElementBounds`，且锚点把
   *   `scrollX/scrollY` 当成 client 坐标传入，算出来的「最近元素」跟当前视口无关，
   *   一点就整块跳向一侧、内容跑出视口。
   *
   * 这里不改库代码：拦住按钮点击，按交互画布的真实可视矩形（右侧扣掉侧栏覆盖）
   * 居中整块内容。用户点按钮会顺带触发侧栏的 outside-click 关闭，所以等两帧、
   * 布局稳定后再量可视区。
   */
  useEffect(() => {
    if (!api) return;
    const centerToContent = () => {
      const rect = measureVisibleCanvas();
      const bounds = sceneBounds(api.getSceneElements());
      if (!rect || !bounds) return;
      const { minX, minY, maxX, maxY } = bounds;

      // 与库一致：client = (scene + scroll) * zoom + offset
      const appState = api.getAppState();
      const scale = appState.zoom.value || 1;
      api.updateScene({
        appState: {
          scrollX:
            (rect.left + rect.width / 2 - appState.offsetLeft) / scale - (minX + maxX) / 2,
          scrollY:
            (rect.top + rect.height / 2 - appState.offsetTop) / scale - (minY + maxY) / 2,
        },
      });
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(".scroll-back-to-content")) return;
      // 原生 handler 会先按 appState.width 居中一次；这里整个接管
      event.preventDefault();
      event.stopPropagation();
      requestAnimationFrame(() => requestAnimationFrame(centerToContent));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [api]);

  /**
   * 画布上的按下算一次「新的选择动作」（点选 / 增选 / 框选 / 拖拽起点）。
   * 只监听交互画布，面板里的输入框、侧栏、弹窗都不会置位，
   * 所以不会干扰正在编辑的属性输入。
   */
  useEffect(() => {
    if (!api) return;
    const canvas = document.querySelector("canvas.excalidraw__canvas.interactive");
    if (!canvas) return;
    const onPointerDown = (event: Event) => {
      if ((event as PointerEvent).button !== 0) return;
      canvasPointerRef.current = true;
    };
    canvas.addEventListener("pointerdown", onPointerDown, true);
    return () => canvas.removeEventListener("pointerdown", onPointerDown, true);
  }, [api]);

  // 库的 onChange 只在场景变化时回调，纯选中/切工具不触发，所以低频率读一次 appState。
  // 只取三个字段做浅比较，值没变就不 setState，避免拖动画布时反复重渲染外壳。
  useEffect(() => {
    if (!api) return;
    let lastKey = "";
    const sync = () => {
      const appState = api.getAppState();

      /*
       * 右侧属性面板自动展开的统一规则：
       * - 选区变化（空→非空 / 换选 / 增选）、画布上的重新点选、进入新的编辑会话，
       *   三类都算「新的活动」；
       * - 只有面板当前是收起态才展开，展开态一律不动，避免打断面板里的输入；
       * - 用户手动收起后，选区没变就不会自己弹回来，必须等到下一次选择/编辑动作。
       */
      const selectionKey = Object.keys(appState.selectedElementIds).sort().join(",");
      const selectionChanged = selectionKey !== selectionKeyRef.current;
      selectionKeyRef.current = selectionKey;

      const editingId = appState.editingTextElement?.id ?? appState.editingLinearElement?.elementId ?? null;
      const editingStarted = editingId !== editingIdRef.current;
      editingIdRef.current = editingId;

      const pointerAction = canvasPointerRef.current;
      canvasPointerRef.current = false;

      if (inspectorCollapsedRef.current) {
        const selectionAction = selectionChanged ? selectionKey !== "" : pointerAction && selectionKey !== "";
        const editingAction = editingStarted && editingId !== null;
        if (selectionAction || editingAction) {
          setInspectorCollapsed(false);
          writeInspectorCollapsed(false);
        }
      }

      const next = {
        tool: appState.activeTool.type,
        locked: appState.activeTool.locked,
        selected: Object.keys(appState.selectedElementIds).length,
        // 文本 / 线性元素编辑中，选中集为空但属性面板仍在（库按 editingTextElement 渲染）
        editing: editingId !== null,
        // default 侧栏有 search / library 两个 tab，只有 library 才算「素材库已打开」
        library:
          appState.openSidebar?.name === "default" &&
          appState.openSidebar?.tab === "library",
      };
      const nextKey = `${next.tool}|${next.locked}|${next.selected}|${next.editing}|${next.library}`;
      if (nextKey === lastKey) return;
      lastKey = nextKey;
      setUiState(next);
    };
    sync();
    const timer = window.setInterval(sync, 150);
    return () => window.clearInterval(timer);
  }, [api]);

  /**
   * 库自带的弹窗（Help、加载确认、导出、清空画布等）大多只留了 Esc / 点遮罩退出，
   * 没有角上的关闭键。这里等弹窗挂载后给每张卡片补一颗统一的圆形关闭键
   * （外观见 pages.css 的 `.wb-dialog-close`，位置见 excalidraw-theme.css 的 `.wb-modal-close`）。
   * 几何与外观同时写进内联样式：弹窗是从库的 portal 里长出来的，样式表万一没命中
   * （如定位父级/选择器上下文变化），按钮会退回文档流落到弹窗底部，内联值是兜底。
   * 点击走 Esc 关闭，Esc 与遮罩点击保持库的原生行为不变。
   */
  useEffect(() => {
    if (!api) return;
    const inject = () => {
      const modal = document.querySelector(".excalidraw-modal-container .Modal__content");
      if (!modal) return;
      const card = modal.querySelector(":scope > .Island") ?? modal;
      if (card.querySelector("[data-wb-dialog-close]")) return;
      // 库自己已经给了关闭键的弹窗（带 .Dialog__close）不重复加
      if (card.querySelector(".Dialog__close")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wb-dialog-close wb-modal-close";
      button.title = "关闭";
      button.setAttribute("aria-label", "关闭");
      button.setAttribute("data-wb-dialog-close", "1");
      button.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>';
      // 兜底只写几何（位置 + 点击区大小），颜色/描边/悬停/焦点环仍交给 `.wb-dialog-close`：
      // 内联属性优先级高于样式表，若把外观也钉死，`:hover` 就再也改不动了。
      Object.assign(button.style, {
        position: "absolute",
        top: "12px",
        right: "12px",
        zIndex: "2",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "32px",
        height: "32px",
        padding: "0",
        boxSizing: "border-box",
        cursor: "pointer",
      });
      // 「加载确认」这类弹窗的开合不走 appState.openDialog，Esc 是库内唯一通用的关闭入口。
      // 库的 Esc 监听挂在 React 事件树上，必须把事件派发到弹窗内部（document 上不会进合成事件），
      // 所以在卡片上派发一次 keydown/keyup，等价用户按 Esc。
      const pressEscape = () => {
        const options = { key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true };
        card.dispatchEvent(new KeyboardEvent("keydown", options));
        card.dispatchEvent(new KeyboardEvent("keyup", options));
      };
      button.addEventListener("click", pressEscape);
      card.append(button);
    };
    inject();
    const observer = new MutationObserver(inject);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [api]);
  /** 标题在身份握手完成后才能按归属读取本机记录，先渲染占位 */
  const [title, setTitle] = useState<string | null>(null);
  /** 服务端板名（join 下发）：拿到后优先于本机记录，顶栏与导出文件名共用 */
  const [serverTitle, setServerTitle] = useState<string | null>(null);
  const displayTitle = serverTitle ?? title ?? "未命名白板";
  const timingRef = useRef<BoardTiming>({ startedAt: performance.now() });

  // 最小只读入口：`?view=1`（也接受 `?readonly=1`），join 时向服务端声明 viewOnly。
  // M5-3：链接 token 只用来换一次 `wb_share` 会话 cookie；之后 REST / WS 都只认 cookie，
  // token 不再出现在请求头、join payload 或地址栏（换取成功后立即清掉 hash）。
  const queryViewOnly = readOnlyQuery();
  const shareSource = readShareToken();
  const shareEndedRef = useRef(takeShareEndedReason());
  const [shareGate, setShareGate] = useState<"checking" | "ready" | "password" | "error">(
    shareEndedRef.current ? "error" : "checking",
  );
  const [shareCaps, setShareCaps] = useState<ShareCapability[] | null>(null);
  const [shareGateError, setShareGateError] = useState<string | null>(
    shareEndedRef.current === "revoked"
      ? "分享链接已被吊销，请联系白板所有者重新分享。"
      : shareEndedRef.current === "changed"
        ? "分享权限已变更，请刷新后重新进入。"
        : null,
  );
  const [sharePasswordBusy, setSharePasswordBusy] = useState(false);
  const [sharePasswordError, setSharePasswordError] = useState<string | null>(null);
  const [sharePassword, setSharePassword] = useState("");
  /** 下游一律传 null：token 不参与任何数据请求，cookie 由浏览器自动携带。 */
  const shareToken: string | null = null;
  /** 首屏读到的 token 只用于换取会话；hash 清掉后仍要能重试密码。 */
  const initialShareTokenRef = useRef(shareSource.token);
  const initialShareLegacyRef = useRef(shareSource.legacy);

  useEffect(() => {
    let alive = true;
    if (shareEndedRef.current) return;
    const token = initialShareTokenRef.current;
    setShareGate("checking");
    if (token) {
      void exchangeShareSession({ boardId, token }).then((res) => {
        if (!alive) return;
        if (res.ok) {
          setShareCaps(res.data.capabilities as ShareCapability[]);
          setShareGate("ready");
          clearShareTokenFromUrl(initialShareLegacyRef.current);
        } else if (res.code === "SHARE_PASSWORD_REQUIRED") {
          setShareGate("password");
        } else {
          setShareGateError(res.message ?? "分享链接无效或已失效");
          setShareGate("error");
        }
      });
    } else {
      // 刷新页面后没有 token：用已有 cookie 恢复能力位；没有会话就按普通访客继续。
      void fetchShareSession(boardId).then((res) => {
        if (!alive) return;
        if (res.ok && res.data.active && res.data.capabilities) {
          setShareCaps(res.data.capabilities as ShareCapability[]);
        }
        setShareGate("ready");
      });
    }
    return () => {
      alive = false;
    };
  }, [boardId]);

  /** 拉整板评论：面板打开、锚点浮标与通知跳转都复用同一份数据。 */
  const loadComments = useCallback(async (silent = false) => {
    if (!silent) setCommentsLoading(true);
    setCommentsError(null);
    const res = await fetchComments(boardId);
    if (!silent) setCommentsLoading(false);
    if (!res.ok) {
      setCommentsError("评论加载失败，请稍后重试。");
      return;
    }
    setComments(res.data.comments);
  }, [boardId]);

  useEffect(() => {
    if (shareGate !== "ready" || !scene) return;
    void loadComments();
    // 其它协作者的评论不实时推送，面板外的浮标也靠这个轮询收敛
    const timer = window.setInterval(() => void loadComments(true), 30_000);
    return () => window.clearInterval(timer);
  }, [shareGate, scene, loadComments]);

  useEffect(() => {
    if (comments.length === 0) return;
    const timer = window.setInterval(() => setCommentTick((tick) => tick + 1), 300);
    return () => window.clearInterval(timer);
  }, [comments.length]);

  const submitSharePassword = useCallback(
    async (password: string) => {
      const token = initialShareTokenRef.current;
      if (!token || sharePasswordBusy) return;
      setSharePasswordBusy(true);
      setSharePasswordError(null);
      const res = await exchangeShareSession({ boardId, token, password });
      setSharePasswordBusy(false);
      if (res.ok) {
        setShareCaps(res.data.capabilities as ShareCapability[]);
        setShareGate("ready");
        clearShareTokenFromUrl(initialShareLegacyRef.current);
        return;
      }
      setSharePasswordError(
        res.code === "INVALID_SHARE_PASSWORD"
          ? "访问密码不正确"
          : res.code === "TOO_MANY_ATTEMPTS"
            ? "尝试太频繁，请 15 分钟后再试"
            : (res.message ?? "进入失败，请重试"),
      );
    },
    [boardId, sharePasswordBusy],
  );
  const collabState = storeState?.collab ?? null;
  const collabRole = collabState?.role ?? "unknown";
  const requestedViewOnly =
    queryViewOnly ||
    (collabState?.viewOnly ?? false) ||
    (collabState?.role ?? "unknown") === "viewer";
  const readonly = requestedViewOnly;
  const isGuest = storeState?.authenticated === false;
  const user = storeState?.user ?? null;
  /**
   * 评论能力：登录成员 / 所有者服务端一律返回全量能力位（shareCaps 为 null）；
   * 分享会话则按 cookie 恢复的 `comment` 决定，只读链接默认具备。
   */
  const canComment = shareCaps ? shareCaps.includes("comment") : true;

  /* ------------------------------------------------------------------
   * 演示模式：Frame 播放 + 观众跟随 + 激光同步
   * ------------------------------------------------------------------ */
  const presentation = collabState?.presentation ?? null;
  const isPresenter = presentation?.isPresenter ?? false;
  const isWatchingPresentation = Boolean(presentation && !presentation.isPresenter);
  const [presentSetupOpen, setPresentSetupOpen] = useState(false);
  const [presentOrder, setPresentOrder] = useState<string[]>([]);
  const [followPresenter, setFollowPresenter] = useState(true);
  const [laserOn, setLaserOn] = useState(false);
  const lastLaserRef = useRef({ x: 0, y: 0 });
  /** 键盘 / 定时器闭包读最新演示状态，避免 viewport 每帧更新导致监听器反复重绑 */
  const presentationRef = useRef(presentation);
  presentationRef.current = presentation;
  const fullscreenRequestedRef = useRef(false);

  /** 画布上的 Frame 列表：随场景 op / 远端同步更新，按位置给出默认播放顺序 */
  const sceneFrames = useMemo(
    () => collectPresentationFrames(apiRef.current?.getSceneElements() ?? []),
    // 场景水位变化（本地提交 / 远端应用 / 初次加载）时重算；光标帧不会触发这里
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [api, collabState?.lastApplySeq, collabState?.submittedOps, scene],
  );

  const fitPresentationFrame = useCallback(
    (frameId: string | null, broadcast: boolean) => {
      const canvasApi = apiRef.current;
      if (!canvasApi) return;
      const frame = sceneFrames.find((item) => item.id === frameId) ?? sceneFrames[0];
      if (!frame) return;
      const rect = measureVisibleCanvas();
      if (!rect) return;
      const appState = canvasApi.getAppState();
      const plan = planFrameViewport({
        frame,
        rect,
        offsetLeft: appState.offsetLeft,
        offsetTop: appState.offsetTop,
      });
      if (!plan) return;
      canvasApi.updateScene({
        appState: {
          zoom: { value: plan.zoom as NormalizedZoomValue },
          scrollX: plan.scrollX,
          scrollY: plan.scrollY,
        },
      });
      canvasApi.refresh();
      if (!broadcast) return;
      window.requestAnimationFrame(() => {
        const current = canvasApi.getAppState();
        storeRef.current?.sendPresentationViewport({
          zoom: current.zoom.value,
          scrollX: current.scrollX,
          scrollY: current.scrollY,
        });
      });
    },
    [sceneFrames],
  );

  const applyPresentationViewport = useCallback(
    (viewport: { zoom: number; scrollX: number; scrollY: number }) => {
      const canvasApi = apiRef.current;
      if (!canvasApi) return;
      const appState = canvasApi.getAppState();
      const next = {
        zoom: clampPresentationZoom(viewport.zoom),
        scrollX: viewport.scrollX,
        scrollY: viewport.scrollY,
      };
      const changed = viewportChanged(
        { zoom: appState.zoom.value, scrollX: appState.scrollX, scrollY: appState.scrollY },
        next,
      );
      if (!changed) {
        return;
      }
      canvasApi.updateScene({
        appState: {
          zoom: { value: next.zoom as NormalizedZoomValue },
          scrollX: next.scrollX,
          scrollY: next.scrollY,
        },
      });
      canvasApi.refresh();
    },
    [],
  );

  // Frame 播放顺序：面板打开期间保持与当前画布上的 Frame 同步（新画 / 删除的自动补齐 / 移除）
  useEffect(() => {
    if (!presentSetupOpen) return;
    setPresentOrder((prev) => {
      const ids = sceneFrames.map((frame) => frame.id);
      const kept = prev.filter((id) => ids.includes(id));
      const missing = ids.filter((id) => !kept.includes(id));
      const next = [...kept, ...missing];
      return next.length === prev.length && next.every((id, index) => id === prev[index]) ? prev : next;
    });
  }, [presentSetupOpen, sceneFrames]);

  // 新一轮演示：重置激光 / 面板；观众默认进入跟随（自己拖动后退出）
  useEffect(() => {
    if (!presentation) {
      setLaserOn(false);
      return;
    }
    setPresentSetupOpen(false);
    setLaserOn(false);
    if (!presentation.isPresenter) setFollowPresenter(true);
    // 只在 startedAt 变化时执行；视口更新不重置跟随开关
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presentation?.startedAt]);

  // 切换 Frame：演示者自动缩放并广播视口；跟随中的观众本地缩放到同一 Frame
  const lastPresentedFrameRef = useRef<string | null>(null);
  useEffect(() => {
    if (!presentation) {
      lastPresentedFrameRef.current = null;
      return;
    }
    const key = `${presentation.startedAt}:${presentation.index}:${presentation.frameId ?? ""}`;
    if (lastPresentedFrameRef.current === key) return;
    lastPresentedFrameRef.current = key;
    if (presentation.isPresenter) {
      fitPresentationFrame(presentation.frameId, true);
    } else if (followPresenter) {
      fitPresentationFrame(presentation.frameId, false);
    }
  }, [
    presentation?.startedAt,
    presentation?.index,
    presentation?.frameId,
    presentation?.isPresenter,
    followPresenter,
    fitPresentationFrame,
  ]);

  // 观众跟随演示者平移 / 缩放
  useEffect(() => {
    if (!presentation || presentation.isPresenter || !followPresenter) return;
    if (!presentation.viewport) return;
    applyPresentationViewport(presentation.viewport);
  }, [
    presentation?.viewportAt,
    presentation?.isPresenter,
    followPresenter,
    applyPresentationViewport,
  ]);

  // 观众从「不跟随」重新打开跟随时，立刻补上最新视角
  useEffect(() => {
    if (!followPresenter || !isWatchingPresentation) return;
    const current = presentationRef.current;
    if (!current) return;
    if (current.viewport) applyPresentationViewport(current.viewport);
    else fitPresentationFrame(current.frameId, false);
  }, [followPresenter, isWatchingPresentation, applyPresentationViewport, fitPresentationFrame]);

  // 演示者的平移 / 缩放实时广播（两端都走场景坐标，各自还原）
  useEffect(() => {
    if (!presentation?.isPresenter || !api) return;
    const unsubscribe = api.onScrollChange(() => {
      const appState = api.getAppState();
      storeRef.current?.sendPresentationViewport({
        zoom: appState.zoom.value,
        scrollX: appState.scrollX,
        scrollY: appState.scrollY,
      });
    });
    return () => unsubscribe?.();
  }, [presentation?.isPresenter, presentation?.startedAt, api]);

  // 观众在画布上拖动 / 滚轮即退出跟随；点演示条本身不算
  useEffect(() => {
    if (!isWatchingPresentation || !followPresenter) return;
    const node = canvasAreaRef.current;
    if (!node) return;
    const exitFollow = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".wb-present-bar")) return;
      setFollowPresenter(false);
    };
    node.addEventListener("pointerdown", exitFollow, true);
    node.addEventListener("wheel", exitFollow, { capture: true, passive: true });
    return () => {
      node.removeEventListener("pointerdown", exitFollow, true);
      node.removeEventListener("wheel", exitFollow, true);
    };
  }, [isWatchingPresentation, followPresenter]);

  // 演示者进入全屏；结束后只退出自己请求过的全屏
  useEffect(() => {
    if (isPresenter) {
      fullscreenRequestedRef.current = true;
      if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => {});
      return;
    }
    if (!fullscreenRequestedRef.current) return;
    fullscreenRequestedRef.current = false;
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
  }, [isPresenter]);

  // 进出全屏会改变画布尺寸，重新拟合当前 Frame，保证「进入即适配」在尺寸稳定后仍成立
  useEffect(() => {
    if (!isPresenter) return;
    const onFullscreenChange = () => {
      const current = presentationRef.current;
      if (current) fitPresentationFrame(current.frameId, true);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [isPresenter, fitPresentationFrame]);

  const goPresentation = useCallback((delta: number) => {
    const current = presentationRef.current;
    if (!current) return;
    const total = current.frameIds.length;
    if (total === 0) return;
    const index = Math.max(0, Math.min(current.index + delta, total - 1));
    if (index === current.index) return;
    storeRef.current?.gotoPresentationFrame(index, current.frameIds[index] ?? null);
  }, []);

  // 键盘：←/→ 或 PageUp/PageDown 翻页，L 切激光，Esc 结束
  useEffect(() => {
    if (!isPresenter) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        storeRef.current?.endPresentation();
        return;
      }
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        goPresentation(1);
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goPresentation(-1);
        return;
      }
      if (event.key.toLowerCase() === "l") {
        event.preventDefault();
        setLaserOn((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isPresenter, goPresentation]);

  // 关闭激光时立刻通知服务端（带最后坐标，服务端只认 active=false）
  useEffect(() => {
    if (!isPresenter || laserOn) return;
    const last = lastLaserRef.current;
    storeRef.current?.sendPresentationLaser(last.x, last.y, false);
  }, [laserOn, isPresenter]);

  const beginPresentation = () => {
    const ordered = orderPresentationFrames(sceneFrames, presentOrder);
    if (ordered.length === 0) return;
    setPresentSetupOpen(false);
    storeRef.current?.startPresentation(ordered.map((frame) => frame.id));
  };

  /** 定位到评论锚点：元素锚点滚到元素并选中；失效 / 点锚点滚到场景坐标。 */
  const locateComment = (comment: BoardComment) => {
    const canvasApi = apiRef.current;
    if (!canvasApi) return;
    if (comment.anchorType === "element" && comment.elementId) {
      const element = canvasApi
        .getSceneElements()
        .find((item) => item.id === comment.elementId && !item.isDeleted);
      if (element) {
        canvasApi.scrollToContent(element, { fitToViewport: true, viewportZoomFactor: 0.6, animate: true });
        canvasApi.updateScene({ appState: { selectedElementIds: { [element.id]: true } } });
        return;
      }
    }
    const rect = measureVisibleCanvas();
    if (!rect) return;
    const appState = canvasApi.getAppState();
    const scale = appState.zoom.value || 1;
    canvasApi.updateScene({
      appState: {
        scrollX: (rect.left + rect.width / 2 - appState.offsetLeft) / scale - comment.anchorX,
        scrollY: (rect.top + rect.height / 2 - appState.offsetTop) / scale - comment.anchorY,
      },
    });
  };

  /** 点选画布：命中元素则挂元素锚点，否则落固定坐标。 */
  const pickCommentAnchor = (event: ReactMouseEvent<HTMLDivElement>) => {
    const canvasApi = apiRef.current;
    if (!canvasApi) return;
    const { x, y } = viewportCoordsToSceneCoords(
      { clientX: event.clientX, clientY: event.clientY },
      canvasApi.getAppState(),
    );
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const elements = canvasApi.getSceneElements();
    const hit = hitTestElement(elements, x, y);
    if (hit) {
      const offset = elementAnchorOffset(hit, x, y);
      setCommentDraftAnchor({
        type: "element",
        elementId: hit.id,
        x: hit.x,
        y: hit.y,
        offsetX: offset.offsetX,
        offsetY: offset.offsetY,
      });
    } else {
      setCommentDraftAnchor({ type: "point", x, y });
    }
    setCommentPickMode(false);
    setCommentsOpen(true);
  };

  // 通知跳转 `?comment=<评论 id>`：回复 id 归到根串，并自动定位一次锚点
  useEffect(() => {
    if (!initialCommentId || comments.length === 0) return;
    if (autoLocatedCommentRef.current === initialCommentId) return;
    const target = comments.find((comment) => comment.id === initialCommentId);
    if (!target) return;
    autoLocatedCommentRef.current = initialCommentId;
    setActiveCommentId(target.rootId);
    const root =
      target.rootId === target.id ? target : comments.find((comment) => comment.id === target.rootId) ?? target;
    locateComment(root);
  }, [comments, initialCommentId]);
  /**
   * 本机记录归属：登录用户用自己的 key，游客用游客 key。
   * 身份握手完成前是 null——此时既不读也不写，避免把已登录白板误记进游客列表。
   */
  const owner = useMemo<RecentOwner | null>(() => {
    if (!storeState?.identityReady) return null;
    return storeState.authenticated && storeState.user
      ? userOwner(storeState.user.id)
      : GUEST_OWNER;
  }, [storeState?.identityReady, storeState?.authenticated, storeState?.user?.id]);

  /** 只有登录且非只读才展示上传入口；服务端还会独立校验一次（Q5） */
  const canUpload = !readonly && !isGuest && Boolean(user);

  /**
   * 云端载入：游客没有服务端空间列表（接口 401），只读成员不能覆盖画布，
   * 这两种情况下主菜单里不出现入口。
   */
  const canCloudLoad = !readonly && !isGuest && Boolean(user);
  /** 当前空间：团队空间从 `?from=/boards?space=…` 带入；否则按个人空间查询 */
  const cloudSpaceId = useMemo(readSpaceQuery, []);

  // 库在编辑区低于移动端断点时会整块不渲染属性面板；此时整个属性槽（含关闭键）一起收掉，
  // 避免出现「面板被遮挡、只剩一个孤立关闭键」的状态。
  const inspectorUnavailable =
    canvasBox.width > 0 &&
    (canvasBox.width < EXCALIDRAW_MOBILE_WIDTH ||
      (canvasBox.height < EXCALIDRAW_MOBILE_HEIGHT &&
        canvasBox.width < EXCALIDRAW_MOBILE_LANDSCAPE_WIDTH));
  const inspectorVisible = !readonly && !inspectorCollapsed && !inspectorUnavailable;

  // 停靠会把编辑区压到库的移动端断点以下，属性面板随之整块不渲染；
  // 窄屏改走「全宽画布 + 面板浮层」，阈值按库的同一个断点反推。
  const narrowInspector =
    inspectorVisible &&
    (canvasBox.width - INSPECTOR_WIDTH < EXCALIDRAW_MOBILE_WIDTH ||
      (canvasBox.height < EXCALIDRAW_MOBILE_HEIGHT &&
        canvasBox.width - INSPECTOR_WIDTH < EXCALIDRAW_MOBILE_LANDSCAPE_WIDTH));

  // 容器尺寸变化 / 属性面板开合 / 窄屏浮层切换后，把内容重新 fit 回可视区（空画布、交互中自动跳过）。
  // 素材库不进 layoutKey：按约定「盖住就让它盖住」，开关素材库不触发任何 zoom 变化。
  // 演示期间视口由演示者驱动（Frame 拟合 / 跟随），禁用容器尺寸自动 fit，避免两边抢视口。
  useFitViewportOnResize(api, canvasAreaRef, `${inspectorVisible}|${narrowInspector}`, !presentation);

  const pickerRef = useRef<HTMLInputElement | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notify = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  /** 覆盖后的有效时辰：顶栏胶囊与本页画布读同一份，和首页真实时辰分开 */
  const uiPeriod = useThemePeriod();

  // 手动覆盖到期时 ThemeClock 已回自动，这里补一条一次性提示
  useEffect(() => {
    const onExpired = (event: Event) => {
      const label = (event as CustomEvent<{ label?: string }>).detail?.label;
      notify(label ? `已在 ${label} 恢复自动时辰` : "已恢复自动时辰");
    };
    window.addEventListener(UI_PERIOD_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(UI_PERIOD_EXPIRED_EVENT, onExpired);
  }, [notify]);

  /**
   * 公共临时板「本次打开」：每次重新进入都换一个 openId；登录回跳沿用同一个。
   * 登录前画布非空才算一次待保存；空画布不问。
   */
  const isPublicBoard = boardId === PUBLIC_BOARD_ID;
  const [publicOpenReady, setPublicOpenReady] = useState(!isPublicBoard);
  const [publicSavePending, setPublicSavePending] = useState(false);
  const [publicSaveOpen, setPublicSaveOpen] = useState(false);

  useEffect(() => {
    if (!isPublicBoard) {
      setPublicOpenReady(true);
      return;
    }
    const opened = ensurePublicBoardOpen(boardId);
    setPublicSavePending(opened.pending);
    setPublicOpenReady(true);
  }, [boardId, isPublicBoard]);

  useEffect(() => {
    if (!isPublicBoard || !publicOpenReady || !publicSavePending) return;
    if (storeState?.authenticated !== true) return;
    if (shouldOfferPublicSave(boardId)) {
      markPublicSaveAsked(boardId);
      setPublicSaveOpen(true);
      return;
    }
    // 发起登录时画布还是空的：本次不问，但也不锁定这次打开。
    settlePublicSaveLogin(boardId);
  }, [isPublicBoard, publicOpenReady, publicSavePending, storeState?.authenticated, boardId]);

  const beginBoardLogin = () => {
    markClaimIntentFromBoard();
    if (isPublicBoard) markPublicSaveLogin(boardId, (scene?.elements.length ?? 0) > 0);
  };

  /**
   * OAuth 登录回调落到白板页：没有经过 AuthFlow，所以在这里补一次认领入口。
   * 只认「白板页发起」且密码登录弹窗还没消费过的意图；首页 OAuth 没有标记，不弹。
   * 公共板有待保存的当前板时让位给「保存当前板」，避免两个弹窗连弹。
   */
  const [claimPreview, setClaimPreview] = useState<ClaimPreview | null>(null);
  const claimIntentCheckedRef = useRef(false);
  useEffect(() => {
    if (claimIntentCheckedRef.current) return;
    if (!publicOpenReady) return;
    if (isPublicBoard && publicSavePending) return;
    if (!storeState?.authenticated) return;
    if (!hasUnpromptedClaimIntent()) return;
    claimIntentCheckedRef.current = true;
    void (async () => {
      const res = await fetchClaimPreview();
      if (res.ok && res.data.count > 0 && res.data.guestActive !== false) {
        markClaimIntentPrompted();
        setClaimPreview(res.data);
        return;
      }
      if (res.ok) clearClaimIntentFromBoard();
    })();
  }, [storeState?.authenticated, publicOpenReady, isPublicBoard, publicSavePending]);

  useEffect(
    () => () => {
      if (noticeTimerRef.current !== null) clearTimeout(noticeTimerRef.current);
    },
    [],
  );

  /**
   * 编辑权限申请：
   * - viewer 刷新/换端后恢复自己的申请状态（pending / approved / rejected）；
   * - owner 拉一次待处理数量，作为分享按钮角标；抽屉里处理完会回写同一个计数。
   */
  useEffect(() => {
    if (!user || collabRole !== "viewer") {
      setEditRequest(null);
      return;
    }
    let alive = true;
    void fetchMyEditRequest(boardId, shareToken).then((res) => {
      if (alive && res.ok) setEditRequest(res.data.request);
    });
    return () => {
      alive = false;
    };
  }, [boardId, collabRole, shareToken, user?.id]);

  useEffect(() => {
    if (collabRole !== "owner") {
      setPendingEditRequests(0);
      return;
    }
    let alive = true;
    void fetchEditRequests(boardId).then((res) => {
      if (alive && res.ok) setPendingEditRequests(res.data.requests.length);
    });
    return () => {
      alive = false;
    };
  }, [boardId, collabRole]);

  /** 只读访客向前所有者申请可写权限；重复点击复用同一条 pending 记录。 */
  const applyForEdit = async () => {
    if (applyBusy) return;
    setApplyBusy(true);
    const res = await requestEditAccess(boardId, shareToken);
    setApplyBusy(false);
    if (!res.ok) {
      notify(
        res.status === 401
          ? "登录后才能申请编辑权限"
          : res.code === "SPACE_ROLE_GOVERNS"
            ? "你在这个空间里是只读成员，请联系空间所有者调整角色"
            : res.code === "ALREADY_HAS_EDIT"
              ? "你已经有编辑权限了"
              : `申请失败（${res.code}）`,
      );
      return;
    }
    setEditRequest(res.data.request);
    notify("已提交编辑权限申请，等待所有者批准");
  };

  /**
   * 导出（§13.3）：顶栏下拉，PNG / SVG 纯客户端生成；PDF / PPTX 交服务端。
   * 多 Frame 可按 Frame 分页；大板超过单张 24MP 时自动改走异步分块任务。
   * 只要当前页面能打开这块板（有读权限且具备 export 能力位）即可导出。
   */
  const [exportOpen, setExportOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  /** 透明背景只影响 PNG / SVG，默认关闭即保持原来的白底 */
  const [exportTransparent, setExportTransparent] = useState(false);
  /** 服务端像素闸门命中后的可操作提示：改用 1 倍重试，或取消 */
  const [exportPixelLimit, setExportPixelLimit] = useState<{ message: string } | null>(null);
  /** 异步导出任务：提交后可离开页面，回来继续轮询/下载 */
  const [exportJob, setExportJob] = useState<ExportJobView | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const exportJobTimerRef = useRef<number | null>(null);
  const exportJobAutoRef = useRef<string | null>(null);

  function stopExportJobTimer() {
    if (exportJobTimerRef.current !== null) {
      window.clearTimeout(exportJobTimerRef.current);
      exportJobTimerRef.current = null;
    }
  }

  async function finishExportJob(job: ExportJobView, autoDownload: boolean) {
    if (autoDownload) {
      const ok = await downloadExportJobFile(boardId, job);
      if (ok) {
        forgetExportJob(boardId, job.id);
        setExportJob(null);
        const pages = job.pageCount > 0 ? `（${job.pageCount} 页）` : "";
        notify(`已导出 ${job.format.toUpperCase()}${pages}：${job.fileName}`);
        return;
      }
      notify("导出完成，但下载失败，请点任务卡片里的「下载」重试");
    }
    rememberExportJob(boardId, job);
    setExportJob(job);
  }

  async function pollExportJob(jobId: string) {
    const result = await fetchExportJob(boardId, jobId);
    if (!result.ok) {
      if (result.status === 404 || result.status === 403) {
        forgetExportJob(boardId, jobId);
        setExportJob((current) => (current?.id === jobId ? null : current));
      }
      return;
    }

    const job = result.job;
    rememberExportJob(boardId, job);
    setExportJob(job);

    if (job.status === "queued" || job.status === "running") {
      stopExportJobTimer();
      exportJobTimerRef.current = window.setTimeout(() => {
        void pollExportJob(jobId);
      }, 1500);
      return;
    }

    stopExportJobTimer();
    if (job.status === "succeeded" && exportJobAutoRef.current === jobId) {
      exportJobAutoRef.current = null;
      await finishExportJob(job, true);
    }
  }

  // 回到板内：恢复上次未取走的任务，继续显示进度或下载入口。
  useEffect(() => {
    const latest = readLatestExportJob(boardId);
    if (latest) {
      setExportJob(latest);
      if (latest.status === "queued" || latest.status === "running") {
        void pollExportJob(latest.id);
      }
    }
    return () => stopExportJobTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  useEffect(() => {
    if (!exportOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (exportRef.current?.contains(event.target as Node)) return;
      setExportOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExportOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [exportOpen]);

  const runExport = useCallback(
    async (
      format: ExportFormat,
      overrides: { pdfScale?: number; scope?: "canvas" | "frames" } = {},
    ) => {
      if (exportBusy || !api) return;
      // PDF / PPTX 走服务端，受 export 能力位约束；PNG / SVG 是纯客户端渲染，无法在服务端阻止。
      if ((format === "pdf" || format === "pptx") && shareCaps && !shareCaps.includes("export")) {
        notify("当前分享链接不允许导出 PDF / PPTX，可改用 PNG / SVG");
        return;
      }
      setExportBusy(true);
      const result = await exportBoard(api, displayTitle, format, {
        shareToken,
        background: exportTransparent ? "transparent" : "white",
        boardId,
        pdfScale: overrides.pdfScale,
        scope: overrides.scope,
      });
      setExportBusy(false);
      setExportOpen(false);
      if (result.status === "empty") {
        notify("画布还是空的，先画点什么再导出");
        return;
      }
      if (result.status === "failed") {
        notify(result.message ?? "导出没成功，请稍后再试");
        return;
      }
      if (result.status === "rate_limited") {
        notify(`导出太频繁，请 ${result.retryAfterSeconds} 秒后再试`);
        return;
      }
      if (result.status === "pixel_limit") {
        // 已经降到 1 倍仍超限：说明画布本身太大，给缩小画布的提示
        if (overrides.pdfScale === 1) {
          notify("1 倍导出仍超出像素上限，请缩小画布范围后再试");
          return;
        }
        setExportPixelLimit({ message: result.message });
        return;
      }
      if (result.status === "queued") {
        rememberExportJob(boardId, result.job);
        setExportJob(result.job);
        exportJobAutoRef.current = result.job.id;
        stopExportJobTimer();
        exportJobTimerRef.current = window.setTimeout(() => {
          void pollExportJob(result.job.id);
        }, 800);
        notify(`已提交导出任务（${result.job.pageCount} 页），完成后自动下载`);
        return;
      }
      notify(
        result.missingImages > 0
          ? `已导出 ${format.toUpperCase()}，但有 ${result.missingImages} 张图片未加载，可能缺图`
          : `已导出 ${format.toUpperCase()}：${result.fileName}`,
      );
    },
    [api, boardId, displayTitle, exportBusy, exportTransparent, notify, shareCaps, shareToken],
  );

  const downloadExportJob = useCallback(
    async (job: ExportJobView) => {
      const ok = await downloadExportJobFile(boardId, job);
      if (!ok) {
        notify("下载失败，请稍后重试");
        return;
      }
      forgetExportJob(boardId, job.id);
      setExportJob((current) => (current?.id === job.id ? null : current));
      const pages = job.pageCount > 0 ? `（${job.pageCount} 页）` : "";
      notify(`已导出 ${job.format.toUpperCase()}${pages}：${job.fileName}`);
    },
    [boardId, notify],
  );

  const dismissExportJob = useCallback(() => {
    if (!exportJob) return;
    stopExportJobTimer();
    exportJobAutoRef.current = null;
    forgetExportJob(boardId, exportJob.id);
    setExportJob(null);
  }, [boardId, exportJob]);

  // 被所有者移出：只提示一次；画布已由协作层转成只读并停止重连
  const memberRemovedNotified = useRef(false);
  useEffect(() => {
    if (!collabState?.memberRemoved || memberRemovedNotified.current) return;
    memberRemovedNotified.current = true;
    notify(
      collabState.memberRemovedScope === "space"
        ? "你已被移出该空间，当前为只读"
        : "你已被移出该白板，当前为只读",
    );
  }, [collabState?.memberRemoved, collabState?.memberRemovedScope, notify]);

  // 老链接兼容一个版本：`?share=` 仍可读，但离开 query 是既定方向，给一次提示
  const legacyShareNotified = useRef(false);
  useEffect(() => {
    if (!initialShareLegacyRef.current || legacyShareNotified.current) return;
    legacyShareNotified.current = true;
    notify("分享链接已升级为 #share= 形式，请向所有者索取新链接；旧链接将在下个版本停用");
  }, [notify]);

  /**
   * 白板级成员管理（仅 owner）：右键在线头像 → 改角色 / 移出。
   * 空间成员不在 `board_members` 里，服务端会回 404，这里提示去空间设置调整。
   */
  const [memberMenu, setMemberMenu] = useState<{
    userId: string;
    displayName: string;
    left: number;
    top: number;
  } | null>(null);

  const openMemberMenu = (event: ReactMouseEvent, identity: string, displayName: string) => {
    if ((collabState?.role ?? "unknown") !== "owner") return;
    if (!identity.startsWith("user:")) return;
    // 自己（所有者）不能把自己移出/降权
    if (identity === collabState?.identity) return;
    event.preventDefault();
    setMemberMenu({
      userId: identity.slice("user:".length),
      displayName,
      left: Math.min(event.clientX, window.innerWidth - 200),
      top: Math.min(event.clientY, window.innerHeight - 160),
    });
  };

  const mutateMember = async (userId: string, action: "editor" | "viewer" | "remove") => {
    setMemberMenu(null);
    const url = `/api/boards/${boardId}/members/${encodeURIComponent(userId)}`;
    const res =
      action === "remove"
        ? await request<null>(url, { method: "DELETE" })
        : await request<{ role: string }>(url, { method: "PATCH", body: JSON.stringify({ role: action }) });
    if (!res.ok) {
      notify(
        res.status === 404
          ? "该协作者由空间权限管理，请到空间设置中调整"
          : `操作失败（${res.code}）`,
      );
      return;
    }
    notify(action === "remove" ? "已移出该协作者" : action === "viewer" ? "已设为只读" : "已设为可编辑");
  };


  const uploads = useImageUpload({
    boardId,
    shareToken,
    canUpload,
    blockedMessage: readonly ? "只读白板上不能上传图片" : "登录后才能上传图片",
    onBlocked: notify,
    onUploaded: (asset, dataUrl, point) => {
      bridgeRef.current?.insertImage(asset, dataUrl, point);
    },
  });

  /** AI 绘图面板：入口在左侧「更多工具 · AI 绘图」 */
  const [aiDrawOpen, setAiDrawOpen] = useState(false);
  /** AI 可编辑图表面板：入口在左侧「更多工具 · AI 图表」，与位图生成分开 */
  const [aiDiagramOpen, setAiDiagramOpen] = useState(false);

  /** 表情包插入复用普通图片的上传链路：只有登录且可编辑时才会被调用 */
  const uploadEmojiImage = useCallback(
    async (
      file: File,
      point: { clientX: number; clientY: number } | null,
      size?: { width: number; height: number },
    ): Promise<boolean> => {
      if (!canUpload) return false;
      const precheck = precheckImageFile(file);
      if ("error" in precheck) {
        notify(precheck.error);
        return false;
      }
      try {
        const dataUrl = await blobToDataUrl(file);
        const { asset } = await uploadBoardAsset({
          boardId,
          blob: file,
          mime: precheck.mime,
          shareToken,
        });
        bridgeRef.current?.insertImage(asset, dataUrl, point, size);
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : "表情包上传失败，请重试");
        return false;
      }
    },
    [boardId, canUpload, notify, shareToken],
  );

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem(BANNER_KEY, "1");
    } catch {
      /* sessionStorage 不可用时仅本次生效 */
    }
  };

  useEffect(() => {
    if (shareGate !== "ready") return;
    let alive = true;
    thumbScheduledRef.current = false;
    setScene(null);
    setStoreState(null);
    void loadBoardScene(boardId, {
      // M3：冷启动快照只有 Web Locks 写者才落盘
      canWriteCache: () => storeRef.current?.snapshot().writer.isWriter ?? false,
      shareToken,
    }).then((loaded) => {
      if (!alive) return;
      const timing = timingRef.current;
      timing.cacheLoadMs = loaded.loadMs;
      timing.sceneReadyAt = performance.now();
      setScene(loaded);
    });
    return () => {
      alive = false;
    };
  }, [boardId, shareGate]);

  /**
   * 首帧缩略图：画布就绪与身份握手谁先完成不确定，两边都调一次，内部只放行一次。
   * 身份未知时直接跳过，绝不用错归属的 key 写图。
   */
  const captureFirstFrame = useCallback(() => {
    const api = apiRef.current;
    const tag = ownerTagRef.current;
    if (!api || !tag || thumbScheduledRef.current) return;
    thumbScheduledRef.current = true;
    scheduleThumbCapture(api, tag, boardId);
  }, [boardId]);

  // 身份就绪后：记下本页归属，按归属取标题，并补拍首帧缩略图（画布可能先于握手就绪）
  useEffect(() => {
    if (!owner) return;
    ownerTagRef.current = ownerTag(owner);
    setActiveOwner(owner);
    setTitle(titleOf(boardId, owner) ?? "未命名白板");
    captureFirstFrame();
  }, [boardId, owner, captureFirstFrame]);

  // 服务端板名优先：join 成功后不论 owner / 成员 / 分享链接 / 游客都能拿到，
  // 本机「最近打开」的标题只作握手完成前的兜底，避免两处来源打架。
  useEffect(() => {
    if (collabState?.boardTitle) setServerTitle(collabState.boardTitle);
  }, [collabState?.boardTitle]);

  // 标题解析完成后才写回本机记录，避免占位标题覆盖已存的自定义名。
  // 服务端板名已到时以它为准（本机记录随之收敛到同一来源）。
  // 游客侧只有一块固定 id 的公共板，不再累积「最近打开」；缩略图仍按身份落 IndexedDB。
  useEffect(() => {
    const resolved = serverTitle ?? title;
    if (!owner || resolved === null) return;
    if (owner.kind === "guest") return;
    recordRecentBoard({ id: boardId, title: resolved }, owner);
  }, [boardId, owner, serverTitle, title]);

  useEffect(() => {
    // 打开次数：历史统计字段，容量与淘汰已下线，不再参与任何排序
    markBoardOpened(boardId);
  }, [boardId]);

  // 先让缓存/快照内容渲染出来，再创建 per-tab/per-board store（内部先做 tabId 握手，再连 Socket）
  useEffect(() => {
    const store = createBoardStore({
      boardId,
      viewOnly: queryViewOnly,
      shareToken,
      getBridge: () => bridgeRef.current,
      onChange: (snapshot) => {
        const timing = timingRef.current;
        if (snapshot.collab?.joined && timing.joinedAt === undefined) timing.joinedAt = performance.now();
        if (snapshot.collab?.synced && timing.syncedAt === undefined) timing.syncedAt = performance.now();
        setStoreState(snapshot);
      },
    });
    storeRef.current = store;
    store.start();
    return () => {
      store.stop();
      storeRef.current = null;
    };
  }, [boardId, queryViewOnly, shareToken]);

  /**
   * 编辑后重拍缩略图：本地改动落盘成 op 后防抖一次再导出。
   * 只拍首帧的话，用户画的这一笔永远进不了卡片——下次进板拍到的才是上次的内容，
   * 列表里就总是"上次进入前"的旧图。
   */
  const refreshThumbSoon = useCallback(() => {
    if (thumbRefreshTimerRef.current !== null) window.clearTimeout(thumbRefreshTimerRef.current);
    thumbRefreshTimerRef.current = window.setTimeout(() => {
      thumbRefreshTimerRef.current = null;
      const api = apiRef.current;
      const tag = ownerTagRef.current;
      if (api && tag) scheduleThumbCapture(api, tag, boardId, { fast: true });
    }, 50);
  }, [boardId]);

  useEffect(
    () => () => {
      if (thumbRefreshTimerRef.current !== null) {
        window.clearTimeout(thumbRefreshTimerRef.current);
        thumbRefreshTimerRef.current = null;
      }
    },
    [],
  );

  /**
   * 离板时把本机缩略图上传到服务端一次（覆盖旧副本），换设备/换浏览器也能看到卡片图。
   *
   * 游客与只读观众不上传：前者没有服务端账号，后者没有写权限；失败静默，
   * 列表页仍能回退到本机 IndexedDB 的副本。
   */
  const flushThumbUpload = useCallback(
    async (tag: string): Promise<void> => {
      if (!tag.startsWith("user:")) return;
      if (storeRef.current?.snapshot().collab?.role === "viewer") return;
      // 画面已清空：服务端那份旧缩略图必须一起删掉，否则列表仍优先展示它
      if (apiRef.current?.getSceneElements().every((el) => el.isDeleted)) {
        await removeBoardThumbnail(boardId);
        return;
      }
      const record = await readBoardThumb(tag, boardId).catch(() => null);
      if (!record || !(record.blob instanceof Blob) || record.blob.size === 0) return;
      await uploadBoardThumbnail(boardId, record.blob);
    },
    [boardId],
  );

  /** 已经有 Blob 时的直传（pagehide 用）：不 await 任何异步前置，fetch 在事件里同步发出。 */
  const flushThumbBlob = useCallback(
    async (tag: string, blob: Blob): Promise<void> => {
      if (!tag.startsWith("user:")) return;
      if (storeRef.current?.snapshot().collab?.role === "viewer") return;
      // 清空后内存里可能还留着清空前的 Blob（pagehide 同步路径）：不能再上传它
      if (apiRef.current?.getSceneElements().every((el) => el.isDeleted)) {
        removeBoardThumbnail(boardId);
        return;
      }
      if (!(blob instanceof Blob) || blob.size === 0) return;
      await uploadBoardThumbnail(boardId, blob);
    },
    [boardId],
  );

  // 页面隐藏/离开（点返回、切标签、刷新）再兜一次：导出是异步的，尽力而为，
  // 正常路径由 refreshThumbSoon 的防抖保证已经写完。
  useEffect(() => {
    const flush = () => {
      const api = apiRef.current;
      const tag = ownerTagRef.current;
      if (!api || !tag) return;
      // 卸载阶段 IndexedDB 读取会被打断：内存里有现成 Blob 就立刻发 keepalive 请求；
      // 没有才退回「异步拍摄 → 读盘 → 上传」的尽力而为路径。
      const cached = peekBoardThumb(tag, boardId);
      if (cached) {
        void flushThumbBlob(tag, cached);
        return;
      }
      void captureBoardThumb(api, tag, boardId).then(() => flushThumbUpload(tag));
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [boardId, flushThumbUpload, flushThumbBlob]);

  /**
   * 返回列表前把最新画面写进缩略图再跳转。
   * 只靠编辑后的防抖重拍时，画完立刻点返回会在导出完成前卸载页面，列表还是旧图；
   * 这里等一次拍摄（内容没变时只是一次指纹比对），再走原来的整页导航。
   */
  const leavingRef = useRef(false);
  /**
   * 返回到进入本板时的上一级页面：`?from` → 同源 referrer → `/boards`。
   * 团队空间列表带 `?space=` 进板时会被完整带回；分享链接/直接打开回 `/boards`。
   */
  const backHref = resolveBackHref({
    search: window.location.search,
    referrer: document.referrer,
    origin: window.location.origin,
  });
  const handleBack = async (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const api = apiRef.current;
    if (!api || leavingRef.current) return;
    event.preventDefault();
    leavingRef.current = true;
    const tag = ownerTagRef.current;
    try {
      if (tag) {
        await captureBoardThumb(api, tag, boardId);
        // 上传是尽力而为：网络慢时最多等 1.5s，不能因为缩略图卡住「返回」
        await Promise.race([
          flushThumbUpload(tag),
          new Promise((resolve) => window.setTimeout(resolve, 1500)),
        ]);
      }
    } finally {
      // 用 replace 而不是 push：返回是"上移一层"，不该在历史里再留一条白板页，
      // 否则返回列表后再按浏览器后退键会又回到白板，与页面内返回的行为不一致。
      window.location.replace(backHref);
    }
  };

  useEffect(() => {
    const hook: BoardWindow = {
      boardId,
      ready: false,
      sceneIds: () => apiRef.current?.getSceneElements().map((el) => el.id) ?? [],
      sceneElements: () =>
        apiRef.current?.getSceneElements().map((el) => ({
          id: el.id,
          type: el.type,
          version: el.version,
          versionNonce: el.versionNonce,
          x: el.x,
          y: el.y,
          isDeleted: el.isDeleted,
          fileId: (el as { fileId?: string }).fileId ?? null,
          status: (el as { status?: string }).status ?? null,
        })) ?? [],
      opBatches: [],
      lastOps: () => hook.opBatches[hook.opBatches.length - 1] ?? [],
      collab: () => storeRef.current?.snapshot().collab ?? null,
      files: () => Object.keys(apiRef.current?.getFiles() ?? {}),
      fileInfo: () =>
        Object.values(apiRef.current?.getFiles() ?? {}).map((file) => ({
          id: file.id,
          mime: file.mimeType,
          dataUrlLength: file.dataURL?.length ?? 0,
        })),
      store: () => storeRef.current?.snapshot() ?? null,
      tab: () => {
        const snap = storeRef.current?.snapshot();
        if (!snap) return null;
        return {
          tabId: snap.tabId,
          guestId: snap.guestId,
          supported: snap.tabSupported,
          regenerated: snap.tabRegenerated,
          retiredConnections: snap.retiredConnections,
          events: snap.tabEvents,
        };
      },
      writer: () => storeRef.current?.snapshot().writer ?? null,
      presence: () => storeRef.current?.snapshot().collab?.presence ?? null,
      cursors: () => storeRef.current?.snapshot().collab?.cursors ?? [],
      invalidations: () => storeRef.current?.snapshot().invalidation ?? null,
      recheckTabIdentity: () => storeRef.current?.recheckTabIdentity() ?? null,
      sceneSource: () => scene?.source ?? "placeholder",
      timing: timingRef.current,
      cache: () => {
        const store = storeRef.current;
        if (!store) return Promise.reject(new Error("store not ready")) as never;
        return store.cacheInfo();
      },
      syncNow: () => storeRef.current?.syncNow(),
      socketDisconnect: () => storeRef.current?.debugDisconnect(),
      socketConnect: () => storeRef.current?.debugConnect(),
      viewport: () => {
        const state = apiRef.current?.getAppState();
        if (!state) return null;
        return {
          zoom: state.zoom.value,
          scrollX: state.scrollX,
          scrollY: state.scrollY,
          offsetLeft: state.offsetLeft,
          offsetTop: state.offsetTop,
        };
      },
      setViewport: (view) => {
        const canvasApi = apiRef.current;
        if (!canvasApi) return;
        const state = canvasApi.getAppState();
        canvasApi.updateScene({
          appState: {
            zoom: { value: (view.zoom ?? state.zoom.value) as NormalizedZoomValue },
            scrollX: view.scrollX ?? state.scrollX,
            scrollY: view.scrollY ?? state.scrollY,
          },
        });
        canvasApi.refresh();
      },
    };
    window.__board = hook;
    return () => {
      delete window.__board;
    };
  }, [boardId, scene]);

  /**
   * 分享会话换取中 / 需要密码 / 链接失效。必须在 `if (!scene)` 的加载态里也能显示，
   * 否则会话未就绪时页面会一直停在 spinner，用户看不到密码输入框。
   */
  const shareGateOverlay =
    shareGate !== "ready" ? (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="分享链接"
        data-testid="share-gate"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--surface-overlay, rgba(20, 20, 24, 0.72))",
          backdropFilter: "blur(4px)",
        }}
      >
        <div
          style={{
            width: "min(360px, calc(100vw - 32px))",
            padding: "var(--space-4, 20px)",
            borderRadius: 12,
            background: "var(--surface-raised, #fff)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3, 12px)",
          }}
        >
          {shareGate === "checking" ? (
            <p style={{ margin: 0 }}>正在验证分享链接…</p>
          ) : shareGate === "error" ? (
            <>
              <strong>无法进入</strong>
              <p style={{ margin: 0, color: "var(--text-secondary)" }}>{shareGateError}</p>
              <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={() => window.location.reload()}>
                重试
              </button>
            </>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submitSharePassword(sharePassword);
              }}
              style={{ display: "flex", flexDirection: "column", gap: "var(--space-3, 12px)" }}
            >
              <strong>该分享链接需要访问密码</strong>
              <input
                className="wb-input"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={sharePassword}
                onChange={(event) => setSharePassword(event.target.value)}
                placeholder="请输入访问密码"
                data-testid="share-password-input"
                style={{ height: 36, padding: "0 10px", borderRadius: 8, border: "1px solid var(--border-default)" }}
              />
              {sharePasswordError ? (
                <span style={{ color: "var(--danger-text, #c0392b)", fontSize: 13 }}>{sharePasswordError}</span>
              ) : null}
              <button className="wb-btn wb-btn--primary wb-btn--pill" type="submit" disabled={sharePasswordBusy || !sharePassword}>
                {sharePasswordBusy ? "验证中…" : "进入白板"}
              </button>
            </form>
          )}
        </div>
      </div>
    ) : null;

  if (!scene) {
    return (
      <div className="wb-board">
        <div className="wb-board__topbar">
          <a className="wb-board__back" href={backHref} aria-label="返回上一级" onClick={handleBack}>
            <IconBack />
          </a>
          <span className="wb-board__name">正在加载白板…</span>
        </div>
        <div className="wb-board__canvas" style={{ display: "grid", placeItems: "center" }}>
          {shareGate === "ready" ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-3)" }}>
              <span className="wb-spinner wb-spinner--dark" aria-hidden />
              <span className="wb-caption">正在加载白板</span>
              <code className="wb-mono" data-testid="board-id" style={{ color: "var(--text-secondary)" }}>
                {boardId}
              </code>
            </div>
          ) : null}
        </div>
        {shareGateOverlay}
      </div>
    );
  }

  const status = collabState?.status ?? "connecting";
  const role = collabState?.role ?? "unknown";
  const presence = collabState?.presence ?? null;
  const cursors = collabState?.cursors ?? [];
  hasRemoteCursorsRef.current = cursors.length > 0;
  /** 远端光标存的是场景坐标，渲染时按本地视口换算；视口变化由 onScrollChange 触发重渲染 */
  const cursorAppState = api?.getAppState() ?? null;
  /** 方案 A：同色连接按加入顺序编号，第 2 条起显示「昵称 · 2」（纯函数，最多 40 条，无需缓存） */
  const cursorLabels = buildCursorLabels(cursors);
  /** 演示激光点：服务端下发场景坐标，按本机视口换算到画布容器 */
  const laser = presentation?.laser?.active ? presentation.laser : null;
  const laserScreen =
    laser && cursorAppState && canvasBox.width > 0
      ? (() => {
          const point = sceneCoordsToViewportCoords({ sceneX: laser.x, sceneY: laser.y }, cursorAppState);
          const left = point.x - canvasBox.left;
          const top = point.y - canvasBox.top;
          if (left < -24 || top < -24 || left > canvasBox.width + 24 || top > canvasBox.height + 24) return null;
          return { left, top, color: laser.color };
        })()
      : null;
  const presentedFrame = presentation
    ? (sceneFrames.find((frame) => frame.id === presentation.frameId) ?? sceneFrames[0])
    : undefined;
  /** 评论浮标：每 300ms 重算一次屏幕坐标，元素移动 / 视口平移都能跟上 */
  const sceneElementsForComments = api?.getSceneElements() ?? [];
  const commentThreads = comments.filter((comment) => !comment.parentId);
  const writer = storeState?.writer;
  const tab = storeState;

  /** 首帧用的是缓存且没能确认水位：等 join 补拉完成（synced）后自动消失 */
  const syncDegraded = scene !== null && scene.sync !== "fresh" && !collabState?.synced;
  const statusText = status === "connected" ? "已连接" : status === "connecting" ? "连接中" : "离线";
  const statusTone = status === "connected" ? "ok" : status === "connecting" ? "busy" : "bad";
  const users = presence?.users ?? [];
  const shownUsers = users.slice(0, 4);
  const extraUsers = users.length - shownUsers.length;
  const pageHref = window.location.pathname + window.location.search;
  // 板内登录带 from=board：登录成功后才会弹「历史临时板是否转入账号」，并能回跳到当前板。
  const loginHref = `/login?next=${encodeURIComponent(pageHref)}&from=board`;

  return (
    <div className={`wb-board${presentation ? " wb-board--presenting" : ""}`}>
      {/*
        M5-3：分享会话换取中 / 需要密码 / 链接失效。
        在会话就绪前不加载画布，避免先以“无权限”状态打一堆 404。
      */}
      {shareGateOverlay}

      {/* 无 download 能力位（read 链接默认）：画布上覆盖预览水印，增加截图外流的可识别性。 */}
      {shareGate === "ready" && shareCaps && !shareCaps.includes("download") ? (
        <div
          aria-hidden="true"
          data-testid="share-preview-watermark"
          style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none", overflow: "hidden" }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%) rotate(-24deg)",
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: 2,
              color: "rgba(120, 120, 130, 0.18)",
              whiteSpace: "nowrap",
              userSelect: "none",
            }}
          >
            {displayTitle} · 预览模式 · 禁止下载原图
          </div>
        </div>
      ) : null}
      <header className="wb-board__topbar">
        <a className="wb-board__back" href={backHref} aria-label="返回上一级" data-testid="board-back" onClick={handleBack}>
          <IconBack />
        </a>

        <div className="wb-board__title" tabIndex={0}>
          <div className="wb-board__name" title={displayTitle}>
            {displayTitle}
          </div>
          <div className="wb-board__name-sub wb-mono" data-testid="board-id">
            {boardId}
          </div>
        </div>

        {isGuest && !readonly ? (
          <GuestBadge
            title={
              boardId === PUBLIC_BOARD_ID
                ? "公共临时板：所有游客共用这一块，任何人可编辑或清空；登录后可创建属于自己的白板"
                : "当前以游客身份编辑，登录后可保存到账号"
            }
          />
        ) : null}
        {readonly ? (
          <span className="wb-badge wb-badge--readonly" data-testid="readonly-badge">
            <IconLock />
            只读
          </span>
        ) : null}
        {!isGuest && user ? (
          <span className="wb-user-chip" tabIndex={0} data-testid="auth-user">
            {user.avatarUrl ? <img className="wb-user-chip__avatar" src={user.avatarUrl} alt="" /> : <UserMark />}
            <span className="wb-caption">{user.displayName}</span>
          </span>
        ) : null}

        <div className="wb-board__spacer" />

        {/* presence：一个用户一个头像，多标签用 ×N 标注；头像栈同时是在线协作者面板的入口 */}
        {users.length > 0 ? (
          <button
            ref={presenceAnchorRef}
            type="button"
            className="wb-avatar-stack wb-avatar-stack--entry"
            data-testid="presence"
            aria-label={`在线协作者，${users.length} 人`}
            aria-haspopup="dialog"
            aria-expanded={presenceOpen}
            title="在线协作者"
            onClick={() => setPresenceOpen((prev) => !prev)}
          >
            {shownUsers.map((member) => (
              <span
                key={member.identity}
                className="wb-avatar"
                data-testid="presence-user"
                data-identity={member.identity}
                data-connections={member.connectionCount}
                title={`${member.displayName} · ${ROLE_TEXT[member.role] ?? member.role} · ${member.connectionCount} 个标签页`}
                style={{ background: member.color }}
                onContextMenu={(event) => openMemberMenu(event, member.identity, member.displayName)}
              >
                {member.avatarUrl ? (
                  <img src={member.avatarUrl} alt="" />
                ) : member.identity === collabState?.identity ? (
                  "我"
                ) : (
                  shortId(member.identity).slice(-2)
                )}
                {member.connectionCount > 1 ? (
                  <b data-testid="presence-tab-count" style={{ fontSize: 9, marginLeft: 1 }}>
                    ×{member.connectionCount}
                  </b>
                ) : null}
              </span>
            ))}
            {extraUsers > 0 ? <span className="wb-avatar wb-avatar--more">+{extraUsers}</span> : null}
          </button>
        ) : null}

        <PresencePanel
          open={presenceOpen}
          users={users}
          cursors={cursors}
          selfIdentity={collabState?.identity ?? null}
          anchorRef={presenceAnchorRef}
          onClose={() => setPresenceOpen(false)}
          onMemberContextMenu={openMemberMenu}
        />

        <UiPeriodPill />

        <span className="wb-user-chip wb-board__status" data-testid="collab-status" data-status={status}>
          <span className={`wb-board__dot wb-board__dot--${statusTone}`} aria-hidden />
          <span className="wb-board__status-text">
            {statusText} · {ROLE_TEXT[role] ?? role}
          </span>
        </span>

        {isGuest ? (
          <a
            className="wb-user-chip"
            data-testid="header-login"
            href={loginHref}
            onClick={beginBoardLogin}
          >
            <UserMark />
            <span className="wb-caption">登录</span>
          </a>
        ) : null}

        {canUpload ? (
          <>
            <button
              className="wb-user-chip wb-board__image"
              type="button"
              data-testid="image-upload"
              aria-label="插入图片"
              title="插入图片（也可直接粘贴或拖入画布）"
              onClick={() => pickerRef.current?.click()}
            >
              <IconImage />
              <span className="wb-board__share-text">图片</span>
            </button>
            <input
              ref={pickerRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              hidden
              data-testid="image-input"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                event.target.value = "";
                uploads.start(files, null);
              }}
            />
          </>
        ) : null}

        {/* 素材库入口：原画布右上角那颗 Library 已隐藏，统一收到顶栏「图片」之后 */}
        {api ? (
          <button
            className="wb-user-chip wb-board__library"
            type="button"
            data-testid="library-toggle"
            aria-pressed={uiState.library}
            aria-label="素材库"
            title="素材库"
            onClick={() => {
              // 侧栏是常驻 docked（见 NativeLibraryTools），点这个按钮不会被库当成
              //「点在外面」先关一次，所以按实时状态取反即可。
              // 宿主是原生 Library；类别条与搜索由 NativeLibraryTools 注入到它的顶部。
              const open = api.getAppState().openSidebar;
              const libraryOpen = open?.name === "default" && open.tab === "library";
              api.toggleSidebar({ name: "default", tab: "library", force: !libraryOpen });
            }}
          >
            <IconLibrary />
            <span className="wb-board__share-text">素材库</span>
          </button>
        ) : null}

        {/* 导出入口：库自带的 Export / SaveAsImage 已隐藏，统一收到这里。
            游客与只读成员也能导出，所以不按角色隐藏；画布 API 未就绪或导出进行中只做禁用。 */}
        <div className="wb-board__export" ref={exportRef}>
          <button
            className="wb-user-chip wb-board__export-trigger"
            type="button"
            data-testid="export-open"
            aria-haspopup="menu"
            aria-expanded={exportOpen}
            aria-label="导出"
            title="导出"
            disabled={!api || exportBusy}
            onClick={() => setExportOpen((prev) => !prev)}
          >
            <IconDownload />
            <span className="wb-board__share-text">{exportBusy ? "导出中" : "导出"}</span>
          </button>
          {exportOpen ? (
            <div className="wb-board__export-menu" role="menu" aria-label="导出格式" data-testid="export-menu">
              <button
                className="wb-board__export-item"
                type="button"
                role="menuitem"
                data-testid="export-png"
                onClick={() => void runExport("png")}
              >
                <span className="wb-board__export-name">PNG 图片</span>
                <span className="wb-board__export-hint">
                  整张画布 · {exportTransparent ? "透明" : "白底"}
                </span>
              </button>
              <button
                className="wb-board__export-item"
                type="button"
                role="menuitem"
                data-testid="export-svg"
                onClick={() => void runExport("svg")}
              >
                <span className="wb-board__export-name">SVG 矢量图</span>
                <span className="wb-board__export-hint">
                  整张画布 · {exportTransparent ? "透明" : "白底"}
                </span>
              </button>
              <button
                className="wb-board__export-item"
                type="button"
                role="menuitem"
                data-testid="export-pdf"
                title="整张画布 · 白底 · 服务端生成"
                onClick={() => void runExport("pdf")}
              >
                <span className="wb-board__export-name">PDF 文档</span>
                <span className="wb-board__export-hint">整张画布 · 白底 · 服务端生成</span>
              </button>
              {sceneFrames.length > 0 ? (
                <>
                  <button
                    className="wb-board__export-item"
                    type="button"
                    role="menuitem"
                    data-testid="export-pdf-frames"
                    title="每个 Frame 一页 · 多页 PDF · 服务端异步生成"
                    onClick={() => void runExport("pdf", { scope: "frames" })}
                  >
                    <span className="wb-board__export-name">PDF · 按 Frame 分页</span>
                    <span className="wb-board__export-hint">
                      {sceneFrames.length} 页 · 每页按 Frame 尺寸 · 可离开页面
                    </span>
                  </button>
                  <button
                    className="wb-board__export-item"
                    type="button"
                    role="menuitem"
                    data-testid="export-pptx"
                    title="每个 Frame 一页 · PPTX 演示文稿 · 服务端异步生成"
                    onClick={() => void runExport("pptx", { scope: "frames" })}
                  >
                    <span className="wb-board__export-name">PPTX 演示文稿</span>
                    <span className="wb-board__export-hint">
                      {sceneFrames.length} 页 · 每个 Frame 一页 · 16:9 等比适配
                    </span>
                  </button>
                </>
              ) : (
                <div
                  className="wb-board__export-hint"
                  data-testid="export-pptx-unavailable"
                  style={{ padding: "6px 10px" }}
                >
                  PPTX / 按 Frame 分页需要画板里先有 Frame
                </div>
              )}
              <div className="wb-board__export-sep" role="separator" />
              <label className="wb-board__export-toggle">
                <input
                  type="checkbox"
                  data-testid="export-transparent"
                  checked={exportTransparent}
                  onChange={(event) => setExportTransparent(event.target.checked)}
                />
                <span className="wb-board__export-name">透明背景</span>
                <span className="wb-board__export-hint">PNG / SVG</span>
              </label>
            </div>
          ) : null}
        </div>

        {/* 演示：仅可编辑成员可发起；只读观众只能观看 */}
        {!readonly && (role === "owner" || role === "editor") ? (
          <button
            className="wb-user-chip"
            type="button"
            data-testid="present-open"
            aria-label="开始演示"
            title="开始演示（按 Frame 逐个播放）"
            onClick={() => {
              setPresentOrder(sceneFrames.map((frame) => frame.id));
              setPresentSetupOpen(true);
            }}
          >
            <svg width={16} height={16} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="2.5" y="3.5" width="15" height="10.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 6.8l4.4 2.2L8 11.2V6.8z" fill="currentColor" />
              <path d="M10 14v2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="wb-board__share-text">演示</span>
          </button>
        ) : null}

        {/* 评论 / 批注：所有能读板的人都能打开列表，能否发言由能力位决定 */}
        <button
          className="wb-user-chip"
          type="button"
          data-testid="comments-open"
          aria-label="评论"
          title="评论"
          onClick={() => {
            setCommentPickMode(false);
            setCommentsOpen(true);
          }}
        >
          <IconComment />
          <span className="wb-board__share-text">评论</span>
          {commentThreads.length > 0 ? (
            <span className="wb-badge wb-badge--role" data-testid="comments-count">
              {commentThreads.length}
            </span>
          ) : null}
        </button>

        {/* 版本历史：只读访客也能看；回滚按钮由抽屉按角色隐藏 */}
        <button
          className="wb-user-chip"
          type="button"
          data-testid="history-open"
          aria-label="版本历史"
          title="版本历史"
          onClick={() => setHistoryOpen(true)}
        >
          <IconHistory />
          <span className="wb-board__share-text">历史</span>
        </button>

        {/* 非所有者：把当前画布内容复制成自己的新白板（登录用户；分享链接需 copy 能力位） */}
        {!isGuest && user && role !== "owner" && (!shareCaps || shareCaps.includes("copy")) ? (
          <button
            className="wb-user-chip"
            type="button"
            data-testid="copy-board-open"
            aria-label="复制到我的空间"
            title="复制到我的空间"
            onClick={() => setCopyOpen(true)}
          >
            <IconCopy />
            <span className="wb-board__share-text">存为副本</span>
          </button>
        ) : null}

        {/* 只读访客：申请编辑权限；pending / approved 用静态状态替代按钮 */}
        {!isGuest && user && role === "viewer" ? (
          editRequest?.status === "pending" ? (
            <span className="wb-user-chip" data-testid="edit-request-pending" title="等待所有者批准">
              <IconCheck />
              <span className="wb-caption">已申请编辑</span>
            </span>
          ) : editRequest?.status === "approved" ? (
            <span className="wb-user-chip" data-testid="edit-request-approved" title="即将切换为可编辑">
              <IconCheck />
              <span className="wb-caption">已获批准</span>
            </span>
          ) : (
            <button
              className="wb-user-chip"
              type="button"
              data-testid="request-edit"
              aria-label="申请编辑权限"
              title="申请编辑权限"
              disabled={applyBusy}
              onClick={() => void applyForEdit()}
            >
              <IconUser />
              <span className="wb-board__share-text">{applyBusy ? "提交中…" : "申请编辑"}</span>
            </button>
          )
        ) : null}

        {!isGuest && user ? <NotificationBell showLabel={false} /> : null}

        <button
          className="wb-btn wb-btn--primary wb-btn--sm wb-board__share"
          type="button"
          data-testid="share-open"
          aria-label={readonly ? "复制链接" : "分享"}
          title={readonly ? "复制链接" : "分享"}
          onClick={() => {
            if (readonly) {
              void navigator.clipboard.writeText(window.location.href).catch(() => {});
              return;
            }
            setShareOpen(true);
          }}
        >
          {readonly ? <IconCopy /> : <IconShare />}
          <span className="wb-board__share-text">{readonly ? "复制链接" : "分享"}</span>
          {!readonly && pendingEditRequests > 0 ? (
            <span className="wb-badge wb-badge--role" data-testid="pending-edit-requests">
              {pendingEditRequests}
            </span>
          ) : null}
        </button>
      </header>

      {notice ? (
        <div className="wb-board__notice" role="status" data-testid="image-notice">
          <IconAlert />
          <span>{notice}</span>
        </div>
      ) : null}

      {exportJob ? (
        <div
          className="wb-board__export-job"
          role={exportJob.status === "failed" ? "alert" : "status"}
          data-testid="export-job"
        >
          <div className="wb-board__export-job-copy">
            <strong>{exportJobLabel(exportJob)}</strong>
            <span>
              {exportJob.status === "queued" || exportJob.status === "running"
                ? `进度 ${exportJob.progress}% · 可离开页面，完成后回来下载`
                : exportJob.status === "succeeded"
                  ? `${exportJob.fileName} · 点击「下载」取回结果`
                  : exportJob.error?.message ?? "导出失败，请稍后重试"}
            </span>
          </div>
          {exportJob.status === "queued" || exportJob.status === "running" ? (
            <div className="wb-board__export-job-bar" aria-hidden="true">
              <div style={{ width: `${Math.max(2, exportJob.progress)}%` }} />
            </div>
          ) : null}
          <div className="wb-board__export-job-actions">
            {exportJob.status === "succeeded" ? (
              <button
                type="button"
                className="wb-board__export-job-primary"
                data-testid="export-job-download"
                onClick={() => void downloadExportJob(exportJob)}
              >
                下载
              </button>
            ) : null}
            <button type="button" data-testid="export-job-dismiss" onClick={dismissExportJob}>
              {exportJob.status === "queued" || exportJob.status === "running" ? "隐藏" : "关闭"}
            </button>
          </div>
        </div>
      ) : null}

      {exportPixelLimit ? (
        <div
          className="wb-board__export-limit"
          role="alertdialog"
          aria-label="导出像素超限"
          data-testid="export-pixel-limit"
        >
          <div className="wb-board__export-limit-copy">
            <strong>画布像素超出导出上限</strong>
            <span>{exportPixelLimit.message}</span>
          </div>
          <div className="wb-board__export-limit-actions">
            <button
              type="button"
              className="wb-board__export-limit-primary"
              data-testid="export-pixel-limit-retry"
              onClick={() => {
                setExportPixelLimit(null);
                void runExport("pdf", { pdfScale: 1 });
              }}
            >
              改用 1 倍导出
            </button>
            <button
              type="button"
              data-testid="export-pixel-limit-cancel"
              onClick={() => setExportPixelLimit(null)}
            >
              取消
            </button>
          </div>
        </div>
      ) : null}

      {status === "disconnected" ? (
        <div className="wb-banner wb-banner--warning" role="status" data-testid="offline-banner">
          <IconAlert />
          <span>连接中断，改动会在恢复后同步。</span>
          <span className="wb-banner__spacer" />
          <button className="wb-btn wb-btn--ghost wb-btn--sm" type="button" onClick={() => storeRef.current?.debugConnect()}>
            重试
          </button>
        </div>
      ) : null}

      {syncDegraded && status !== "disconnected" ? (
        <div className="wb-banner wb-banner--warning" role="status" data-testid="unsynced-banner">
          <IconAlert />
          <span>
            {scene?.sync === "offline"
              ? "离线打开：当前显示本机缓存，可以继续编辑，联网后会自动同步。"
              : "本机缓存落后于服务端，正在等待最新版本；联网后会自动补齐。"}
          </span>
        </div>
      ) : null}

      {isGuest && !readonly && !bannerDismissed ? (
        <SaveToAccountBanner
          onLogin={() => {
            beginBoardLogin();
            window.location.href = loginHref;
          }}
          onDismiss={dismissBanner}
        />
      ) : null}

      <div
        className="wb-board__canvas"
        ref={canvasAreaRef}
        onPointerMove={(event) => {
          // 演示条 / 面板上的移动不当作画布指针，避免激光点跳到控件下面
          if ((event.target as HTMLElement | null)?.closest(".wb-present-bar, .wb-present-setup")) return;
          // 上报 Excalidraw 场景坐标（不是 0..1 的屏幕占比）：接收端各用各的 zoom/scroll
          // 还原，两人的视口不同也不会错位。
          const canvasApi = apiRef.current;
          if (!canvasApi) return;
          const { x, y } = viewportCoordsToSceneCoords(
            { clientX: event.clientX, clientY: event.clientY },
            canvasApi.getAppState(),
          );
          if (!Number.isFinite(x) || !Number.isFinite(y)) return;
          storeRef.current?.sendCursor(x, y);
          if (isPresenter) {
            lastLaserRef.current = { x, y };
            if (laserOn) storeRef.current?.sendPresentationLaser(x, y, true);
          }
        }}
        onPointerLeave={() => {
          if (!isPresenter || !laserOn) return;
          const last = lastLaserRef.current;
          storeRef.current?.sendPresentationLaser(last.x, last.y, false);
        }}
      >
        <div
          className={`wb-canvas${
            inspectorVisible ? (narrowInspector ? " wb-canvas--narrow" : " wb-canvas--docked") : ""
          }${!readonly && (inspectorCollapsed || inspectorUnavailable) ? " wb-canvas--inspector-collapsed" : ""}`}
          style={{ height: "100%" }}
        >
          <BoardCanvas
            initialElements={scene.elements}
            boardId={boardId}
            fontManifest={scene.fonts}
            period={uiPeriod}
            viewModeEnabled={readonly || Boolean(presentation)}
            shareToken={shareToken}
            onApiReady={(api, handle) => {
              apiRef.current = api;
              bridgeRef.current = handle;
              setApi(api);
              timingRef.current.canvasReadyAt = performance.now();
              storeRef.current?.notifyCanvasReady();
              if (window.__board) window.__board.ready = true;
              // 首帧快照：身份可能晚于画布就绪，captureFirstFrame 内部只放行一次
              captureFirstFrame();
              /** 打开素材库侧栏；已经打开就不重复 toggle，免得返回时两条恢复逻辑互相抵消 */
              const revealLibrary = () => {
                const open = api.getAppState().openSidebar;
                if (open && open.name === "default" && open.tab === "library") return;
                api.toggleSidebar({ name: "default", tab: "library", force: true });
              };
              // 从素材册 / 素材下载页返回：还原离开前的侧栏开合（属性面板在挂载时已按快照恢复）
              if (restoredUi) {
                clearBoardUiSnapshot(boardId);
                if (restoredUi.libraryOpen) window.setTimeout(revealLibrary, 420);
              }
              // 从素材下载页 / 导入向导返回时，自动把素材库展开到「表情包」
              try {
                if (sessionStorage.getItem("sakura:open-library") === "1") {
                  sessionStorage.removeItem("sakura:open-library");
                  window.setTimeout(revealLibrary, 420);
                }
              } catch {
                // storage 不可用时忽略
              }
              // 从素材库页面「插入到画板」返回：读一次待插入素材，复用侧栏同一条链路
              try {
                const pendingInsert = sessionStorage.getItem("sakura:library.insert");
                if (pendingInsert) {
                  sessionStorage.removeItem("sakura:library.insert");
                  const asset = assetOfId(pendingInsert);
                  if (asset) {
                    window.setTimeout(() => {
                      const run = async () => {
                        if (canUpload) {
                          const uploaded = await prepareEmojiUpload(asset, uploadEmojiImage);
                          if (uploaded) return;
                        }
                        await insertEmojiAsset(api, canvasAreaRef, asset);
                      };
                      void run().catch((err) => {
                        console.warn("[library] 插入素材失败", err);
                        notify("素材插入失败，请重试");
                      });
                    }, 420);
                  }
                }
              } catch {
                // storage 不可用时忽略
              }
              // 从素材库页面「整包插入」返回：表情 / 贴纸落整包，工程模板按类别落模板
              try {
                const pendingPack = sessionStorage.getItem("sakura:library.insert.pack");
                if (pendingPack) {
                  sessionStorage.removeItem("sakura:library.insert.pack");
                  const templateOnly = pendingPack.startsWith("template:");
                  const pack = buildPacks(
                    listThemes(),
                    templateOnly ? TEMPLATES : [],
                    templateOnly ? COMPONENTS : [],
                  ).find((item) => item.id === pendingPack);
                  if (pack) {
                    window.setTimeout(() => {
                      const run = async () => {
                        if (pack.kind === "template") {
                          const inserted = insertTemplates(api, canvasAreaRef, pack.items);
                          notify(
                            inserted
                              ? `已插入「${pack.name}」的 ${inserted} 个模板`
                              : "模板插入失败，请重试",
                          );
                          return;
                        }
                        const inserted = await insertEmojiPack(api, canvasAreaRef, pack.assets);
                        notify(
                          inserted
                            ? `已插入「${pack.name}」的 ${inserted} 张素材`
                            : "素材插入失败，请重试",
                        );
                      };
                      void run().catch((err) => {
                        console.warn("[library] 整包插入失败", err);
                        notify("整包插入失败，请重试");
                      });
                    }, 420);
                  }
                }
              } catch {
                // storage 不可用时忽略
              }
              // 从「新建白板」模板选择进入：画布就绪后把所选模板 / 主题包落成一屏初始内容。
              // 与素材库整包插入共用同一条链路，落图后由协作层正常提交 op。
              try {
                const seed = takeNewBoardSeed();
                if (seed) {
                  window.setTimeout(() => {
                    const run = async () => {
                      if (seed.kind === "template") {
                        const template = templateOfSeed(seed);
                        if (template) insertTemplates(api, canvasAreaRef, [template]);
                        return;
                      }
                      const pack = packOfSeed(seed.packId);
                      if (!pack) return;
                      if (pack.kind === "template") {
                        insertTemplates(api, canvasAreaRef, pack.items);
                      } else {
                        await insertEmojiPack(api, canvasAreaRef, pack.assets);
                      }
                    };
                    void run().catch((err) => {
                      console.warn("[newboard] 模板落图失败", err);
                      notify("模板没有落上，请重试或重新选择");
                    });
                  }, 420);
                }
              } catch {
                // sessionStorage 不可用时直接落到空白板
              }
            }}
            onOps={(ops) => {
              window.__board?.opBatches.push(ops);
              storeRef.current?.submit(ops);
              // 本地改动才需要更新卡片缩略图；远端回放不产生 op，不会触发
              refreshThumbSoon();
            }}
            onCloudLoad={canCloudLoad ? () => setCloudOpen(true) : null}
            inspectorCollapsed={inspectorCollapsed}
            onOpenInspector={() => {
              setInspectorCollapsed(false);
              writeInspectorCollapsed(false);
            }}
            canPersistEmoji={canUpload}
            onUploadEmojiImage={uploadEmojiImage}
          />
        </div>

        {/* 左侧竖工具条：只做入口，工具切换仍走库的 setActiveTool；只读时整条隐藏 */}
        {!readonly ? (
          <EditorToolRail
            api={api}
            activeTool={uiState.tool}
            locked={uiState.locked}
            disabled={readonly}
            onOpenAiDraw={() => {
              if (!canUpload) {
                notify(isGuest ? "登录后才能使用 AI 绘图" : "只读白板上不能使用 AI 绘图");
                return;
              }
              setAiDrawOpen(true);
            }}
            onOpenAiDiagram={() => {
              if (!canUpload) {
                notify(isGuest ? "登录后才能使用 AI 图表" : "只读白板上不能使用 AI 图表");
                return;
              }
              setAiDiagramOpen(true);
            }}
          />
        ) : null}

        {/* 属性面板右上角关闭键：与素材库关闭键同形（见 pages.css 的 .wb-inspector-close）。
            只在面板列可见时渲染；收起后重新打开走主菜单「属性面板」或点选画布元素。 */}
        {inspectorVisible ? (
          <button
            type="button"
            className="wb-inspector-close"
            data-testid="inspector-close"
            data-prevent-outside-click="true"
            title="关闭属性面板"
            aria-label="关闭属性面板"
            onClick={toggleInspector}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M15 5 5 15M5 5l10 10"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : null}

        {/* 右侧属性槽：库面板只在选中元素时挂载，未选中时由外壳补空态，避免 272 列空着。
            文本编辑期间选中集为空但库面板正在显示文字属性，不能被空态盖住。 */}
        {inspectorVisible && uiState.selected === 0 && !uiState.editing ? (
          <aside className="wb-board__inspector-empty wb-island" data-testid="inspector-empty" data-prevent-outside-click="true">
            <div className="wb-board__inspector-empty-title">样式</div>
            <div className="wb-board__inspector-empty-sub">未选中元素</div>
            <p className="wb-board__inspector-empty-hint">
              在画布上选中一个元素，这里会显示描边、背景、线宽、线型、透明度与图层顺序；
              文本、箭头还会多出各自的专属属性。
            </p>
            <p className="wb-board__inspector-empty-hint">
              画框用 <span className="wb-board__inspector-empty-kbd">R</span>、文字用{" "}
              <span className="wb-board__inspector-empty-kbd">T</span>、橡皮用{" "}
              <span className="wb-board__inspector-empty-kbd">E</span>。
            </p>
          </aside>
        ) : null}

        {uploads.dragActive ? (
          <div className="wb-board__dropzone" data-testid="image-dropzone">
            <span className="wb-board__dropzone-text">松开以上传图片</span>
          </div>
        ) : null}

        {uploads.items.length > 0 ? (
          <div className="wb-upload-tray" data-testid="upload-tray" aria-live="polite">
            {uploads.items.map((item) => (
              <div className="wb-upload-item" key={item.key} data-testid="upload-item" data-state={item.state}>
                {item.state === "uploading" ? <span className="wb-spinner wb-spinner--dark" aria-hidden /> : null}
                <div className="wb-upload-item__body">
                  <div className="wb-upload-item__name" title={item.name}>
                    {item.name}
                  </div>
                  <div className="wb-upload-item__meta">
                    {item.state === "uploading" ? "正在上传…" : item.message ?? "上传失败"}
                  </div>
                </div>
                {item.state === "error" ? (
                  <>
                    <button
                      className="wb-btn wb-btn--ghost wb-btn--sm"
                      type="button"
                      data-testid="upload-retry"
                      onClick={() => uploads.retry(item.key)}
                    >
                      重试
                    </button>
                    <button
                      className="wb-btn wb-btn--ghost wb-btn--sm"
                      type="button"
                      data-testid="upload-dismiss"
                      aria-label="移除"
                      onClick={() => uploads.remove(item.key)}
                    >
                      移除
                    </button>
                  </>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {/* 远端光标按连接渲染（同一用户的多标签各有一个，位置不合并）。
            服务端存的是场景坐标，这里按本机 zoom/scroll 换算成 client 坐标，再减掉容器偏移。 */}
        {cursors.map((cursor) => {
          if (!cursorAppState || canvasBox.width === 0) return null;
          const point = sceneCoordsToViewportCoords(
            { sceneX: cursor.x, sceneY: cursor.y },
            cursorAppState,
          );
          const left = point.x - canvasBox.left;
          const top = point.y - canvasBox.top;
          // 双方视口不同时对方光标可能在可视区外：不渲染，也不让它撑出滚动条
          if (
            left < -24 ||
            top < -24 ||
            left > canvasBox.width + 24 ||
            top > canvasBox.height + 24
          ) {
            return null;
          }
          return (
            <div
              key={cursor.connectionId}
              data-testid="remote-cursor"
              data-connection={cursor.connectionId}
              data-identity={cursor.identity}
              style={{
                position: "absolute",
                left,
                top,
                // 容器左上角 = 指针热点，箭头尖端画在 (0,0)，不再整体平移
                width: 20,
                height: 20,
                pointerEvents: "none",
                zIndex: 4,
              }}
            >
              <svg
                width={20}
                height={20}
                viewBox="0 0 20 20"
                aria-hidden
                style={{ position: "absolute", left: 0, top: 0, display: "block" }}
              >
                <path
                  d="M0.6 0.6 L0.6 16 L5.5 11.8 L8.4 18.2 L11.6 16.8 L8.7 10.5 L14.6 9.8 Z"
                  fill={cursor.color}
                  stroke="#fff"
                  strokeWidth={1.2}
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  position: "absolute",
                  left: 13,
                  top: 16,
                  fontSize: 10,
                  lineHeight: "14px",
                  color: "#fff",
                  background: cursor.color,
                  borderRadius: 4,
                  padding: "1px 5px",
                  whiteSpace: "nowrap",
                }}
              >
                {cursorLabels.get(cursor.connectionId) ?? cursor.displayName}
              </span>
            </div>
          );
        })}

        {/* 演示激光点：所有观众（含演示者本人）看到同一位置 */}
        {laserScreen ? (
          <div
            className="wb-laser-dot"
            data-testid="laser-dot"
            aria-hidden="true"
            style={
              {
                left: laserScreen.left,
                top: laserScreen.top,
                "--laser-color": laserScreen.color,
              } as CSSProperties
            }
          />
        ) : null}

        {/* 评论锚点：元素锚点用当前元素位置重算；失效锚点显示为虚线并保留最后位置 */}
        {cursorAppState && canvasBox.width > 0
          ? commentThreads.map((comment, index) => {
              const position = markerScenePosition(comment, sceneElementsForComments);
              const point = sceneCoordsToViewportCoords(
                { sceneX: position.x, sceneY: position.y },
                cursorAppState,
              );
              const left = point.x - canvasBox.left;
              const top = point.y - canvasBox.top;
              if (left < -32 || top < -32 || left > canvasBox.width + 32 || top > canvasBox.height + 32) {
                return null;
              }
              return (
                <button
                  key={comment.id}
                  type="button"
                  className={`wb-comment-marker${position.invalidated ? " wb-comment-marker--invalid" : ""}${
                    comment.id === activeCommentId ? " wb-comment-marker--active" : ""
                  }`}
                  style={{ left, top }}
                  data-testid="comment-marker"
                  data-invalidated={position.invalidated ? "1" : "0"}
                  title={position.invalidated ? "锚点元素已删除（评论仍保留）" : `${comment.authorName} 的评论`}
                  onClick={() => {
                    setActiveCommentId(comment.id);
                    setCommentsOpen(true);
                  }}
                >
                  {position.invalidated ? "!" : index + 1}
                </button>
              );
            })
          : null}

        {/* 评论点选模式：透明层接管点击，避免同时改动画布选择 */}
        {commentPickMode ? (
          <div
            className="wb-comment-pick"
            data-testid="comment-pick-layer"
            onClick={pickCommentAnchor}
            role="presentation"
          />
        ) : null}
      </div>

      {/* 状态条：桌面可见，移动端隐藏；同时承载验收用的调试读数 */}
      <footer className="wb-board__statusbar">
        <span className="wb-board__debug">
          {collabState && collabState.queuedOps > 0 ? (
            <span className="wb-board__debug-item" data-testid="queued-ops">
              待补发 {collabState.queuedOps} 条操作
            </span>
          ) : null}
          {collabState && collabState.synced ? (
            <span className="wb-board__debug-item" data-testid="sync-state">
              已对齐序号={collabState.cacheSeq ?? 0}
            </span>
          ) : null}
          {tab ? (
            <span className="wb-board__debug-item" data-testid="tab-id" title={`guestId=${tab.guestId}`}>
              标签页 {shortId(tab.tabId)}
              {tab.tabRegenerated ? " · 已重生成" : ""}
            </span>
          ) : null}
          {writer ? (
            <span
              className="wb-board__debug-item"
              data-testid="cache-writer"
              data-is-writer={writer.isWriter ? "1" : "0"}
            >
              {writer.mode === "web-locks" ? "网页锁" : writer.mode === "broadcast-fallback" ? "降级选举" : "单写者"}：
              {writer.isWriter ? "缓存写者" : "只读缓存"}
            </span>
          ) : null}
        </span>
        <span className="wb-board__statusbar-right">
          <span className="wb-nums">{scene.source === "cache" ? `本地缓存 ${Math.round(scene.loadMs)} 毫秒` : scene.source === "snapshot" ? "服务端快照" : "空场景"}</span>
          <span className="wb-nums">序号 {scene.seq}</span>
        </span>
      </footer>

      {shareOpen ? (
        <ShareDrawer
          boardId={boardId}
          readonly={readonly}
          role={role}
          onPendingCountChange={setPendingEditRequests}
          onClose={() => setShareOpen(false)}
        />
      ) : null}

      {commentsOpen ? (
        <CommentsPanel
          boardId={boardId}
          comments={comments}
          loading={commentsLoading}
          error={commentsError}
          canComment={canComment}
          activeId={activeCommentId}
          draftAnchor={commentDraftAnchor}
          pickMode={commentPickMode}
          onStartPick={() => setCommentPickMode(true)}
          onCancelPick={() => setCommentPickMode(false)}
          onClearDraft={() => setCommentDraftAnchor(null)}
          onLocate={locateComment}
          onPosted={(comment) => {
            setActiveCommentId(comment.rootId);
            setCommentDraftAnchor(null);
            setCommentPickMode(false);
            void loadComments();
          }}
          onRefresh={() => void loadComments()}
          onClose={() => {
            setCommentsOpen(false);
            setCommentPickMode(false);
          }}
        />
      ) : null}

      {historyOpen ? (
        <HistoryDrawer
          boardId={boardId}
          canRollback={!readonly && (role === "owner" || role === "editor")}
          onClose={() => setHistoryOpen(false)}
          onRolledBack={({ targetSeq, changeCount }) => {
            notify(`已回滚到版本 #${targetSeq}（改动 ${changeCount} 个元素）`);
            // 正常情况下 board:reset 已触发整板重载；这里兜底再同步一次
            storeRef.current?.syncNow();
          }}
        />
      ) : null}

      {copyOpen && !isGuest && user && role !== "owner" && (!shareCaps || shareCaps.includes("copy")) ? (
        <CopyBoardDialog
          boardId={boardId}
          shareToken={shareToken}
          sourceTitle={displayTitle}
          onClose={() => setCopyOpen(false)}
        />
      ) : null}

      {cloudOpen && canCloudLoad ? (
        <CloudLoadDialog
          boardId={boardId}
          spaceId={cloudSpaceId}
          onClose={() => setCloudOpen(false)}
          onLoaded={(title, elements) => {
            bridgeRef.current?.replaceElements(elements);
            setCloudOpen(false);
            notify(`已从「${title}」载入画布`);
          }}
        />
      ) : null}

      {aiDrawOpen && canUpload ? (
        <AiDrawDialog
          boardId={boardId}
          onClose={() => setAiDrawOpen(false)}
          onGenerated={(asset) => {
            setAiDrawOpen(false);
            void fetchAssetAsDataUrl(asset.id, shareToken)
              .then(({ dataUrl }) => {
                bridgeRef.current?.insertImage(asset, dataUrl, null);
                notify("AI 图片已插入画布");
              })
              .catch(() => notify("图片已生成，但读取失败，请刷新后重试"));
          }}
        />
      ) : null}

      {aiDiagramOpen && canUpload ? (
        <AiDiagramDialog
          boardId={boardId}
          onClose={() => setAiDiagramOpen(false)}
          onGenerated={(plan) => {
            setAiDiagramOpen(false);
            const inserted = bridgeRef.current?.insertAiDiagram(plan);
            if (inserted) {
              notify(`已生成「${AI_DIAGRAM_KIND_LABEL[plan.kind]}」，可直接编辑`);
            } else {
              notify("图表已生成，但插入画布失败，请重试");
            }
          }}
        />
      ) : null}

      {claimPreview && !publicSaveOpen ? (
        <ClaimDialog
          preview={claimPreview}
          onClose={() => setClaimPreview(null)}
          onClaimed={(result) => {
            setClaimPreview(null);
            clearClaimIntentFromBoard();
            if (result.transferred === 0) return;
            void migrateGuestLocalData(result.userId, result.boards.map((board) => board.id)).finally(() => {
              notify(`已转入 ${result.transferred} 块临时板`);
            });
          }}
        />
      ) : null}

      {publicSaveOpen ? (
        <PublicBoardSaveDialog
          boardId={boardId}
          onClose={() => setPublicSaveOpen(false)}
          onSaved={(result) => {
            setPublicSaveOpen(false);
            notify(`已保存到「${result.title}」`);
          }}
        />
      ) : null}

      {presentSetupOpen ? (
        <PresentationSetup
          frames={sceneFrames}
          order={presentOrder}
          onOrderChange={setPresentOrder}
          onStart={beginPresentation}
          onClose={() => setPresentSetupOpen(false)}
        />
      ) : null}

      {presentation ? (
        <PresentationBar
          mode={isPresenter ? "presenter" : "viewer"}
          presenterName={presentation.presenterDisplayName}
          index={presentation.index}
          total={presentation.frameIds.length}
          frameName={presentationFrameLabel(presentedFrame, presentation.index)}
          laserOn={laserOn}
          following={followPresenter}
          onPrev={() => goPresentation(-1)}
          onNext={() => goPresentation(1)}
          onToggleLaser={() => setLaserOn((value) => !value)}
          onToggleFollow={() => setFollowPresenter((value) => !value)}
          onExit={() => storeRef.current?.endPresentation()}
        />
      ) : null}

      {memberMenu ? (
        <>
          <div className="wb-scrim" style={{ zIndex: 58 }} onClick={() => setMemberMenu(null)} />
          <div
            role="menu"
            data-testid="member-menu"
            style={{
              position: "fixed",
              left: memberMenu.left,
              top: memberMenu.top,
              zIndex: 59,
              minWidth: 180,
              display: "flex",
              flexDirection: "column",
              gap: 2,
              padding: "var(--space-2)",
              background: "var(--surface-raised)",
              border: "1px solid var(--line-soft)",
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-raised)",
            }}
          >
            <span className="wb-caption" style={{ padding: "2px 8px" }}>
              {memberMenu.displayName}
            </span>
            <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={() => void mutateMember(memberMenu.userId, "editor")}>
              设为可编辑
            </button>
            <button className="wb-btn wb-btn--ghost wb-btn--pill" type="button" onClick={() => void mutateMember(memberMenu.userId, "viewer")}>
              设为只读
            </button>
            <button
              className="wb-btn wb-btn--ghost wb-btn--pill wb-btn--danger-text"
              type="button"
              onClick={() => void mutateMember(memberMenu.userId, "remove")}
            >
              移除协作者
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

/**
 * 当前空间 id：团队空间列表进板时会把 `?space=` 编码进 `?from=`；
 * 个人空间不带参数（接口缺省即个人空间）。
 */
function readSpaceQuery(): string | undefined {
  const params = new URLSearchParams(window.location.search);
  const pick = (value: string | null) =>
    value && /^sp_[A-Za-z0-9_-]{10,32}$/.test(value) ? value : undefined;
  const direct = pick(params.get("space"));
  if (direct) return direct;
  const from = params.get("from");
  if (!from) return undefined;
  return pick(new URLSearchParams(from.split("?")[1] ?? "").get("space"));
}

function shortId(value: string): string {
  const plain = value.includes(":") ? value.split(":").pop() ?? value : value;
  return plain.length <= 8 ? plain : plain.slice(-8);
}

function readOnlyQuery(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get("view") === "1" || params.get("readonly") === "1";
}

const SHARE_TOKEN_MIN_LENGTH = 8;
const SHARE_TOKEN_MAX_LENGTH = 128;

function isValidShareToken(token: string | null): token is string {
  return Boolean(token && token.length >= SHARE_TOKEN_MIN_LENGTH && token.length <= SHARE_TOKEN_MAX_LENGTH);
}

/**
 * 分享 token 读取：**优先 fragment**（`/board/:id#share=<token>`）。
 *
 * 选 fragment 而不是 `/s/:token` 路径的理由：fragment 不会随 HTTP 请求发给服务端，
 * 因此不会出现在 access log、反向代理日志和静态资源请求的 Referer 里；路径/query
 * 都会进日志。fragment 也不改变现有路由，不需要新增 `/s/:token` 的落地页。
 * 老 `?share=` 保留读取**一个版本**，由调用方提示升级；token 只用于调用一次
 * `POST /api/share-sessions` 换取 HttpOnly cookie，之后 REST / WS 都不再携带 token。
 */
function readShareToken(): { token: string | null; legacy: boolean } {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  const fromHash = new URLSearchParams(hash).get("share");
  if (isValidShareToken(fromHash)) return { token: fromHash, legacy: false };

  const fromQuery = new URLSearchParams(window.location.search).get("share");
  if (isValidShareToken(fromQuery)) return { token: fromQuery, legacy: true };
  return { token: null, legacy: false };
}

/** 读取并清除“分享会话被服务端终止”的一次性标记（由 BoardCollab 写入后整页重载）。 */
function takeShareEndedReason(): string | null {
  try {
    const value = sessionStorage.getItem("wb:shareEnded");
    if (value) sessionStorage.removeItem("wb:shareEnded");
    return value;
  } catch {
    return null;
  }
}

/** 换取会话成功后立刻把 token 从地址栏抹掉：截图 / 复制地址 / 历史记录都不再带它。 */
function clearShareTokenFromUrl(legacy: boolean): void {  const url = new URL(window.location.href);
  if (legacy) url.searchParams.delete("share");
  const hash = url.hash.startsWith("#") ? url.hash.slice(1) : "";
  if (hash) {
    const params = new URLSearchParams(hash);
    params.delete("share");
    url.hash = params.toString();
  }
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

const BANNER_KEY = "wb:saveBannerDismissed";

function readBannerDismissed(): boolean {
  try {
    return sessionStorage.getItem(BANNER_KEY) === "1";
  } catch {
    return false;
  }
}

/** 右侧属性列的折叠偏好：跨会话记住（刷新/重进板都保持用户选择） */
const INSPECTOR_COLLAPSED_KEY = "wb:inspectorCollapsed";

function readInspectorCollapsed(): boolean {
  try {
    return localStorage.getItem(INSPECTOR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeInspectorCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(INSPECTOR_COLLAPSED_KEY, collapsed ? "1" : "0");
  } catch {
    /* 隐私模式下写不进去就只在本次会话生效 */
  }
}
