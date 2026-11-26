/**
 * 「从白板页发起的登录」意图标记。
 *
 * 密码登录跳回 `/boards` 时 query 里的 `from=board` 已经丢了；OAuth 回调更是不经过
 * `/login`，所以发起点（BoardPage）先落一个带时间戳的标记，登录落点再消费：
 * - `/boards`：只有标记存在才展示认领横幅；
 * - 白板页：只有标记存在且还没被密码登录弹窗消费过，才补弹认领弹窗（覆盖 OAuth）。
 *
 * 首页 / 列表页的登录入口不写标记；无 `from=board` 的 `AuthFlow` 会主动清掉，
 * 避免上一次白板登录的残留让首页登录也冒出认领入口。
 */
const CLAIM_INTENT_KEY = "wb:claimIntentFromBoard";
const CLAIM_INTENT_TTL_MS = 30 * 60 * 1000;

type ClaimIntent = {
  /** 发起登录的时间戳，超过 TTL 视为失效 */
  at: number;
  /** 密码登录的 AuthFlow 是否已经弹过认领弹窗（OAuth 落点据此决定要不要补弹） */
  prompted: boolean;
};

function readClaimIntent(): ClaimIntent | null {
  try {
    const raw = localStorage.getItem(CLAIM_INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ClaimIntent>;
    if (typeof parsed.at !== "number" || typeof parsed.prompted !== "boolean") return null;
    const age = Date.now() - parsed.at;
    if (age < 0 || age > CLAIM_INTENT_TTL_MS) {
      localStorage.removeItem(CLAIM_INTENT_KEY);
      return null;
    }
    return { at: parsed.at, prompted: parsed.prompted };
  } catch {
    return null;
  }
}

function writeClaimIntent(intent: ClaimIntent): void {
  try {
    localStorage.setItem(CLAIM_INTENT_KEY, JSON.stringify(intent));
  } catch {
    /* 存不了就按「无来源」处理，不影响登录本身 */
  }
}

/** 白板页内点登录时调用。 */
export function markClaimIntentFromBoard(): void {
  writeClaimIntent({ at: Date.now(), prompted: false });
}

/** `/boards` 的认领横幅只看这个标记，不再看登录 query。 */
export function hasClaimIntentFromBoard(): boolean {
  return readClaimIntent() !== null;
}

/** 白板页补弹认领弹窗的条件：有意图、且密码登录流程还没弹过。 */
export function hasUnpromptedClaimIntent(): boolean {
  const intent = readClaimIntent();
  return intent !== null && !intent.prompted;
}

/** 密码登录的 AuthFlow 弹窗后调用，避免回跳到白板页又弹一次。 */
export function markClaimIntentPrompted(): void {
  const intent = readClaimIntent();
  if (intent) writeClaimIntent({ ...intent, prompted: true });
}

/** 意图已消费（认领完成 / 没有可认领的板 / 非白板来源登录）时调用。 */
export function clearClaimIntentFromBoard(): void {
  try {
    localStorage.removeItem(CLAIM_INTENT_KEY);
  } catch {
    /* 忽略 */
  }
}
