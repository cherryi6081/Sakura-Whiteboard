import { fetch as undiciFetch, ProxyAgent } from 'undici';
import {
  AI_DIAGRAM_KINDS,
  AI_DIAGRAM_KIND_LABEL,
  AI_DIAGRAM_PROMPT_MAX,
  type AiDiagramKind,
  type AiDiagramStatus,
} from '@whiteboard/shared';
import { config } from '../config.js';
import { logger } from '../infra/logger.js';
import { DiagramSpecError, parseDiagramSpec, type DiagramSpec } from './aiDiagramSpec.js';

/**
 * 智谱 GLM 文本模型 → 可编辑图表语义结构。
 *
 * 与位图生成（CogView）完全独立的入口：
 * - 复用同一个 `ZHIPU_API_KEY`，但走 chat/completions；
 * - 只接受严格 JSON（节点 + 连线），不落任何图片资产；
 * - 模型输出会经过 `parseDiagramSpec` 校验，再由布局器算坐标。
 */

export type AiDiagramErrorCode =
  | 'NOT_CONFIGURED'
  | 'UPSTREAM_AUTH'
  | 'UPSTREAM_RATE_LIMITED'
  | 'UPSTREAM_BAD_REQUEST'
  | 'UPSTREAM_UNAVAILABLE'
  | 'EMPTY_RESULT'
  | 'INVALID_MODEL_OUTPUT';

/** 语义化失败：路由据此映射 HTTP 状态与中文提示，不透传第三方原文。 */
export class AiDiagramError extends Error {
  constructor(
    readonly code: AiDiagramErrorCode,
    message: string = code,
  ) {
    super(message);
    this.name = 'AiDiagramError';
  }
}

export function isAiDiagramConfigured(): boolean {
  return Boolean(config.ZHIPU_API_KEY);
}

export function aiDiagramStatus(): AiDiagramStatus {
  return {
    configured: isAiDiagramConfigured(),
    model: config.ZHIPU_CHART_MODEL,
    kinds: [...AI_DIAGRAM_KINDS],
    promptMax: AI_DIAGRAM_PROMPT_MAX,
  };
}

const SYSTEM_PROMPT = [
  '你是「可编辑图表」生成器，只输出一个 JSON 对象，不要 Markdown、不要解释。',
  '用户会指定图表类型，你必须严格按照该类型输出。',
  '',
  'JSON 结构：',
  '{',
  '  "title": "不超过 30 字的标题",',
  '  "lanes": ["泳道A", "泳道B"],',
  '  "nodes": [',
  '    {"id": "n1", "label": "不超过 24 字的中文标签", "kind": "start|process|decision|end|topic|subtopic", "lane": "泳道A"}',
  '  ],',
  '  "edges": [',
  '    {"from": "n1", "to": "n2", "label": "可选，不超过 8 字"}',
  '  ]',
  '}',
  '',
  '硬性约束：',
  '- 只输出 JSON；nodes 2-40 个；edges 必填且不能为空，1-80 条；边只能引用已存在的节点 id，不能自环、不能重复。',
  '- 不要输出坐标、颜色、尺寸；布局由系统计算。',
  '- 输出前自检：nodes 和 edges 都必须是数组，edges 不能省略；即使关系很明显，也要显式列出每一条连线。',
  '- flowchart（流程图）：必须是有向无环图，从 start 到 end；判断节点用 kind=decision，出边用 label 标注“是/否”等条件。',
  '- mindmap（思维导图）：只有一个根节点（in-degree 0），其余节点恰好一条入边，形成一棵树；根用 kind=topic，其余用 subtopic；必须用 edges 表示父子关系（父 → 子），不能只返回 nodes。',
  '- swimlane（泳道图）：必须给 lanes 数组，每个节点都要有 lane，lanes 顺序即泳道从上到下的顺序；建议 2-4 条泳道，节点按流程先后跨泳道。',
  '',
  '思维导图最小示例：',
  '{"nodes":[{"id":"n1","label":"产品发布","kind":"topic"},{"id":"n2","label":"市场","kind":"subtopic"}],"edges":[{"from":"n1","to":"n2"}]}',
].join('\n');

export function buildDiagramPrompt(kind: AiDiagramKind, prompt: string): string {
  return `请生成一张「${AI_DIAGRAM_KIND_LABEL[kind]}」。用户描述：${prompt}`;
}

function isLoopback(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]';
}

let cachedDispatcher: ProxyAgent | undefined;
let proxyResolved = false;

/** 出站代理：与 AI 绘图同一口径（Node 自带 fetch 不读系统代理）。 */
function dispatcherFor(url: URL): ProxyAgent | undefined {
  if (isLoopback(url.hostname)) return undefined;
  if (proxyResolved) return cachedDispatcher;
  proxyResolved = true;
  const raw = config.ZHIPU_PROXY ?? process.env.HTTPS_PROXY ?? process.env.HTTP_PROXY;
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    cachedDispatcher = new ProxyAgent(raw);
    logger.info({ proxy: `${parsed.protocol}//${parsed.host}` }, 'zhipu chat outbound proxy enabled');
  } catch (error) {
    logger.warn({ err: error }, 'zhipu chat proxy invalid, falling back to direct connection');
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

type ChatPayload = {
  choices?: Array<{ message?: { content?: unknown } }>;
  error?: { code?: unknown; message?: unknown };
};

/** 从 OpenAI 兼容的 chat 响应中取出正文；同时兼容 content parts。 */
export function contentOfPayload(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const choices = (payload as ChatPayload).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const content = choices[0]?.message?.content;
  if (typeof content === 'string' && content.trim() !== '') return content;
  if (Array.isArray(content)) {
    const text = content
      .map((part) => (typeof part === 'string' ? part : typeof (part as { text?: unknown })?.text === 'string' ? (part as { text: string }).text : ''))
      .join('');
    if (text.trim() !== '') return text;
  }
  return null;
}

const GENERATE_TIMEOUT_MS = 90_000;

/** 按自然语言生成图表语义结构；任何不合规都抛 `AiDiagramError`。 */
export async function generateZhipuDiagram(input: {
  prompt: string;
  kind: AiDiagramKind;
}): Promise<DiagramSpec> {
  const apiKey = config.ZHIPU_API_KEY;
  if (!apiKey) throw new AiDiagramError('NOT_CONFIGURED', '服务端未配置 ZHIPU_API_KEY');

  const base = config.ZHIPU_BASE_URL.replace(/\/+$/, '');
  const endpoint = new URL(`${base}/api/paas/v4/chat/completions`);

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
        model: config.ZHIPU_CHART_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildDiagramPrompt(input.kind, input.prompt) },
        ],
        temperature: 0.1,
        max_tokens: 2048,
        stream: false,
      }),
      signal: AbortSignal.timeout(GENERATE_TIMEOUT_MS),
      dispatcher: dispatcherFor(endpoint),
    });
  } catch (error) {
    throw new AiDiagramError('UPSTREAM_UNAVAILABLE', `图表生成服务不可达（${causeOf(error)}）`);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AiDiagramError('UPSTREAM_AUTH', `智谱鉴权失败（HTTP ${response.status}）`);
    }
    if (response.status === 429) {
      throw new AiDiagramError('UPSTREAM_RATE_LIMITED', '智谱文本模型额度或频率受限');
    }
    if (response.status >= 400 && response.status < 500) {
      throw new AiDiagramError('UPSTREAM_BAD_REQUEST', `图表生成请求被拒绝（HTTP ${response.status}）`);
    }
    throw new AiDiagramError('UPSTREAM_UNAVAILABLE', `图表生成服务异常（HTTP ${response.status}）`);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AiDiagramError('EMPTY_RESULT', '图表生成响应不是合法 JSON');
  }

  const content = contentOfPayload(payload);
  if (!content) {
    const upstreamMessage = (payload as ChatPayload | null)?.error?.message;
    logger.warn({ upstreamMessage }, 'zhipu chat response has no content');
    throw new AiDiagramError('EMPTY_RESULT', '图表生成服务没有返回内容');
  }

  try {
    return parseDiagramSpec(content, input.kind);
  } catch (error) {
    if (error instanceof DiagramSpecError) {
      // 正文只用于服务端排查，不向前端透传（可能含模型自由发挥的长文本）
      logger.warn({ reason: error.message, kind: input.kind }, 'ai diagram model output rejected');
      throw new AiDiagramError('INVALID_MODEL_OUTPUT', error.message);
    }
    throw error;
  }
}
