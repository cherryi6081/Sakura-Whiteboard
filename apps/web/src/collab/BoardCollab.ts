import { LIMITS, type ElementOp, type OpBatch } from "@whiteboard/shared";
import { decideResync } from "../store/cachePolicy";
import { fetchOpsPage, fetchSnapshot, type PulledOp } from "./boardApi";
import { mergeRemoteOps } from "./remoteMerge";
import {
  createBoardSocket,
  type AckBatchPayload,
  type AckPayload,
  type ApplyBatchPayload,
  type ApplyPayload,
  type BoardResetPayload,
  type BoardSocket,
  type ConnectionStatus,
  type CursorFramePayload,
  type JoinRole,
  type JoinedPayload,
  type MemberRemovedPayload,
  type MemberRolePayload,
  type PresentationEndPayload,
  type PresentationFramePayload,
  type PresentationLaserPayload,
  type PresentationStartPayload,
  type PresentationViewport,
  type PresentationViewportPayload,
  type PresenceStatePayload,
  type RejectedPayload,
} from "./socketClient";

export type SceneElement = {
  id: string;
  version: number;
  versionNonce: number;
  isDeleted?: boolean;
  [key: string]: unknown;
};

/** 渲染层交给协作层的窄接口：取当前场景 + 无损回放远端元素。 */
export type CanvasBridge = {
  getElements: () => readonly SceneElement[];
  applyRemoteElements: (elements: readonly SceneElement[]) => void;
};

/** 持久化缓存的窄接口（实现见 `store/cacheDb.ts`，便于替换/单测）。 */
export type CollabCache = {
  getSeq: (boardId: string) => Promise<number | null>;
  writeScene: (boardId: string, elements: readonly SceneElement[], seq: number) => Promise<void>;
  /** 增量落盘：只写本次变化的元素（`element` 为空表示删除），不整板重写 */
  writeElements: (
    boardId: string,
    changes: readonly { elementId: string; element: Record<string, unknown> | null }[],
    seq: number,
  ) => Promise<void>;
  enqueue: (boardId: string, ops: readonly ElementOp[]) => Promise<void>;
  listQueued: (boardId: string) => Promise<readonly { op: ElementOp }[]>;
  removeQueued: (opIds: readonly string[]) => Promise<void>;
  clearQueue: (boardId: string) => Promise<void>;
};

/** M3：远端光标按**连接**保存（同一用户多标签会有多条，各自位置不可合并）。 */
export type RemoteCursor = {
  connectionId: string;
  clientId: string;
  tabId: string | null;
  identity: string;
  color: string;
  /** 展示用昵称（登录用户为账号昵称，游客「游客」） */
  displayName: string;
  /** 该连接加入本板的时间，用于同色分组内的稳定排序 */
  joinedAt: number;
  x: number;
  y: number;
  at: number;
};

/** 演示状态：板级单例，`isPresenter` 由服务端下发的连接 id 与自己的连接 id 比对得出。 */
export type PresentationSnapshot = {
  boardId: string;
  presenterConnectionId: string;
  presenterIdentity: string;
  presenterDisplayName: string;
  frameIds: string[];
  index: number;
  frameId: string | null;
  startedAt: number;
  viewport: PresentationViewport | null;
  viewportAt: number;
  laser: { x: number; y: number; active: boolean; color: string; at: number } | null;
  isPresenter: boolean;
};

export type CollabSnapshot = {
  boardId: string;
  clientId: string;
  /** 服务端板名（join 时下发）：为空表示尚未握手，页面用本机记录兜底 */
  boardTitle: string | null;
  /** M3：本标签的 tabId 与浏览器级 guestId */
  tabId: string;
  guestId: string;
  status: ConnectionStatus;
  joined: boolean;
  role: JoinRole | "unknown";
  viewOnly: boolean;
  identity: string | null;
  serverSeq: number | null;
  submittedBatches: number;
  submittedOps: number;
  /** 持久化队列里尚未确认的 op 数（刷新后仍然存在） */
  queuedOps: number;
  appliedRemote: number;
  ignoredRemote: number;
  deferredRemote: number;
  lastApplySeq: number | null;
  lastAck: AckPayload | null;
  staleIds: string[];
  rejected: RejectedPayload[];
  /** 本地缓存的同步水位 */
  cacheSeq: number | null;
  synced: boolean;
  lastPullSince: number | null;
  lastPullCount: number;
  pullPages: number;
  resyncCount: number;
  lastPullResync: boolean;
  /** M3：按用户聚合的 presence（头像一个 + ×N 标签页） */
  presence: PresenceStatePayload | null;
  /** M3：按连接渲染的远端光标 */
  cursors: RemoteCursor[];
  /** 演示：进行中的 Frame 播放 / 跟随状态；没有演示时为 null */
  presentation: PresentationSnapshot | null;
  /** 被所有者移出：服务端已断开，停止重连并提示，不再假装"离线" */
  memberRemoved: boolean;
  /** 移出来源，用于区分「移出白板」与「移出空间」的提示 */
  memberRemovedScope: "board" | "space" | null;
};

export type BoardCollab = ReturnType<typeof createBoardCollab>;

const MAX_REJECTIONS = 20;
/** 补拉分页的安全上限：防止服务端异常导致死循环 */
const MAX_PULL_PAGES = 20;
/** 已本地确认的 opId，避免"先 ack 后落盘"的竞态在队列里留下幽灵记录 */
const MAX_SETTLED_IDS = 4000;
/** 远端光标上限（异常客户端刷光标也不至于把内存打爆） */
const MAX_CURSORS = 40;
/** 光标上行节流：约 16Hz，够顺滑又不至于每个 pointermove 都发一帧 */
const CURSOR_INTERVAL_MS = 60;
/**
 * 缓存落盘合并窗口。
 *
 * 写的是缓存而不是权威数据：400ms 的窗口让单元素拖动从「每 150ms 整板重写」
 * 降到「每 400ms 写 1 条」，代价是极端情况下刷新会丢掉最近 400ms 的本地编辑
 * （服务端权威数据不缺，重连补拉就能收敛）。
 */
const PERSIST_INTERVAL_MS = 400;

/**
 * M2-C5 协作控制器：
 *
 * - 上行：`BoardCanvas.onOps` → `submit`；**先落 IndexedDB 队列，再发 `op:submit`**，
 *   收到 `op:ack` / `ops:ack` / 终态 `op:rejected` 才从队列删除。断线与刷新都能续传，服务端按 `opId` 幂等。
 * - 下行：`ops:apply` 是批量事件（一个上行批次一条），批内按元素用 LWW 合并成最终态后**一次**
 *   `updateScene(NEVER)`，不进本地撤销栈；单条 `op:apply` 保留一个版本周期（补拉、胜者补发仍在用）。
 *   指针按下期间整批排队，抬指后与其它积压一起合并回放。
 * - 启动顺序：页面先用本地缓存渲染（`loadScene`），随后 `join` 拿服务端 `last_seq`，
 *   再用 `since = 本地缓存 seq` 调 REST 补拉；落后超过阈值或接口要求 `resync` 时整板快照重载。
 * - viewer 不产 op；服务端仍然独立拒绝写（见 server `resolveJoinRole`）。
 */
export function createBoardCollab(options: {
  boardId: string;
  viewOnly: boolean;
  clientId?: string;
  /** M3：每标签一条（sessionStorage） */
  tabId: string;
  /** M5-1：服务端签发的游客标识，仅用于 UI 展示；WS 不再上报它 */
  guestId: string;
  /** M5-2：分享链接明文 token（来自 `/board/:id#share=`，老 `?share=` 兼容一个版本），仅用于 REST/WS 的匿名访问 */
  shareToken?: string | null;
  cache: CollabCache;
  getBridge: () => CanvasBridge | null;
  onChange?: (snapshot: CollabSnapshot) => void;
}) {
  const clientId = options.clientId ?? `web_${globalThis.crypto.randomUUID().slice(0, 13)}`;
  const cache = options.cache;

  const state: CollabSnapshot = {
    boardId: options.boardId,
    clientId,
    boardTitle: null,
    tabId: options.tabId,
    guestId: options.guestId,
    status: "connecting",
    joined: false,
    role: "unknown",
    viewOnly: options.viewOnly,
    identity: null,
    serverSeq: null,
    submittedBatches: 0,
    submittedOps: 0,
    queuedOps: 0,
    appliedRemote: 0,
    ignoredRemote: 0,
    deferredRemote: 0,
    lastApplySeq: null,
    lastAck: null,
    staleIds: [],
    rejected: [],
    cacheSeq: null,
    synced: false,
    lastPullSince: null,
    lastPullCount: 0,
    pullPages: 0,
    resyncCount: 0,
    lastPullResync: false,
    presence: null,
    cursors: [],
    presentation: null,
    memberRemoved: false,
    memberRemovedScope: null,
  };

  const pendingRemote: ApplyPayload[] = [];
  const settledOpIds = new Set<string>();
  let pendingReplace: SceneElement[] | null = null;
  let pendingCacheSeq: number | null = null;
  let pointerDown = false;
  let flushTimer: ReturnType<typeof setTimeout> | null = null;
  let persistTimer: ReturnType<typeof setTimeout> | null = null;
  /**
   * 待增量落盘的元素：`null` 表示该元素已删除。
   * 直接复用 derive / 远端应用产出的 op，不再为了落盘整板克隆一遍场景。
   */
  const dirtyElements = new Map<string, Record<string, unknown> | null>();
  /** 被服务端限流后的补发定时器：op 仍在本地队列里，退避后整队重发（服务端按 opId 幂等） */
  let rateRetryTimer: ReturnType<typeof setTimeout> | null = null;
  let persistSeq: number | null = null;
  let socket: BoardSocket | null = null;
  let stopped = false;
  let lastCursorAt = 0;
  /** 演示视口 / 激光上行节流：与光标同一量级，避免高频 pointermove 打满通道 */
  let lastPresentationViewportAt = 0;
  let lastPresentationLaserAt = 0;
  /** 本连接的 socket.id：合帧后光标会广播给整个房间，渲染时过滤掉自己 */
  let selfConnectionId: string | null = null;

  const emit = () => {
    options.onChange?.({
      ...state,
      staleIds: [...state.staleIds],
      rejected: [...state.rejected],
      cursors: [...state.cursors],
      presentation: state.presentation
        ? { ...state.presentation, frameIds: [...state.presentation.frameIds] }
        : null,
      presence: state.presence
        ? {
            ...state.presence,
            users: state.presence.users.map((user) => ({
              ...user,
              tabIds: [...user.tabIds],
              connectionIds: [...user.connectionIds],
            })),
          }
        : null,
    });
  };

  /** 缓存操作失败不应该弄挂协作主链路：记录并继续。 */
  const safe = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch (err) {
      console.warn("[collab] 本地缓存操作失败", err);
      return fallback;
    }
  };

  const canWrite = () => {
    if (state.viewOnly) return false;
    if (state.role === "viewer") return false;
    // 尚未 joined 时不阻断：op 先落队列，等拿到角色后再决定发送或丢弃
    return true;
  };

  const refreshQueuedOps = async () => {
    const queued = await safe(() => cache.listQueued(state.boardId), []);
    state.queuedOps = queued.length;
    emit();
  };

  const markSettledMany = (opIds: readonly string[]) => {
    if (opIds.length === 0) return;
    for (const opId of opIds) settledOpIds.add(opId);
    if (settledOpIds.size > MAX_SETTLED_IDS) settledOpIds.clear();
    // 一条 100 op 的批量 ack 只做一次 IndexedDB 事务，而不是 100 次
    void safe(() => cache.removeQueued(opIds), undefined).then(refreshQueuedOps);
  };

  const markSettled = (opId: string) => markSettledMany([opId]);

  /**
   * 先落盘再发送。若 ack 比落盘更快（同一 tick 内），落盘完成后立刻按 `settledOpIds` 删除。
   */
  const persistEnqueue = async (ops: readonly ElementOp[]) => {
    await safe(() => cache.enqueue(state.boardId, ops), undefined);
    const settledNow = ops.filter((op) => settledOpIds.has(op.opId)).map((op) => op.opId);
    if (settledNow.length > 0) await safe(() => cache.removeQueued(settledNow), undefined);
    await refreshQueuedOps();
  };

  const persistSceneAndSeq = async (seq: number) => {
    const bridge = options.getBridge();
    if (!bridge) {
      pendingCacheSeq = Math.max(pendingCacheSeq ?? 0, seq);
      return;
    }
    const elements = bridge.getElements();
    await safe(() => cache.writeScene(state.boardId, elements, seq), undefined);
    state.cacheSeq = Math.max(state.cacheSeq ?? 0, seq);
    emit();
  };

  /** 记录一条 op 真正改到的元素，攒到合并窗口后只写这些（P0-1）。 */
  const markDirty = (op: ElementOp) => {
    dirtyElements.set(op.id, op.kind === "upsert" ? op.data : null);
  };

  const schedulePersist = (seq?: number) => {
    if (typeof seq === "number") persistSeq = Math.max(persistSeq ?? 0, seq);
    if (persistTimer !== null) return;
    persistTimer = setTimeout(() => {
      persistTimer = null;
      const target = persistSeq ?? state.cacheSeq ?? 0;
      persistSeq = null;
      if (dirtyElements.size === 0) return;
      const changes = [...dirtyElements].map(([elementId, element]) => ({ elementId, element }));
      dirtyElements.clear();
      void safe(() => cache.writeElements(state.boardId, changes, target), undefined).then(() => {
        state.cacheSeq = Math.max(state.cacheSeq ?? 0, target);
        emit();
      });
    }, PERSIST_INTERVAL_MS);
  };

  const submit = (ops: readonly ElementOp[]) => {
    if (ops.length === 0) return;
    if (!canWrite()) return;
    const batch: OpBatch = { boardId: state.boardId, clientId, ops: [...ops] };
    for (const op of ops) markDirty(op);

    if (!state.joined || !socket) {
      void persistEnqueue(ops);
      // 断线期间的本地编辑也要进整板缓存：刷新首帧应包含它们，
      // 否则只能等重连补发 op 后才出现（C5 缓存先行的回归项）。
      schedulePersist();
      emit();
      return;
    }

    socket.submit(batch);
    state.submittedBatches += 1;
    state.submittedOps += batch.ops.length;
    // 先落盘再等 ack：刷新/关闭标签时，未 ack 的 op 仍在队列里，下次启动补发
    void persistEnqueue(ops);
    schedulePersist();
    emit();
  };

  /**
   * P1-6：一批远端 op 合并后**只做一次** `updateScene`。
   *
   * 单条 `op:apply`（旧协议、补拉、胜者补发）与批量 `ops:apply` 走同一条路径，
   * 语义与逐条应用一致：LWW 落败的 op 不改场景，也不进增量落盘的 dirty 集合。
   */
  const applyMany = (items: readonly ApplyPayload[]) => {
    if (items.length === 0) return;
    const bridge = options.getBridge();
    if (!bridge) {
      pendingRemote.push(...items);
      state.deferredRemote += items.length;
      emit();
      return;
    }

    const merged = mergeRemoteOps(bridge.getElements() as SceneElement[], items.map((item) => item.op));
    if (merged.elements) bridge.applyRemoteElements(merged.elements);

    state.ignoredRemote += merged.ignored;
    if (merged.applied.length === 0) {
      emit();
      return;
    }

    state.appliedRemote += merged.applied.length;
    let maxSeq = 0;
    for (const item of items) {
      if (item.seq > maxSeq) maxSeq = item.seq;
    }
    // 水位只前进：重复提交回带的历史 seq 不能把 lastApplySeq 拉回去
    state.lastApplySeq = Math.max(state.lastApplySeq ?? 0, maxSeq);
    for (const op of merged.applied) markDirty(op);
    schedulePersist(maxSeq);
    emit();
  };

  const applyOne = (payload: ApplyPayload) => applyMany([payload]);

  const handleApply = (payload: ApplyPayload) => {
    // 本地指针按下时先排队，抬指后再应用，避免打断绘制
    if (pointerDown) {
      pendingRemote.push(payload);
      state.deferredRemote += 1;
      emit();
      return;
    }
    applyOne(payload);
  };

  /** P1-6：批量下行。指针按下期间整批排队，抬指后与其它待回放 op 合并成一次 updateScene。 */
  const handleApplyBatch = (payload: ApplyBatchPayload) => {
    if (payload.boardId !== state.boardId) return;
    const items: ApplyPayload[] = payload.ops.map((entry) => ({
      boardId: payload.boardId,
      seq: entry.seq,
      op: entry.op,
      applied: entry.applied,
      stale: entry.stale,
      by: entry.by,
    }));
    if (pointerDown) {
      pendingRemote.push(...items);
      state.deferredRemote += items.length;
      emit();
      return;
    }
    applyMany(items);
  };

  const flushPending = () => {
    if (pointerDown || pendingRemote.length === 0) return;
    // 积压的远端 op 一次合并应用：摘指针后可能有多个批次的积压
    applyMany(pendingRemote.splice(0, pendingRemote.length));
  };

  const scheduleFlushPending = () => {
    if (flushTimer !== null) clearTimeout(flushTimer);
    // 让 Excalidraw 先处理完自己的 pointerup / 收尾，再回放远端
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flushPending();
    }, 0);
  };

  const onPointerDown = () => {
    pointerDown = true;
  };
  const onPointerUp = () => {
    if (!pointerDown) return;
    pointerDown = false;
    scheduleFlushPending();
  };

  const toApplyPayload = (item: PulledOp): ApplyPayload => ({
    boardId: state.boardId,
    seq: item.seq,
    op: item.op,
    applied: true,
    stale: false,
    by: "pull",
  });

  /** 返回快照对应的 seq；调用方据此补拉快照之后新增的 op（服务端快照可能落后于 last_seq）。 */
  const resyncFromSnapshot = async (): Promise<number | null> => {
    state.resyncCount += 1;
    const snapshot = await fetchSnapshot(state.boardId, options.shareToken);
    if (!snapshot.ok) {
      console.warn(`[collab] 快照重载失败 status=${snapshot.status} code=${snapshot.code}`);
      emit();
      return null;
    }
    const elements = snapshot.data.elements as SceneElement[];
    const bridge = options.getBridge();
    if (bridge) bridge.applyRemoteElements(elements);
    else pendingReplace = elements;
    state.lastPullResync = true;
    await persistSceneAndSeq(snapshot.data.seq);
    state.synced = true;
    emit();
    return snapshot.data.seq;
  };

  /**
   * 从 `since` 补拉到 `untilSeq`。
   * 返回 `true` 表示服务端要求整板重载（游标过期或差额超过阈值），调用方改用快照。
   */
  const pullOpsSince = async (since: number, untilSeq: number): Promise<boolean> => {
    let cursor = since;
    let pulled = 0;
    for (let page = 0; page < MAX_PULL_PAGES; page += 1) {
      const res = await fetchOpsPage(state.boardId, cursor, LIMITS.opsPageMax, options.shareToken);
      if (!res.ok) {
        console.warn(`[collab] 补拉失败 status=${res.status} code=${res.code} since=${cursor}`);
        break;
      }
      if (res.data.resync) {
        emit();
        return true;
      }
      // 一页（≤500 条）合并成一次 updateScene：补拉是「慢路径」，更容易一次积压大量 op
      const pageOps: ApplyPayload[] = res.data.ops.map((item) => toApplyPayload(item));
      if (pageOps.length > 0) applyMany(pageOps);
      pulled += pageOps.length;
      state.pullPages += 1;
      cursor = res.data.nextSince;
      if (!res.data.hasMore || cursor >= res.data.lastSeq || cursor >= untilSeq) break;
    }

    state.lastPullCount += pulled;
    await persistSceneAndSeq(cursor);
    state.synced = true;
    emit();
    return false;
  };

  /** 快照重载后补齐快照水位与 last_seq 之间的差额（最多一个快照周期，远小于 resync 阈值）。 */
  const reloadFromSnapshot = async (targetSeq: number): Promise<void> => {
    const snapshotSeq = await resyncFromSnapshot();
    if (snapshotSeq === null || snapshotSeq >= targetSeq) return;
    if (await pullOpsSince(snapshotSeq, targetSeq)) {
      // 快照本身太旧（例如快照写入连续失败），再拉一次也是 resync：保留快照状态，等下次进入再重载
      console.warn(`[collab] 快照落后过多 snapshotSeq=${snapshotSeq} lastSeq=${targetSeq}`);
    }
  };

  /** join 后用 `since = 本地缓存 seq` 补拉，直到追上服务端 `last_seq`。 */
  const syncFromServer = async (serverSeq: number) => {
    const cachedSeq = (await safe(() => cache.getSeq(state.boardId), null)) ?? 0;
    state.cacheSeq = cachedSeq;
    state.lastPullSince = cachedSeq;

    if (serverSeq <= cachedSeq) {
      state.synced = true;
      emit();
      return;
    }
    if (decideResync(cachedSeq, serverSeq)) {
      await reloadFromSnapshot(serverSeq);
      return;
    }

    if (await pullOpsSince(cachedSeq, serverSeq)) {
      await reloadFromSnapshot(serverSeq);
    }
  };

  /** 把持久化队列按原顺序补发（服务端按 opId 幂等，重复提交不会产生重复 op）。 */
  const flushPersistedQueue = async () => {
    const queued = await safe(() => cache.listQueued(state.boardId), []);
    state.queuedOps = queued.length;
    if (queued.length === 0 || !socket) {
      emit();
      return;
    }

    for (let start = 0; start < queued.length; start += LIMITS.opBatchMax) {
      const chunk = queued.slice(start, start + LIMITS.opBatchMax);
      socket.submit({ boardId: state.boardId, clientId, ops: chunk.map((item) => item.op) });
      state.submittedBatches += 1;
      state.submittedOps += chunk.length;
    }
    emit();
  };

  const afterJoin = async (serverSeq: number) => {
    try {
      if (state.viewOnly) {
        await safe(() => cache.clearQueue(state.boardId), undefined);
        await refreshQueuedOps();
        await syncFromServer(serverSeq);
        return;
      }
      // 先补发本地未确认的 op，再拉远端；服务端 LWW 决定最终值
      await flushPersistedQueue();
      await syncFromServer(serverSeq);
    } catch (err) {
      console.warn("[collab] join 后同步失败", err);
    }
  };

  const handleJoined = (payload: JoinedPayload) => {
    state.joined = true;
    state.boardTitle = payload.title ?? null;
    state.role = payload.self.role;
    state.identity = payload.self.identity;
    selfConnectionId = payload.self.connectionId ?? null;
    state.serverSeq = payload.seq;
    state.viewOnly = payload.self.viewOnly ?? payload.self.role === "viewer";
    state.synced = false;
    // 重连 / 换板后先清空旧演示：服务端会在 joined 之后立即补发当前演示（如果有）
    state.presentation = null;
    emit();
    void afterJoin(payload.seq);
  };

  const handleRejected = (payload: RejectedPayload) => {
    state.rejected.push(payload);
    if (state.rejected.length > MAX_REJECTIONS) state.rejected.shift();
    if (payload.reason === "NO_PERMISSION") {
      // 服务端判定只读：同步收回本地写权限与未发送队列
      state.viewOnly = true;
      state.role = "viewer";
      void safe(() => cache.clearQueue(state.boardId), undefined).then(refreshQueuedOps);
    } else if (payload.reason === "RATE_LIMITED") {
      // 服务端按连接限流，整批被丢弃；op 还在本地队列里，不能当终态删除。
      // 按服务端给的退避时长补发，缺省 250ms，上限 5s（避免长时间不重试造成本地/远端分叉）
      if (rateRetryTimer === null) {
        const delay = Math.max(50, Math.min(5000, payload.retryAfterMs ?? 250));
        rateRetryTimer = setTimeout(() => {
          rateRetryTimer = null;
          if (!stopped) void flushPersistedQueue();
        }, delay);
      }
    } else if (payload.opId && !["NOT_JOINED", "IDEMPOTENT_IN_FLIGHT", "INTERNAL"].includes(payload.reason)) {
      // 终态拒绝：留在队列里只会无限重发
      markSettled(payload.opId);
    }
    emit();
  };

  /** 单条 ack（旧协议）与批量 ack（P1-6）共用：删队列、推进缓存水位、累计 stale。 */
  const applyAcks = (acks: readonly AckPayload[]) => {
    if (acks.length === 0) return;
    const settled: string[] = [];
    const staleIds: string[] = [];
    let maxSeq = 0;
    for (const ack of acks) {
      state.lastAck = ack;
      settled.push(ack.opId);
      if (ack.seq > maxSeq) maxSeq = ack.seq;
      staleIds.push(...ack.stale);
    }
    state.staleIds = staleIds;
    // op 已落库（含 duplicate），可以从待发队列删除
    markSettledMany(settled);
    schedulePersist(maxSeq);
    if (staleIds.length > 0) {
      // 服务端会补发 LWW 胜者（批量协议下只补发给落败的提交者），由下行 LWW 自动收敛
      console.warn(`[collab] ${staleIds.length} 条 op 被判 stale，等待胜者收敛：${staleIds.join(",")}`);
    }
    emit();
  };

  const handleAck = (payload: AckPayload) => applyAcks([payload]);

  const handleAckBatch = (payload: AckBatchPayload) => {
    if (payload.boardId !== state.boardId) return;
    applyAcks(payload.acks);
  };

  /**
   * M3 presence：服务端已按用户聚合（`users[].connectionCount` 即标签页数）。
   * 连接断开时顺手清理它留下的光标，避免"幽灵光标"。
   */
  const handlePresence = (payload: PresenceStatePayload) => {
    state.presence = payload;
    const alive = new Set(payload.users.flatMap((user) => user.connectionIds));
    state.cursors = state.cursors.filter((cursor) => alive.has(cursor.connectionId));
    emit();
  };

  /**
   * 角色变更：在线立即生效，不重连。
   * 降为 viewer 时与 `NO_PERMISSION` 同口径清掉未发送队列（已提交的 op 由服务端决定，不回滚）。
   */
  const handleMemberRole = (payload: MemberRolePayload) => {
    if (payload.identity !== state.identity) return;
    const wasWriter = !state.viewOnly;
    state.role = payload.role;
    state.viewOnly = payload.role === "viewer";
    if (wasWriter && state.viewOnly) {
      void safe(() => cache.clearQueue(state.boardId), undefined).then(refreshQueuedOps);
    }
    emit();
  };

  /**
   * 被移出：服务端发完事件就会断开本连接。这里主动 disconnect 关掉自动重连，
   * 否则会反复 join 被 FORBIDDEN 拒绝；页面据此提示并保留只读画面。
   */
  const handleMemberRemoved = (payload: MemberRemovedPayload) => {
    if (payload.identity !== state.identity) return;
    state.memberRemoved = true;
    state.memberRemovedScope = payload.scope ?? "board";
    state.status = "disconnected";
    state.joined = false;
    // 已被移出：画布保留但转只读，避免用户继续编辑却永远发不出去
    state.role = "viewer";
    state.viewOnly = true;
    state.cursors = [];
    void safe(() => cache.clearQueue(state.boardId), undefined).then(refreshQueuedOps);
    socket?.disconnect();
    emit();
  };

  /**
   * 整板回滚：服务端已把元素表改成目标版本，并广播了新的 seq。
   * 回滚是权威状态，本地未确认队列必须丢弃，否则重连补发会把回滚前的内容又写回去；
   * 然后按新水位从 `/snapshot` 整板重载，不逐条回放 op。
   */
  const handleBoardReset = (payload: BoardResetPayload) => {
    if (payload.boardId !== state.boardId) return;
    void safe(() => cache.clearQueue(state.boardId), undefined).then(refreshQueuedOps);
    state.serverSeq = Math.max(state.serverSeq ?? 0, payload.seq);
    void reloadFromSnapshot(payload.seq);
    emit();
  };

  /** 服务端已合帧：一帧最多 30 次，按 connectionId 合并一次，避免逐条 map/find 的 O(C²) 分配 */
  const handleCursorFrame = (payload: CursorFramePayload) => {
    if (payload.boardId !== state.boardId || payload.cursors.length === 0) return;

    const byId = new Map<string, RemoteCursor>();
    for (const cursor of state.cursors) byId.set(cursor.connectionId, cursor);

    const at = Date.now();
    let changed = false;
    for (const cursor of payload.cursors) {
      // 合帧广播包含发送者自己，按 self.connectionId 过滤
      if (cursor.connectionId === selfConnectionId) continue;
      byId.set(cursor.connectionId, { ...cursor, at });
      changed = true;
    }
    if (!changed) return;

    state.cursors = [...byId.values()].slice(-MAX_CURSORS);
    emit();
  };

  /** 光标上行节流；坐标是 Excalidraw 场景坐标，接收端按各自视口还原。 */
  const sendCursor = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const nowMs = Date.now();
    if (nowMs - lastCursorAt < CURSOR_INTERVAL_MS) return;
    lastCursorAt = nowMs;
    socket?.sendCursor(x, y);
  };

  /** 演示状态：服务端下发后本地只做展示，不参与权限判定。 */
  const handlePresentationStart = (payload: PresentationStartPayload) => {
    if (payload.boardId !== state.boardId) return;
    state.presentation = {
      boardId: payload.boardId,
      presenterConnectionId: payload.presenterConnectionId,
      presenterIdentity: payload.presenterIdentity,
      presenterDisplayName: payload.presenterDisplayName,
      frameIds: [...payload.frameIds],
      index: payload.index,
      frameId: payload.frameId,
      startedAt: payload.startedAt,
      viewport: payload.viewport ?? null,
      viewportAt: payload.at,
      laser: null,
      isPresenter: payload.presenterConnectionId === selfConnectionId,
    };
    emit();
  };

  const handlePresentationFrame = (payload: PresentationFramePayload) => {
    if (payload.boardId !== state.boardId || !state.presentation) return;
    state.presentation = {
      ...state.presentation,
      index: payload.index,
      frameId: payload.frameId,
    };
    emit();
  };

  const handlePresentationViewport = (payload: PresentationViewportPayload) => {
    if (payload.boardId !== state.boardId || !state.presentation) return;
    state.presentation = {
      ...state.presentation,
      viewport: payload.viewport,
      viewportAt: payload.at,
    };
    emit();
  };

  const handlePresentationLaser = (payload: PresentationLaserPayload) => {
    if (payload.boardId !== state.boardId || !state.presentation) return;
    state.presentation = {
      ...state.presentation,
      laser: {
        x: payload.x,
        y: payload.y,
        active: payload.active,
        color: payload.color,
        at: payload.at,
      },
    };
    emit();
  };

  const handlePresentationEnd = (payload: PresentationEndPayload) => {
    if (payload.boardId !== state.boardId || !state.presentation) return;
    state.presentation = null;
    emit();
  };

  return {
    snapshot: (): CollabSnapshot => ({
      ...state,
      staleIds: [...state.staleIds],
      rejected: [...state.rejected],
      cursors: [...state.cursors],
      presentation: state.presentation
        ? { ...state.presentation, frameIds: [...state.presentation.frameIds] }
        : null,
      presence: state.presence
        ? {
            ...state.presence,
            users: state.presence.users.map((user) => ({
              ...user,
              tabIds: [...user.tabIds],
              connectionIds: [...user.connectionIds],
            })),
          }
        : null,
    }),
    submit,
    sendCursor,
    startPresentation(frameIds: string[]) {
      socket?.startPresentation(frameIds);
    },
    endPresentation() {
      socket?.endPresentation();
    },
    gotoPresentationFrame(index: number, frameId: string | null) {
      socket?.gotoPresentationFrame(index, frameId);
    },
    /** 演示视口上行：约 20Hz，与光标节流同一量级 */
    sendPresentationViewport(viewport: PresentationViewport) {
      const nowMs = Date.now();
      if (nowMs - lastPresentationViewportAt < 50) return;
      lastPresentationViewportAt = nowMs;
      socket?.sendPresentationViewport(viewport);
    },
    /** 激光点上行：移动约 20Hz；关闭帧不节流，保证松开即消失 */
    sendPresentationLaser(x: number, y: number, active: boolean) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const nowMs = Date.now();
      if (active && nowMs - lastPresentationLaserAt < 50) return;
      lastPresentationLaserAt = nowMs;
      socket?.sendPresentationLaser(x, y, active);
    },
    /** 画布 API 就绪后调用，回放此前因无画布而积压的远端 op / 快照。 */
    notifyCanvasReady: () => {
      const bridge = options.getBridge();
      if (pendingReplace && bridge) {
        bridge.applyRemoteElements(pendingReplace);
        pendingReplace = null;
      }
      flushPending();
      if (pendingCacheSeq !== null) {
        const seq = pendingCacheSeq;
        pendingCacheSeq = null;
        void persistSceneAndSeq(seq);
      } else {
        schedulePersist();
      }
    },
    /** 手动再补拉一次（调试/验收用）。 */
    syncNow: () => {
      void syncFromServer(state.serverSeq ?? 0);
    },
    /** 调试入口：模拟断线（验收脚本用），不影响正常重连逻辑。 */
    debugDisconnect: () => socket?.disconnect(),
    debugConnect: () => socket?.connect(),
    start() {
      if (socket || stopped) return;
      window.addEventListener("pointerdown", onPointerDown, true);
      window.addEventListener("pointerup", onPointerUp, true);
      window.addEventListener("pointercancel", onPointerUp, true);

      socket = createBoardSocket({
        boardId: state.boardId,
        clientId,
        viewOnly: options.viewOnly,
        tabId: state.tabId,
        handlers: {
          onStatus: (status) => {
            state.status = status;
            if (status === "disconnected") {
              state.joined = false;
              state.synced = false;
              state.presentation = null;
            }
            emit();
          },
          onJoined: handleJoined,
          onShareEnded: ({ reason }) => {
            // 链接被吊销 / 权限收紧：服务端已断开连接，这里记下原因并整页重载，
            // 让 BoardPage 重新走 share-session 校验并展示对应提示。
            try {
              sessionStorage.setItem("wb:shareEnded", reason);
            } catch {
              /* 隐私模式下不可写时直接重载 */
            }
            window.location.reload();
          },
          onJoinError: (code) => {
            console.warn(`[collab] join 失败：${code}`);
            emit();
          },
          onAck: handleAck,
          onApply: handleApply,
          onAckBatch: handleAckBatch,
          onApplyBatch: handleApplyBatch,
          onRejected: handleRejected,
          onPresence: handlePresence,
          onCursorFrame: handleCursorFrame,
          onMemberRole: handleMemberRole,
          onMemberRemoved: handleMemberRemoved,
          onBoardReset: handleBoardReset,
          onPresentationStart: handlePresentationStart,
          onPresentationFrame: handlePresentationFrame,
          onPresentationViewport: handlePresentationViewport,
          onPresentationLaser: handlePresentationLaser,
          onPresentationEnd: handlePresentationEnd,
        },
      });
      void refreshQueuedOps();
      // 画布可能已经就绪（collab 在场景加载后才创建）
      if (options.getBridge()) {
        flushPending();
        schedulePersist();
      }
      emit();
    },
    stop() {
      stopped = true;
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("pointercancel", onPointerUp, true);
      if (flushTimer !== null) clearTimeout(flushTimer);
      flushTimer = null;
      if (rateRetryTimer !== null) {
        clearTimeout(rateRetryTimer);
        rateRetryTimer = null;
      }
      if (persistTimer !== null) {
        clearTimeout(persistTimer);
        persistTimer = null;
        void persistSceneAndSeq(persistSeq ?? state.cacheSeq ?? 0);
      }
      persistSeq = null;
      socket?.close();
      socket = null;
      pendingRemote.length = 0;
    },
  };
}
