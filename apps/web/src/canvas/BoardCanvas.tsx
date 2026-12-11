import { useCallback, useEffect, useRef, useState } from "react";
import { CaptureUpdateAction, Excalidraw, MainMenu } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  libraryFontOfExcalidrawId,
  libraryFontOfSlug,
  type AiDiagramPlan,
  type ElementOp,
  type LibraryFont,
  type SceneFontRef,
} from "@whiteboard/shared";
import type { AssetInfo } from "./assetApi";
import { AssetApiError, fetchAssetAsDataUrl } from "./assetApi";
import { canvasFileEntry, demoteGifFilesOnCanvas, getGifSource } from "./animatedGif";
import { isAllowedEmbedUrl } from "./embedPolicy";
import { installExcalidrawZhFallback } from "./excalidrawZhFallback";
import { installExcalidrawExternalLinks, PROJECT_REPO_URL } from "./excalidrawExternalLinks";
import { createOpBatcher, createOpDeriver } from "../collab/deriveOps";
import { buildAiDiagramElements } from "../board/aiDiagramElements";
import { restoreDefaultTemplates, useSeedLibrary } from "../library/useSeedLibrary";
import { setKnownLibraryItems } from "../library/persist";
import { NativeLibraryTools } from "../library/NativeLibraryTools";
import { tryOpenLibraryWindow } from "../library/openLibraryWindow";
import { emojiFileEntryFor } from "../library/emoji/assets";
import { assetOfFileId, assetOfId } from "../library/emoji/themes";
import {
  prepareBoardFonts,
  activateAccountFonts,
  activateBoardFonts,
  BASE_FONT_ID,
  registeredFontIds,
} from "../library/fonts/excalidrawFonts";
import {
  addInstalledFontsBatch,
  isFontInstalled,
  MAX_INSTALLED_FONTS,
} from "../library/fonts/installedFonts";
import { CanvasSearchIndex } from "./CanvasSearchIndex";
import { MissingFontsBanner, type FontFillNotice, type MissingFont } from "./MissingFontsBanner";
import { IconBoard } from "../ui/icons";
import type { Period } from "../home/usePeriod";

/** 画布内的中性配置：白底、新建元素默认描边为品牌色（视觉方案 §5.2）。网格默认关闭，不设 gridSize。 */
const CANVAS_INITIAL_DATA = {
  appState: {
    viewBackgroundColor: "#ffffff",
    currentItemStrokeColor: "#a85c7c",
    /*
     * 素材库侧栏一开始就按 docked 渲染。
     * 原生侧栏会先以浮动形态出现，而素材册接管（类别条 + 两列模板卡）只认 docked
     * 面板；等场景 restore() 把偏好改成 true 再接管，中间就会露出一版原生侧栏，
     * 看起来像「先换一版样式再变成最终样子」。
     */
    defaultSidebarDockedPreference: true,
  },
};

/** 图片落画布时的最大显示尺寸（超出按比例缩小，不放大） */
const MAX_IMAGE_W = 720;
const MAX_IMAGE_H = 540;

/**
 * 四档纸色温度。晨/暮只给「默认白纸」加一层极浅的温度，不写元素、不广播；
 * 夜档交给 Excalidraw 的深色反色，这里的值只用于遮罩与外壳对齐。
 */
const PAPER_TINT: Record<Period, string> = {
  dawn: "#fbfdff",
  day: "#ffffff",
  dusk: "#fdf8f1",
  night: "#101828",
};

export type BoardCanvasHandle = {
  getElements: () => readonly any[];
  /**
   * 远端回放：先把派生基线重置成这份元素，再 `updateScene(NEVER)`。
   * 基线同步保证 `onChange` 不会把远端改动当成新 op 再发回去；
   * 另外 `updateScene` 可能触发一次内部规范化，因此吞掉紧随其后的那一帧 onChange，
   * 只把它当作新的基线（避免把远端回放"回声"成 op）。
   */
  applyRemoteElements: (elements: readonly any[]) => void;
  /**
   * 插入一张已上传完成的图片（v1.1）。调用前必须已经拿到 dataURL，
   * 这样 `addFiles` 与元素同帧生效，不会出现"元素有了但文件没有"的闪烁。
   * `point` 是视口坐标（拖拽/按钮用），不传则落在视口中心。
   */
  insertImage: (
    asset: Pick<AssetInfo, "id" | "width" | "height" | "mime">,
    dataUrl: string,
    point?: { clientX: number; clientY: number } | null,
    size?: { width: number; height: number },
  ) => void;
  /**
   * 云端载入：整板替换当前画布。
   * 走普通 `updateScene`（不重置派生基线），差异由 `onChange` 派生成本地 op 提交，
   * 因此载入结果会像用户手动改画一样同步给协作者，而不是只在本标签页可见。
   */
  replaceElements: (elements: readonly any[]) => void;
  /**
   * AI 可编辑图表：把服务端 plan 转成原生 Excalidraw 元素后整体插入视口中心。
   * 返回 false 表示画布未就绪或 plan 无法转换；调用方提示重试，画布保持原样。
   */
  insertAiDiagram: (plan: AiDiagramPlan) => boolean;
};

type Props = {
  initialElements: readonly any[];
  /** 当前画板 id：缺字提示的关闭状态、跳转字体页与板级字体地址都要用它 */
  boardId?: string;
  /**
   * 快照/本地缓存随场景携带的字体映射（数字 id → slug）。
   * 缺省时按元素和本地目录现算，老数据也能工作。
   */
  fontManifest?: readonly SceneFontRef[];
  /** 覆盖后的有效时辰：夜档给 Excalidraw 深色，晨/暮只给默认白纸加一层温度 */
  period: Period;
  viewModeEnabled?: boolean;
  /** 分享 token：拉取图片字节时用于通过权限判定 */
  shareToken?: string | null;
  onApiReady?: (api: ExcalidrawImperativeAPI, handle: BoardCanvasHandle) => void;
  /** 一批合并后的元素级 op */
  onOps?: (ops: ElementOp[]) => void;
  /** 云端载入入口（与库主菜单的「打开…」并列）；传 null 时不渲染，游客/只读看不到 */
  onCloudLoad?: (() => void) | null;
  /** 属性面板是否收起：驱动主菜单「属性面板」项的勾选态 */
  inspectorCollapsed?: boolean;
  /** 主菜单「属性面板」：展开面板（已展开时点击无副作用） */
  onOpenInspector?: () => void;
  /** 表情包插入：登录且可编辑时走服务端上传，刷新/协作都能看到 */
  canPersistEmoji?: boolean;
  onUploadEmojiImage?: (
    file: File,
    point: { clientX: number; clientY: number } | null,
    size?: { width: number; height: number },
  ) => Promise<boolean>;
};

let nonceSeed = 0;
const nextNonce = () => {
  nonceSeed = (nonceSeed + 1) % 1_000_000;
  return Math.floor(Math.random() * 1_000_000_000) + nonceSeed;
};

const elementId = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `img_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

/** 场景指纹（id + 版本三元组）：只用于判断某一帧 onChange 是否就是刚回放的那份场景 */
const sceneKeyOf = (elements: readonly any[]) =>
  elements
    .map((el) => `${el.id}:${el.version}:${el.versionNonce}:${el.isDeleted ? 1 : 0}`)
    .join("|");

/**
 * 渲染与派生解耦：本组件只负责把 `onChange` 的全量数组交给 `deriveOps`，
 * 再由 50ms 静默 flush（或 pointerup 立即 flush）交出批量 op。
 *
 * v1.1 起承担图片的"文件侧"：本地插入时先 `addFiles` 再 `updateScene`；
 * 远端/快照里的图片元素只带 `fileId`（= assetId），由这里按签名 URL 拉回字节补进 `addFiles`，
 * 元素先到、字节后到时会有背压重试，不会留下永久破图。
 */
export function BoardCanvas({ initialElements, boardId, fontManifest, period, viewModeEnabled, shareToken, onApiReady, onOps, onCloudLoad, inspectorCollapsed, onOpenInspector, canPersistEmoji, onUploadEmojiImage }: Props) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  /**
   * 画布自己的时辰：夜间跨档时故意比 chrome 慢 140ms，让纸色遮罩先淡入，
   * 把 `filter: invert()` 的硬切藏在峰值里；晨/昼/暮之间直接跟随。
   */
  const [themePeriod, setThemePeriod] = useState<Period>(period);
  const prevPeriodRef = useRef(period);
  const [paperFlash, setPaperFlash] = useState<{ key: number; color: string } | null>(null);
  /** 素材库 hook 需要 api 作为依赖，ref 变化不会触发重渲染，这里额外存一份 state */
  const [excalidrawApi, setExcalidrawApi] = useState<ExcalidrawImperativeAPI | null>(null);
  /**
   * 账号字体必须在 `<Excalidraw>` 首次渲染前注册：字体选择器在首帧
   * `useMemo(..., [])` 里读取注册表，挂载后再注册不会出现在列表里。
   */
  const [fontsReady, setFontsReady] = useState(false);
  /** 场景里引用了当前账号未添加的字体（数字 id → 展示名） */
  const [missingFonts, setMissingFonts] = useState<MissingFont[]>([]);
  /** 「一键补齐」进行中与结果提示（含上限反馈） */
  const [fontFillBusy, setFontFillBusy] = useState(false);
  const [fontFillNotice, setFontFillNotice] = useState<FontFillNotice | null>(null);
  /** 已手动关闭的提示签名；同时写入 sessionStorage，刷新后不再打扰 */
  const [dismissedSigs, setDismissedSigs] = useState<Set<string>>(() => new Set());
  const missingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const missingSigRef = useRef("");
  // 接管素材库的加载/保存：内容来自 localStorage，首次为空时播种首批 P0 模板
  useSeedLibrary(excalidrawApi);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const deriverRef = useRef(createOpDeriver());
  const onOpsRef = useRef(onOps);
  onOpsRef.current = onOps;
  const shareTokenRef = useRef(shareToken);
  shareTokenRef.current = shareToken;
  const batcherRef = useRef(
    createOpBatcher({
      onFlush: (ops) => onOpsRef.current?.(ops),
    }),
  );
  /** 远端回放触发的下一帧 onChange 只同步基线，不产出 op */
  const suppressDeriveRef = useRef(0);
  const suppressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 最近一次远端回放的场景指纹：用来区分"回放帧"和夹在其中的用户本地改动 */
  const remoteSceneKeyRef = useRef("");
  /** 正在拉取字节的 fileId，避免同一张图并发重复请求 */
  const loadingFilesRef = useRef(new Set<string>());
  /** 正在从素材库重建字节的表情包 fileId（含历史 `emoji:<id>` 格式） */
  const loadingEmojiRef = useRef(new Set<string>());

  /** 数字 id → 目录条目：优先用场景携带的 slug（别的部署可能发布过更多字体），再回退本地目录 */
  const sceneFontForId = useCallback(
    (id: number): LibraryFont | undefined => {
      const slug = fontManifest?.find((item) => item.id === id)?.slug;
      return (slug ? libraryFontOfSlug(slug) : undefined) ?? libraryFontOfExcalidrawId(id);
    },
    [fontManifest],
  );

  /** 已尝试自动加载的场景字体 id：失败也不在每次 onChange 重试 */
  const sceneFontAttemptsRef = useRef(new Set<number>());

  /**
   * 打开别人保存的板 / 旧快照时，把场景文本实际用到的字体按映射**只为显示**注册进来。
   *
   * 走板级字体接口：能读这块板即可取字形，不写入账号收藏、不占 20 款上限。
   * 这样换账号 / 换机器打开时不会再回退成默认字体，也不会替用户静默「安装」字体。
   */
  const autoActivateSceneFonts = useCallback(
    async (elements: readonly any[]) => {
      if (!boardId) return;
      const registered = registeredFontIds();
      const pending = new Map<number, LibraryFont>();
      let sampleText = "";
      for (const element of elements) {
        if (element?.isDeleted || element?.type !== "text") continue;
        const id = Number((element as { fontFamily?: unknown }).fontFamily);
        if (!Number.isFinite(id) || id < BASE_FONT_ID) continue;
        const text = String((element as { text?: unknown }).text ?? "");

        if (pending.has(id)) {
          sampleText += text;
          continue;
        }
        if (registered.has(id) || sceneFontAttemptsRef.current.has(id)) continue;
        const font = sceneFontForId(id);
        if (!font) continue;
        sceneFontAttemptsRef.current.add(id);
        pending.set(id, font);
        sampleText += text;
      }
      if (pending.size === 0) return;
      try {
        await activateBoardFonts([...pending.values()], boardId, sampleText.slice(0, 2000));
      } catch (err) {
        console.warn("[fonts] 画板字体自动加载失败", err);
      }
    },
    [boardId, sceneFontForId],
  );

  /**
   * 扫描场景文本引用的字体 id：**账号未添加**（或素材册里没有）的进入提示。
   * 已通过板级接口自动显示的场景字体仍会提示，因为「显示」不等于「添加到账号」；
   * 是否占用 20 款上限由用户点击补齐时再决定。
   */
  const scanMissingFonts = useCallback(
    (elements: readonly any[]) => {
      void autoActivateSceneFonts(elements);

      const ids = new Set<number>();
      for (const element of elements) {
        if (element?.isDeleted || element?.type !== "text") continue;
        const id = Number((element as { fontFamily?: unknown }).fontFamily);
        if (!Number.isFinite(id) || id < BASE_FONT_ID) continue;
        const font = sceneFontForId(id);
        if (!font || !isFontInstalled(font.slug)) ids.add(id);
      }
      const sorted = [...ids].sort((a, b) => a - b);
      const signature = sorted.join(",");
      if (signature === missingSigRef.current) return;
      missingSigRef.current = signature;
      // 缺口集合变了，上一次「已补齐/因上限未装」的结果不再对应当前场景
      setFontFillNotice(null);
      setMissingFonts(
        sorted.map((id) => ({
          id,
          name: sceneFontForId(id)?.name ?? `未知字体（ID ${id}）`,
        })),
      );
    },
    [autoActivateSceneFonts, sceneFontForId],
  );

  /** 连续编辑时 200ms 合并一次扫描，避免每帧遍历场景 */
  const scheduleMissingScan = useCallback(
    (elements: readonly any[]) => {
      if (missingTimerRef.current !== null) clearTimeout(missingTimerRef.current);
      missingTimerRef.current = setTimeout(() => scanMissingFonts(elements), 200);
    },
    [scanMissingFonts],
  );

  useEffect(() => {
    return () => {
      if (missingTimerRef.current !== null) clearTimeout(missingTimerRef.current);
    };
  }, []);

  // 字体注册完成后先扫一遍初始场景；后续增量由 onChange 触发
  useEffect(() => {
    if (fontsReady) scanMissingFonts(initialElements);
  }, [fontsReady, initialElements, scanMissingFonts]);

  /**
   * 一键补齐：把本板实际用到、且账号还没有的字体一次装完。
   * 服务端按剩余名额决定装哪些；被上限挡下的会在提示里逐款列出。
   * 装完立即走注册链路并加载字形，画板无需刷新。
   */
  const fillMissingFonts = useCallback(async () => {
    if (fontFillBusy) return;

    const unknownNames = missingFonts.filter((font) => !sceneFontForId(font.id)).map((font) => font.name);
    const slugs = [
      ...new Set(
        missingFonts.flatMap((font) => {
          const item = sceneFontForId(font.id);
          return item ? [item.slug] : [];
        }),
      ),
    ];

    setFontFillNotice(null);
    if (slugs.length === 0) {
      setFontFillNotice({
        kind: "error",
        installedNames: [],
        blockedNames: [],
        unknownNames,
        limit: MAX_INSTALLED_FONTS,
        used: 0,
        message: "当前画板使用的字体不在素材册中，无法自动补齐。",
      });
      return;
    }

    setFontFillBusy(true);
    try {
      const result = await addInstalledFontsBatch(slugs);
      // 已拥有的字体也重新激活一次：可能是开板时字体加载超时，点击补齐正好补上
      const activateFonts = [...new Set([...result.installed, ...result.already])].flatMap((slug) => {
        const font = libraryFontOfSlug(slug);
        return font ? [font] : [];
      });

      if (activateFonts.length > 0) {
        const elements = (apiRef.current?.getSceneElements() ?? initialElements) as readonly any[];
        const activeIds = new Set(activateFonts.map((font) => font.excalidrawId));
        const sampleText = elements
          .filter(
            (element) =>
              !element?.isDeleted &&
              element?.type === "text" &&
              activeIds.has(Number((element as { fontFamily?: unknown }).fontFamily)),
          )
          .map((element) => String((element as { text?: unknown }).text ?? ""))
          .join("")
          .slice(0, 2000);

        await activateAccountFonts(activateFonts, sampleText);
        apiRef.current?.refresh();
        scanMissingFonts((apiRef.current?.getSceneElements() ?? initialElements) as readonly any[]);
      }

      setFontFillNotice({
        kind: result.blocked.length > 0 ? "partial" : "success",
        installedNames: result.installed.map((slug) => libraryFontOfSlug(slug)?.name ?? slug),
        blockedNames: result.blocked.map((slug) => libraryFontOfSlug(slug)?.name ?? slug),
        unknownNames,
        limit: result.limit,
        used: result.used,
      });
    } catch (err) {
      setFontFillNotice({
        kind: "error",
        installedNames: [],
        blockedNames: [],
        unknownNames,
        limit: MAX_INSTALLED_FONTS,
        used: 0,
        message: err instanceof Error ? err.message : "一键补齐失败，请稍后再试。",
      });
    } finally {
      setFontFillBusy(false);
    }
  }, [fontFillBusy, initialElements, missingFonts, scanMissingFonts, sceneFontForId]);

  /**
   * 把场景里缺字节的图片元素补齐；元素先到/字节慢到都靠这里收敛。
   *
   * 两类来源：
   * 1. 表情包元素（fileId 以 `emoji:` / `emoji_` 开头）：字节不在服务端，
   *    按 fileId 反查素材后从内置静态资源或 IndexedDB 原图重建；游客插入、
   *    刷新重开、协作端拿到远端 op 都走这条路。
   * 2. 普通图片元素（fileId = 服务端资产 id）：按签名地址拉回字节。
   */
  const ensureImageFiles = useCallback((api: ExcalidrawImperativeAPI, delayMs = 0) => {
    const run = () => {
      if (apiRef.current !== api) return;
      const files = api.getFiles() as Record<string, unknown>;
      const images = api.getSceneElements().filter((el) => el.type === "image" && !el.isDeleted);
      for (const element of images) {
        const fileId = (element as { fileId?: string }).fileId;
        if (!fileId || files[fileId] || loadingFilesRef.current.has(fileId)) continue;

        // 表情包：fileId 是本地语义 id，服务端没有对应资产，必须从素材库重建
        if (fileId.startsWith("emoji:") || fileId.startsWith("emoji_")) {
          if (loadingEmojiRef.current.has(fileId)) continue;
          const asset =
            assetOfId((element as { customData?: { emojiId?: string } }).customData?.emojiId ?? null) ??
            assetOfFileId(fileId);
          if (!asset) continue;
          loadingEmojiRef.current.add(fileId);
          void emojiFileEntryFor(asset, fileId)
            .then((entry) => {
              if (apiRef.current !== api) return;
              // 动图：画布注册透明占位，真实字节留给叠加层
              api.addFiles([canvasFileEntry(entry) as any]);
            })
            .catch((err) => {
              console.warn("[emoji] 表情包原图恢复到画布失败", fileId, err);
            })
            .finally(() => loadingEmojiRef.current.delete(fileId));
          continue;
        }

        loadingFilesRef.current.add(fileId);
        void loadOneFile(api, fileId, shareTokenRef.current)
          .catch((err) => {
            // 失败只影响这一张图；不抛到画布，不阻塞其他操作
            console.warn("[asset] 图片文件加载失败", fileId, err);
          })
          .finally(() => loadingFilesRef.current.delete(fileId));
      }
    };

    if (delayMs > 0) {
      setTimeout(run, delayMs);
    } else {
      run();
    }
  }, []);

  const handle: BoardCanvasHandle = {
    getElements: () => apiRef.current?.getSceneElements() ?? [],
    applyRemoteElements: (elements) => {
      suppressDeriveRef.current += 1;
      remoteSceneKeyRef.current = sceneKeyOf(elements);
      if (suppressTimerRef.current !== null) clearTimeout(suppressTimerRef.current);
      // 兜底：极端情况下 updateScene 没有触发 onChange，别把后续用户改动一起吞掉
      suppressTimerRef.current = setTimeout(() => {
        suppressTimerRef.current = null;
        suppressDeriveRef.current = 0;
      }, 200);
      deriverRef.current.reset(elements as any);
      apiRef.current?.updateScene({
        elements: elements as any,
        captureUpdate: CaptureUpdateAction.NEVER,
      });
      if (apiRef.current) ensureImageFiles(apiRef.current, 20);
    },
    replaceElements: (elements) => {
      const api = apiRef.current;
      if (!api) return;
      api.updateScene({
        elements: elements as any,
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      ensureImageFiles(api, 20);
    },
    insertImage: (asset, dataUrl, point, size) => {
      const api = apiRef.current;
      if (!api) return;

      const scale = Math.min(1, MAX_IMAGE_W / Math.max(1, asset.width), MAX_IMAGE_H / Math.max(1, asset.height));
      const width = size ? Math.max(1, Math.round(size.width)) : Math.max(1, Math.round(asset.width * scale));
      const height = size ? Math.max(1, Math.round(size.height)) : Math.max(1, Math.round(asset.height * scale));

      const state = api.getAppState();
      const rect = containerRef.current?.getBoundingClientRect();
      const zoom = state.zoom.value || 1;
      let x: number;
      let y: number;
      if (point && rect) {
        x = (point.clientX - rect.left) / zoom - state.scrollX;
        y = (point.clientY - rect.top) / zoom - state.scrollY;
      } else {
        const viewW = rect?.width ?? 0;
        const viewH = rect?.height ?? 0;
        x = viewW / 2 / zoom - state.scrollX;
        y = viewH / 2 / zoom - state.scrollY;
      }

      const element = {
        id: elementId(),
        type: "image",
        x: Math.round(x - width / 2),
        y: Math.round(y - height / 2),
        width,
        height,
        angle: 0,
        strokeColor: "transparent",
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 0,
        strokeStyle: "solid",
        roughness: 0,
        opacity: 100,
        roundness: null,
        seed: nextNonce(),
        version: 1,
        versionNonce: nextNonce(),
        index: null,
        isDeleted: false,
        groupIds: [],
        frameId: null,
        boundElements: null,
        updated: Date.now(),
        link: null,
        locked: false,
        customData: { assetId: asset.id },
        fileId: asset.id,
        status: "saved",
        scale: [1, 1],
        crop: null,
      };

      // 元素先进场景再 addFiles：库的 addFiles 末尾会扫一遍场景图片并解码，
      // 先 addFiles 的话扫描不到刚插入的元素，只能等兜底刷新，先闪一段灰底占位。
      api.updateScene({
        elements: [...api.getSceneElements(), element as any],
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      api.addFiles([
        canvasFileEntry({
          id: asset.id,
          mimeType: asset.mime,
          dataURL: dataUrl,
          created: Date.now(),
          lastRetrieved: Date.now(),
          version: 1,
        }) as any,
      ]);
    },
    insertAiDiagram: (plan) => {
      const api = apiRef.current;
      if (!api) return false;

      // 先在内存里完整构建；任何失败都不碰画布，避免落半成品
      let built: ReturnType<typeof buildAiDiagramElements>;
      try {
        built = buildAiDiagramElements(plan);
      } catch (err) {
        console.warn("[ai-diagram] 图表元素构建失败", err);
        return false;
      }

      const state = api.getAppState();
      const rect = containerRef.current?.getBoundingClientRect();
      const zoom = state.zoom.value || 1;
      const centerX = rect ? rect.width / 2 / zoom - state.scrollX : 0;
      const centerY = rect ? rect.height / 2 / zoom - state.scrollY : 0;
      const dx = centerX - (built.minX + built.width / 2);
      const dy = centerY - (built.minY + built.height / 2);
      const elements = built.elements.map((element) => ({
        ...element,
        x: (typeof element.x === "number" ? element.x : 0) + dx,
        y: (typeof element.y === "number" ? element.y : 0) + dy,
      }));

      api.updateScene({
        elements: [...api.getSceneElements(), ...elements],
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
      return true;
    },
  };

  /**
   * 注意：**不要**把缓存元素塞进 `initialData`。
   * Excalidraw 对 `initialData` 会走 restore 路径（会升级元素版本），
   * 导致首次 onChange 与缓存里的 element 版本不一致，被派生层当成"用户改动"回传，
   * 多端之间形成 op 回声循环。这里先挂空画布，API 就绪后再用 updateScene 无损灌入。
   */
  useEffect(
    () => () => {
      if (suppressTimerRef.current !== null) clearTimeout(suppressTimerRef.current);
    },
    [],
  );

  /**
   * Excalidraw 0.18.1 默认 iframe 渲染有两个限制：
   * 1. 写死了 `scrolling="no"`，浏览器据此禁止卡片内滚动；
   * 2. 对非白名单站点不给 `allow-same-origin`，iframe 变成不透明源，
   *    站点自身的 localStorage/sessionStorage/cookie 访问会抛 SecurityError，
   *    不少 SPA 启动即崩溃成白卡片。
   *
   * 这里在 iframe 挂载后移除 scrolling，并对「跨源且 src 为 http(s)」的 iframe
   * 补上 allow-same-origin。同源嵌入与 srcdoc（document 类型）保持原沙箱，
   * 避免 allow-scripts + allow-same-origin 在同源场景下构成沙箱逃逸。
   * 属性被改后 React 不会重复写回：虚拟 DOM 中的 props 未变化，不会产生 diff。
   */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const isCrossOriginHttpSrc = (src: string | null) => {
      if (!src) return false;
      try {
        const url = new URL(src, window.location.href);
        if (url.protocol !== "http:" && url.protocol !== "https:") return false;
        return url.origin !== window.location.origin;
      } catch {
        return false;
      }
    };
    const relaxEmbedIframes = () => {
      root.querySelectorAll<HTMLIFrameElement>("iframe.excalidraw__embeddable").forEach((iframe) => {
        iframe.removeAttribute("scrolling");
        const sandbox = iframe.getAttribute("sandbox");
        const src = iframe.getAttribute("src");
        if (!sandbox || sandbox.includes("allow-same-origin")) return;
        if (!isCrossOriginHttpSrc(src) || !src) return;
        iframe.setAttribute("sandbox", `${sandbox} allow-same-origin`);
        // sandbox 变更只对下一次导航生效；首次文档仍是不透明源。
        // 等首次 load 完成后再赋一次 src，确保第二次导航使用新沙箱；只重载一次。
        if (iframe.dataset.embedSandboxRelaxed !== "1") {
          iframe.dataset.embedSandboxRelaxed = "1";
          iframe.addEventListener(
            "load",
            () => {
              const currentSrc = iframe.getAttribute("src");
              if (currentSrc) iframe.setAttribute("src", currentSrc);
            },
            { once: true },
          );
        }
      });
    };
    relaxEmbedIframes();
    const observer = new MutationObserver(relaxEmbedIframes);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["scrolling", "sandbox"],
    });
    return () => observer.disconnect();
  }, []);

  // 账号字体：先拉收藏再注册，失败/超时也继续渲染画板（只是没有自定义字体）
  useEffect(() => {
    let alive = true;
    void prepareBoardFonts()
      .catch((err) => console.warn("[fonts] 账号字体加载失败", err))
      .finally(() => {
        if (alive) setFontsReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // 库自带 zh-CN 语言包未覆盖的新词条：整包切换后仍有少量英文回退，这里做兜底替换
  useEffect(() => installExcalidrawZhFallback(), []);

  // 帮助弹窗里的「发现问题？提交反馈」由库写死指向官方仓库，这里改到本项目 issues
  useEffect(() => installExcalidrawExternalLinks(), []);

  // GIF 动图：canvas 只画首帧，这里用 DOM 叠加层播放原始 GIF
  useEffect(() => {
    if (!excalidrawApi || !containerRef.current) return;
    return installAnimatedGifLayer(excalidrawApi, containerRef.current);
  }, [excalidrawApi]);

  useEffect(() => {
    const flush = () => batcherRef.current.flushNow();
    window.addEventListener("pointerup", flush);
    window.addEventListener("pointercancel", flush);
    window.addEventListener("blur", flush);
    return () => {
      window.removeEventListener("pointerup", flush);
      window.removeEventListener("pointercancel", flush);
      window.removeEventListener("blur", flush);
      batcherRef.current.dispose();
    };
  }, []);

  // 夜档进出时先落纸色遮罩，再切 Excalidraw 的 theme；晨/昼/暮直接跟随
  useEffect(() => {
    if (prevPeriodRef.current === period) return;
    prevPeriodRef.current = period;

    const crossesNight = period === "night" || themePeriod === "night";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 标签页在后台、或 reduce：跳过遮罩，回来即是目标值
    if (!crossesNight || reduce || document.visibilityState !== "visible") {
      setThemePeriod(period);
      return;
    }

    setPaperFlash({ key: Date.now(), color: PAPER_TINT[period] });
    const timer = window.setTimeout(() => setThemePeriod(period), 140);
    return () => window.clearTimeout(timer);
  }, [period, themePeriod]);

  // 遮罩播完自动移除（总时长与 CSS 动画一致）
  useEffect(() => {
    if (!paperFlash) return;
    const timer = window.setTimeout(() => setPaperFlash(null), 460);
    return () => window.clearTimeout(timer);
  }, [paperFlash]);

  // 晨/暮的纸色温度：只接管默认白与我们自己设过的纸色，用户自定义背景一律不动
  useEffect(() => {
    if (!excalidrawApi || themePeriod === "night") return;
    const target = PAPER_TINT[themePeriod];
    const current = excalidrawApi.getAppState().viewBackgroundColor;
    if (current === target) return;
    if (current !== "#ffffff" && current !== PAPER_TINT.dawn && current !== PAPER_TINT.dusk) return;
    excalidrawApi.updateScene({ appState: { viewBackgroundColor: target } });
  }, [excalidrawApi, themePeriod]);

  // 字体注册完成前先挂空容器，避免 Excalidraw 提前渲染字体选择器
  if (!fontsReady) {
    return (
      <div
        ref={containerRef}
        aria-busy="true"
        style={{ height: "100%", width: "100%", position: "relative" }}
      />
    );
  }

  const missingSignature = missingFonts.map((font) => font.id).join(",");
  const missingDismissKey = `wb:missing-fonts:${boardId ?? "board"}:${missingSignature}`;
  const missingDismissed =
    missingFonts.length > 0 &&
    (dismissedSigs.has(missingDismissKey) ||
      (typeof window !== "undefined" && window.sessionStorage.getItem(missingDismissKey) === "1"));

  return (
    <div ref={containerRef} style={{ height: "100%", width: "100%", position: "relative" }}>
      <Excalidraw
        // 夜档交给库的反色：静态 canvas 与 GIF 叠层走同一份 filter，导出仍白底
        theme={themePeriod === "night" ? "dark" : "light"}
        excalidrawAPI={(api) => {
          apiRef.current = api;
          setExcalidrawApi(api);
          // Excalidraw 刚挂载时还会初始化场景；下一拍再把缓存/快照灌入，
          // 否则 updateScene 会被后续初始化覆盖（表现为刷新后画布空白，直到补拉回来）。
          setTimeout(() => {
            if (apiRef.current !== api) return;
            handle.applyRemoteElements(initialElements);
            onApiReady?.(api, handle);
          }, 0);
        }}
        initialData={CANVAS_INITIAL_DATA}
        // 侧栏卡片按 DOM 顺序对齐素材库数组；导入/恢复默认后必须立刻换基线，
        // 否则索引一错，模板卡会显示成同位置的其它素材。
        onLibraryChange={(items) => setKnownLibraryItems(items)}
        // 整包切到库自带简体中文语言包：右键菜单、属性面板、弹窗、工具栏提示
        // 全部走库内翻译，不在外面逐条覆盖。
        langCode="zh-CN"
        // 自托管放行策略：拖入/粘贴/超链接弹窗统一走这里，任意 https 地址可作为嵌入元素；
        // 非 https 与非法地址仍返回 false，保持原来的拦截行为。
        validateEmbeddable={isAllowedEmbedUrl}
        viewModeEnabled={viewModeEnabled ?? false}
        // 内置 image 工具走"本地 base64 + 元素"路径，协作者拿不到字节；统一收口到自研上传入口
        UIOptions={{
          tools: { image: false },
          // 停止按宽度推断「放不放得下」：属性面板停靠后 `.excalidraw` 会收窄 272px
          // （见 excalidraw-theme.css 的 --wb-inspector-w），1200 宽窗口下只剩 928px，
          // 低于之前的 1000 断点 → `canFitSidebar` 为 false。库在
          // `addElementsFromPasteOrLibrary` 里用这个值决定插入后是否保留 openSidebar，
          // 于是插入一次素材库就被关掉；侧栏的 useOutsideClick / Esc 也会因此退回到
          // 「点外面就关」。素材库要求只有用户主动关闭才消失，所以把它钉成恒为 true。
          dockedSidebarBreakpoint: 1,
        }}
        onChange={(elements) => {
          scheduleMissingScan(elements);
          if (suppressDeriveRef.current > 0) {
            suppressDeriveRef.current -= 1;
            // 远端回放只在 React 提交时回调一次，批量 updateScene 会让计数大于实际回调数；
            // 安全定时器必须在最后一次回放后兜底清零，**不能在这里清掉**，
            // 否则计数会永久残留，把用户后续的本地改动全部当成远端回放吞掉。
            if (remoteSceneKeyRef.current === sceneKeyOf(elements)) {
              // 这一帧确实来自远端回放/初始灌入：只把实际场景当作新基线
              deriverRef.current.reset(elements as any);
              return;
            }
            // 场景与最近一次回放不同：夹着用户的本地改动，正常派生，别丢 op
            suppressDeriveRef.current = 0;
          }
          const ops = deriverRef.current.derive(elements as any);
          batcherRef.current.push(ops);
        }}
      >
        {/* 用库的 MainMenu 组合项替换默认菜单：默认菜单原样保留，
            「从云端载入…」紧跟在「打开…」（本地文件）后面，两个来源并列。
            库自带的 Export / SaveAsImage 已去掉：导出统一走顶栏自研入口（§13.3），
            避免同一件事出现两套入口与两套口径。 */}
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          {onCloudLoad ? (
            <MainMenu.Item onSelect={onCloudLoad} icon={<IconBoard size={16} />}>
              从云端载入…
            </MainMenu.Item>
          ) : null}
          <MainMenu.DefaultItems.SaveToActiveFile />
          <MainMenu.DefaultItems.SearchMenu />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.Separator />
          {/* 只保留本项目仓库入口；官方 X / Discord / 关注我们 没有对应渠道，直接不渲染 */}
          <MainMenu.Group title="桜花白板链接">
            <MainMenu.ItemLink
              href={PROJECT_REPO_URL}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.99 3.24 9.22 7.74 10.71.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.15.68-3.81-1.34-3.81-1.34-.51-1.3-1.26-1.65-1.26-1.65-1.03-.71.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.65 1.23 3.29.94.1-.73.4-1.23.72-1.51-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.45.11-3.02 0 0 .95-.3 3.11 1.16.9-.25 1.87-.38 2.83-.38.96 0 1.93.13 2.83.38 2.16-1.46 3.11-1.16 3.11-1.16.62 1.57.23 2.73.11 3.02.73.79 1.17 1.8 1.17 3.04 0 4.35-2.66 5.31-5.19 5.59.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.79.55 4.5-1.5 7.73-5.72 7.73-10.71C23.25 5.48 18.27.5 12 .5z" />
                </svg>
              }
              aria-label="GitHub"
            >
              GitHub
            </MainMenu.ItemLink>
          </MainMenu.Group>
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
          {!viewModeEnabled ? (
            <>
              <MainMenu.Separator />
              <MainMenu.Item
                icon={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M3 6h8M15 6h2M3 14h2M9 14h8" />
                    <circle cx="13" cy="6" r="2" />
                    <circle cx="7" cy="14" r="2" />
                  </svg>
                }
                selected={!inspectorCollapsed}
                onSelect={onOpenInspector}
              >
                属性面板
              </MainMenu.Item>
              <MainMenu.Item
                onSelect={() => {
                  const api = apiRef.current;
                  if (api) restoreDefaultTemplates(api);
                }}
              >
                恢复默认模板
              </MainMenu.Item>
            </>
          ) : null}
        </MainMenu>
        {/* 原生 Library 的类别条 + 搜索：注入到侧栏顶部，只接管「展示哪些条目」，
            卡片、点击插入、拖拽、多选、删除仍走库的原生实现。 */}
        <NativeLibraryTools
          api={excalidrawApi}
          rootRef={containerRef}
          canPersistEmoji={canPersistEmoji}
          onUploadEmojiImage={onUploadEmojiImage}
          inspectorCollapsed={inspectorCollapsed}
        />
        {/* 「查找文本」页签的空态画布目录：只补空查询时的结果区，
            原生输入 / 结果列表 / Enter·↑↓·Esc·Ctrl+F 全部保留。 */}
        <CanvasSearchIndex api={excalidrawApi} rootRef={containerRef} />
      </Excalidraw>
      {paperFlash ? (
        <div
          key={paperFlash.key}
          className="wb-canvas__paper-flash"
          style={{ background: paperFlash.color }}
          aria-hidden="true"
        />
      ) : null}
      {fontFillNotice || (missingFonts.length > 0 && !missingDismissed) ? (
        <MissingFontsBanner
          fonts={missingFonts}
          busy={fontFillBusy}
          notice={fontFillNotice}
          onFill={() => void fillMissingFonts()}
          onOpenFonts={() => {
            // `from` 必须是完整站内路径：素材册按 `/board/<id>` 白名单校验后
            // 才能把「插入到画板 / 返回画板」带回原画板。
            const href = boardId
              ? `/library?scope=font&from=${encodeURIComponent(`/board/${boardId}`)}`
              : "/library?scope=font";
            // 优先独立窗口，原画板原样保留；被拦截时回退整页跳转
            if (tryOpenLibraryWindow(href)) return;
            window.location.assign(href);
          }}
          onDismiss={() => {
            setFontFillNotice(null);
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem(missingDismissKey, "1");
            }
            setDismissedSigs((prev) => new Set(prev).add(missingDismissKey));
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * GIF 动图叠加层。
 *
 * Excalidraw 把图片统一画在 canvas 上，canvas 只会绘制 GIF 的第一帧，所以插入后
 * 看起来是静态图。这里在静态 canvas 之上、交互 canvas 之下挂一个不接收指针事件的
 * DOM 层，用 <img> 播放原始 GIF；位置、缩放、旋转、透明度每帧跟随 appState。
 *
 * 只处理注册表里有真实 GIF 字节的元素（见 `animatedGif.ts`）：画布侧拿到的是全透明
 * 占位，不会画首帧，因此透明区域能透出下面的内容。导出 PNG/PDF、看板缩略图、主题封面
 * 仍由 canvas 生成，导出时会临时换回 GIF 字节，因此只能是首帧——这是有意的静态边界。
 */
function installAnimatedGifLayer(api: ExcalidrawImperativeAPI, root: HTMLElement): () => void {
  // 兜底：把仍以 GIF 字节注册的旧文件项换成透明占位，避免热更新/旧状态残留首帧
  demoteGifFilesOnCanvas(api);
  let layer: HTMLDivElement | null = null;
  const nodes = new Map<string, HTMLImageElement>();
  let frame = 0;
  let dark = false;

  const ensureLayer = (canvas: HTMLCanvasElement): HTMLDivElement => {
    if (layer?.isConnected) return layer;
    const next = document.createElement("div");
    next.className = "wb-gif-layer";
    next.setAttribute("aria-hidden", "true");
    Object.assign(next.style, {
      position: "absolute",
      overflow: "hidden",
      pointerEvents: "none",
      zIndex: "1",
    });
    // 挂在静态 canvas 的 wrapper 之后：同层级里排在静态 canvas 后面、交互 canvas 之前
    const wrapper = canvas.parentElement;
    if (wrapper?.parentElement) wrapper.after(next);
    else root.append(next);
    layer = next;
    // 极端情况下 React 重挂载会移除旧层，这里把仍在使用的节点搬到新层里
    for (const node of nodes.values()) next.append(node);
    return next;
  };

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const canvas = root.querySelector<HTMLCanvasElement>("canvas.excalidraw__canvas.static");
    if (!canvas) return;
    const target = ensureLayer(canvas);

    // 叠加层原点对齐静态 canvas 左上角，之后所有坐标都以画布像素为单位
    const canvasRect = canvas.getBoundingClientRect();
    const parent = target.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const originLeft = canvasRect.left - (parentRect?.left ?? 0) + (parent?.scrollLeft ?? 0);
    const originTop = canvasRect.top - (parentRect?.top ?? 0) + (parent?.scrollTop ?? 0);
    target.style.left = `${originLeft}px`;
    target.style.top = `${originTop}px`;
    target.style.width = `${canvasRect.width}px`;
    target.style.height = `${canvasRect.height}px`;

    // 夜间模式下库会给 canvas 套 invert 滤镜，叠加层要跟着套同一份，颜色才一致
    const isDark = Boolean(canvas.closest(".excalidraw")?.classList.contains("theme--dark"));
    if (isDark !== dark) {
      dark = isDark;
      target.style.filter = isDark ? getComputedStyle(canvas).filter : "none";
    }

    const files = api.getFiles();
    const appState = api.getAppState();
    const zoom = appState.zoom?.value || 1;
    const scrollX = appState.scrollX ?? 0;
    const scrollY = appState.scrollY ?? 0;
    const alive = new Set<string>();

    for (const element of api.getSceneElements()) {
      if (element.isDeleted || element.type !== "image") continue;
      const fileId = (element as { fileId?: string }).fileId ?? "";
      const file = files[fileId];
      // 优先用注册表里的真实 GIF；兜底兼容仍以 GIF mime 注册的旧文件项
      const source =
        getGifSource(fileId) ??
        (file && file.mimeType === "image/gif" && file.dataURL
          ? { mimeType: file.mimeType, dataURL: file.dataURL }
          : null);
      if (!source) continue;
      alive.add(element.id);

      let img = nodes.get(element.id);
      if (!img) {
        img = document.createElement("img");
        img.alt = "";
        img.draggable = false;
        img.decoding = "async";
        img.style.position = "absolute";
        nodes.set(element.id, img);
        target.append(img);
      }
      // 只在 dataURL 变化时换 src，避免每帧重设导致动画从头播放
      if (img.getAttribute("src") !== source.dataURL) img.src = source.dataURL;

      const width = element.width * zoom;
      const height = element.height * zoom;
      const left = (element.x + scrollX) * zoom;
      const top = (element.y + scrollY) * zoom;
      const visible =
        width > 0 &&
        height > 0 &&
        left + width > 0 &&
        top + height > 0 &&
        left < canvasRect.width &&
        top < canvasRect.height;
      if (!visible) {
        img.style.display = "none";
        continue;
      }

      img.style.display = "block";
      img.style.left = `${left}px`;
      img.style.top = `${top}px`;
      img.style.width = `${width}px`;
      img.style.height = `${height}px`;
      img.style.opacity = String((element.opacity ?? 100) / 100);
      // 与 Excalidraw 画布同一套变换：先按元素 scale 做镜像，再绕中心旋转
      const [scaleX, scaleY] = element.scale ?? [1, 1];
      img.style.transformOrigin = "50% 50%";
      img.style.transform = `rotate(${element.angle || 0}rad) scale(${scaleX}, ${scaleY})`;
    }

    for (const [id, node] of nodes) {
      if (alive.has(id)) continue;
      node.remove();
      nodes.delete(id);
    }
  };

  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    for (const node of nodes.values()) node.remove();
    nodes.clear();
    layer?.remove();
    layer = null;
  };
}

/**
 * 拉回一张图片的字节并塞进 `addFiles`。
 * "元素已同步但附件还没传完"的时序：403/404/5xx 都按退避重试，最多 4 次；
 * 4 次仍失败只放弃这一张（元素保留，刷新页面会再次尝试），不会卡住画布。
 */
async function loadOneFile(api: ExcalidrawImperativeAPI, assetId: string, shareToken: string | null | undefined): Promise<void> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (api.getFiles()[assetId]) return;
    try {
      const { dataUrl, mime } = await fetchAssetAsDataUrl(assetId, shareToken);
      api.addFiles([
        canvasFileEntry({
          id: assetId,
          mimeType: mime,
          dataURL: dataUrl,
          created: Date.now(),
          lastRetrieved: Date.now(),
          version: 1,
        }) as any,
      ]);
      return;
    } catch (err) {
      lastError = err;
      const retriable = err instanceof AssetApiError ? err.retriable || err.status === 404 : true;
      if (!retriable) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError;
}
