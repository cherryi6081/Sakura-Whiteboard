import { fetch as undiciFetch, ProxyAgent } from 'undici';
import { LIMITS } from '@whiteboard/shared';
import { config } from '../config.js';
import { logger } from '../infra/logger.js';
import { detectImage, type DetectedImage } from './imageFile.js';

/**
 * 智谱 CogView 文生图（AI 绘图）。
 *
 * 只做「按提示词拿回一张真实图片字节」这一件事：
 * - 认证走 `Authorization: Bearer <ZHIPU_API_KEY>`，Key 只存在服务端；
 * - 默认模型是免费的 `cogview-3-flash`；
 * - 返回的 url 可能是第三方 CDN，仍需服务端自己下载并做魔数校验，
 *   前端拿到的永远是白板自己的资产（与普通上传同一条落库链路）。
 */

export const AI_IMAGE_SIZES = ['1024x1024', '1344x768', '768x1344'] as const;
export type AiImageSize = (typeof AI_IMAGE_SIZES)[number];

export const AI_IMAGE_PROMPT_MAX = 800;

export type AiImageErrorCode =
  | 'NOT_CONFIGURED'
  | 'UPSTREAM_AUTH'
  | 'UPSTREAM_RATE_LIMITED'
  | 'UPSTREAM_BAD_REQUEST'
  | 'UPSTREAM_UNAVAILABLE'
  | 'EMPTY_RESULT'
  | 'INVALID_IMAGE';

/** 语义化失败：路由据此映射 HTTP 状态与中文提示，不透传第三方原文。 */
export class AiImageError extends Error {
  constructor(
    readonly code: AiImageErrorCode,
    message: string = code,
  ) {
    super(message);
    this.name = 'AiImageError';
  }
}

export function isAiImageConfigured(): boolean {
  return Boolean(config.ZHIPU_API_KEY);
}

/** 前端面板初始化用：是否可用、当前模型与可选尺寸。 */
export function aiImageStatus() {
  return {
    configured: isAiImageConfigured(),
    model: config.ZHIPU_IMAGE_MODEL,
    sizes: AI_IMAGE_SIZES,
    promptMax: AI_IMAGE_PROMPT_MAX,
  };
}

type ZhipuPayload = {
  data?: Array<{ url?: unknown; b64_json?: unknown }>;
  error?: { code?: unknown; message?: unknown };
};

/** 从智谱响应里取第一张图的来源：b64 优先，其次 url。 */
export function firstImageSourceOf(payload: unknown): { b64Json?: string; url?: string } | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const data = (payload as ZhipuPayload).data;
  if (!Array.isArray(data) || data.length === 0) return null;
  const item = data[0];
  if (typeof item?.b64_json === 'string' && item.b64_json.trim() !== '') {
    return { b64Json: item.b64_json };
  }
  if (typeof item?.url === 'string' && item.url.trim() !== '') {
    return { url: item.url };
  }
  return null;
}

const GENERATE_TIMEOUT_MS = 120_000;
const DOWNLOAD_TIMEOUT_MS = 60_000;

function isLoopback(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]';
}

let cachedDispatcher: ProxyAgent | undefined;
let proxyResolved = false;

/** 出站代理：与 OAuth 同一口径（Node 自带 fetch 不读系统代理）。 */
function dispatcherFor(url: URL): ProxyAgent | undefined {
  if (isLoopback(url.hostname)) return undefined;
  if (proxyResolved) return cachedDispatcher;
  proxyResolved = true;
  const raw = config.ZHIPU_PROXY ?? process.env.HTTPS_PROXY ?? process.env.HTTP_PROXY;
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    cachedDispatcher = new ProxyAgent(raw);
    logger.info({ proxy: `${parsed.protocol}//${parsed.host}` }, 'zhipu image outbound proxy enabled');
  } catch (error) {
    logger.warn({ err: error }, 'zhipu image proxy invalid, falling back to direct connection');
    cachedDispatcher = undefined;
  }
  return cachedDispatcher;
}

function causeOf(error: unknown): string {
  const cause = (error as { cause?: { code?: string; message?: string } }).cause;
  if (cause?.code) return cause.code;
  if (cause?.message) return cause.message;
  return (error as { name?: string })?.name ?? 'unknown';
}

async function downloadImage(url: string): Promise<Buffer> {
  const parsed = new URL(url);
  let response: Awaited<ReturnType<typeof undiciFetch>>;
  try {
    response = await undiciFetch(parsed, {
      method: 'GET',
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      dispatcher: dispatcherFor(parsed),
    });
  } catch (error) {
    throw new AiImageError('UPSTREAM_UNAVAILABLE', `图片下载失败（${causeOf(error)}）`);
  }
  if (!response.ok) {
    throw new AiImageError('UPSTREAM_UNAVAILABLE', `图片下载失败（HTTP ${response.status}）`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0) throw new AiImageError('EMPTY_RESULT', '图片下载结果为空');
  if (bytes.length > LIMITS.assetMaxBytes) {
    throw new AiImageError('INVALID_IMAGE', `生成图片超过 ${LIMITS.assetMaxBytes / 1024 / 1024}MB 上限`);
  }
  return bytes;
}

/** 按提示词生成一张图片，并返回经过魔数校验的字节。 */
export async function generateZhipuImage(input: {
  prompt: string;
  size: AiImageSize;
}): Promise<{ bytes: Buffer; detected: DetectedImage }> {
  const apiKey = config.ZHIPU_API_KEY;
  if (!apiKey) throw new AiImageError('NOT_CONFIGURED', '服务端未配置 ZHIPU_API_KEY');

  const base = config.ZHIPU_BASE_URL.replace(/\/+$/, '');
  const endpoint = new URL(`${base}/api/paas/v4/images/generations`);

  let response: Awaited<ReturnType<typeof undiciFetch>>;
  try {
    response = await undiciFetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        model: config.ZHIPU_IMAGE_MODEL,
        prompt: input.prompt,
        size: input.size,
      }),
      signal: AbortSignal.timeout(GENERATE_TIMEOUT_MS),
      dispatcher: dispatcherFor(endpoint),
    });
  } catch (error) {
    throw new AiImageError('UPSTREAM_UNAVAILABLE', `生图服务不可达（${causeOf(error)}）`);
  }

  if (!response.ok) {
    // 401/403 是服务端 Key 配错；429 是平台限流；其余 4xx 归到参数/内容问题
    if (response.status === 401 || response.status === 403) {
      throw new AiImageError('UPSTREAM_AUTH', `智谱鉴权失败（HTTP ${response.status}）`);
    }
    if (response.status === 429) {
      throw new AiImageError('UPSTREAM_RATE_LIMITED', '智谱生图额度或频率受限');
    }
    if (response.status >= 400 && response.status < 500) {
      throw new AiImageError('UPSTREAM_BAD_REQUEST', `生图请求被拒绝（HTTP ${response.status}）`);
    }
    throw new AiImageError('UPSTREAM_UNAVAILABLE', `生图服务异常（HTTP ${response.status}）`);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AiImageError('EMPTY_RESULT', '生图响应不是合法 JSON');
  }

  const source = firstImageSourceOf(payload);
  if (!source) {
    const upstreamMessage = (payload as ZhipuPayload | null)?.error?.message;
    logger.warn({ upstreamMessage }, 'zhipu image response has no image');
    throw new AiImageError('EMPTY_RESULT', '生图服务没有返回图片');
  }

  const bytes = source.b64Json
    ? Buffer.from(source.b64Json, 'base64')
    : await downloadImage(source.url!);
  if (bytes.length === 0) throw new AiImageError('EMPTY_RESULT', '生成图片为空');
  if (bytes.length > LIMITS.assetMaxBytes) {
    throw new AiImageError('INVALID_IMAGE', `生成图片超过 ${LIMITS.assetMaxBytes / 1024 / 1024}MB 上限`);
  }

  const detected = detectImage(bytes);
  if (!detected) {
    throw new AiImageError('INVALID_IMAGE', '生成内容不是受支持的图片格式');
  }
  return { bytes, detected };
}
