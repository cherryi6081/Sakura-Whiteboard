import { elementTypeLabel } from './boardHistory.js';

/**
 * 元素改动的可读描述（写入时生成，随 op 一起落库）。
 *
 * 历史列表直接读这份描述，不再让前端为每条记录重新拼装；
 * 字段 diff 忽略 version / versionNonce / updated 等易变字段，
 * 只列真正变化的业务字段。
 */

export type ChangeKind = 'create' | 'update' | 'delete' | 'move';

export type ChangeField = {
  label: string;
  before: string;
  after: string;
};

export type ElementChangeDescription = {
  kind: ChangeKind;
  /** 可读元素名：文字内容 / 图片文件名 / 形状类型 + 短序号 */
  name: string;
  /** 直接展示的单条摘要 */
  text: string;
  fields: ChangeField[];
};

export type DescribeElementChangeInput = {
  opKind: 'upsert' | 'delete';
  type: string;
  /** upsert 的新元素数据；delete 时为空 */
  data?: Record<string, unknown> | null;
  /** 写入前的元素；null 表示新建 */
  before?: { type: string; data: Record<string, unknown> } | null;
  /** 新的 z 序（upsert 有） */
  zindexKey?: string | null;
  beforeZindexKey?: string | null;
  /** 元素本身 id，用于形状序号兜底 */
  elementId?: string;
};

const VOLATILE_KEYS = new Set(['version', 'versionNonce', 'updated', 'seed', 'index', 'status']);

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function truncate(value: string, max: number): string {
  return value.length <= max ? value : `${value.slice(0, max)}…`;
}

function shortId(value: string): string {
  if (!value) return '';
  return value.length <= 6 ? value : value.slice(-6);
}

function formatNumber(value: unknown): string {
  const num = asNumber(value);
  if (num === null) return String(value ?? '');
  return Number.isInteger(num) ? String(num) : String(Math.round(num * 100) / 100);
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '空';
  if (typeof value === 'number') return formatNumber(value);
  if (typeof value === 'string') return value.length > 40 ? `${value.slice(0, 40)}…` : value;
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (typeof value === 'object') {
    const text = JSON.stringify(value);
    return text.length > 40 ? `${text.slice(0, 40)}…` : text;
  }
  return String(value);
}

function formatFieldValue(label: string, value: unknown): string {
  // 文字内容用「」包起来，避免空格或前后缀让 diff 看不清
  if (label === '内容' && typeof value === 'string') {
    return `「${value.length > 24 ? `${value.slice(0, 24)}…` : value}」`;
  }
  return formatValue(value);
}

/** 用户可见的类型名：需求里文本元素叫「文字」，其余沿用既有类型标签。 */
function descriptionTypeLabel(type: string): string {
  return type === 'text' ? '文字' : elementTypeLabel(type);
}

/** 图片文件名：兼容客户端可能放在顶层或 customData 里的字段。 */
function imageFileName(data: Record<string, unknown>): string | null {
  const custom = data.customData && typeof data.customData === 'object'
    ? (data.customData as Record<string, unknown>)
    : null;
  return (
    asString(data.fileName) ??
    asString(data.originalName) ??
    (custom ? asString(custom.fileName) ?? asString(custom.originalName) ?? asString(custom.name) : null)
  );
}

function customName(data: Record<string, unknown>): string | null {
  const custom = data.customData && typeof data.customData === 'object'
    ? (data.customData as Record<string, unknown>)
    : null;
  return custom ? asString(custom.name) : null;
}

/** 可读元素名：文本取内容前 12 字，图片取文件名，其他按类型 + 短序号。 */
export function elementDisplayName(
  type: string,
  data: Record<string, unknown>,
  elementId = '',
): string {
  const label = descriptionTypeLabel(type);
  const id = asString(data.id) ?? elementId;

  if (type === 'text' || type === 'note') {
    const text = asString(data.text);
    if (text) return `${label}「${truncate(text, 12)}」`;
  }

  if (type === 'image') {
    const fileName = imageFileName(data);
    if (fileName) return `${label} ${fileName}`;
    return `${label} #${shortId(asString(data.fileId) ?? id)}`;
  }

  const name = customName(data);
  if (name) return `${label} ${name}`;
  return `${label} #${shortId(id)}`;
}

type FieldSpec =
  | { label: string; keys: [string, string]; format: 'position' | 'size' }
  | { label: string; keys: [string]; format?: undefined };

const FIELD_SPECS: FieldSpec[] = [
  { label: '尺寸', keys: ['width', 'height'], format: 'size' },
  { label: '位置', keys: ['x', 'y'], format: 'position' },
  { label: '内容', keys: ['text'] },
  { label: '字号', keys: ['fontSize'] },
  { label: '字体', keys: ['fontFamily'] },
  { label: '对齐', keys: ['textAlign'] },
  { label: '填充色', keys: ['backgroundColor'] },
  { label: '填充样式', keys: ['fillStyle'] },
  { label: '描边色', keys: ['strokeColor'] },
  { label: '描边宽度', keys: ['strokeWidth'] },
  { label: '描边样式', keys: ['strokeStyle'] },
  { label: '粗糙度', keys: ['roughness'] },
  { label: '不透明度', keys: ['opacity'] },
  { label: '旋转', keys: ['angle'] },
  { label: '圆角', keys: ['roundness'] },
  { label: '链接', keys: ['link'] },
  { label: '图片', keys: ['fileId'] },
];

function sameFieldValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return false;
}

function pairText(keys: [string, string], data: Record<string, unknown>, kind: 'position' | 'size'): string {
  const first = formatNumber(data[keys[0]]);
  const second = formatNumber(data[keys[1]]);
  return kind === 'position' ? `(${first},${second})` : `${first}×${second}`;
}

function diffFields(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  beforeZindexKey: string | null,
  afterZindexKey: string | null,
): ChangeField[] {
  const fields: ChangeField[] = [];

  for (const spec of FIELD_SPECS) {
    const keys = spec.keys;
    if (keys.length === 2) {
      const changed = !sameFieldValue(before[keys[0]], after[keys[0]]) || !sameFieldValue(before[keys[1]], after[keys[1]]);
      if (!changed) continue;
      fields.push({
        label: spec.label,
        before: pairText(keys, before, spec.format ?? 'position'),
        after: pairText(keys, after, spec.format ?? 'position'),
      });
      continue;
    }
    const key = keys[0]!;
    if (VOLATILE_KEYS.has(key) || sameFieldValue(before[key], after[key])) continue;
    fields.push({
      label: spec.label,
      before: formatFieldValue(spec.label, before[key]),
      after: formatFieldValue(spec.label, after[key]),
    });
  }

  if (beforeZindexKey !== null && afterZindexKey !== null && beforeZindexKey !== afterZindexKey) {
    fields.push({ label: '图层', before: beforeZindexKey, after: afterZindexKey });
  }

  return fields;
}

function formatFieldDiff(field: ChangeField): string {
  // 「内容「旧」→「新」」中间不加空格；其它字段保持「字号 20→24」的写法
  return field.label === '内容'
    ? `${field.label}${field.before}→${field.after}`
    : `${field.label} ${field.before}→${field.after}`;
}

function createSuffix(type: string, data: Record<string, unknown>): string {
  if (type === 'text' || type === 'note' || type === 'image') return '';
  const width = asNumber(data.width);
  const height = asNumber(data.height);
  if (width === null || height === null) return '';
  return ` ${formatNumber(width)}×${formatNumber(height)}`;
}

/**
 * 生成一条元素改动的描述。
 *
 * - 新建 / 删除：`新增 文字「项目排期」`、`删除 图片 team-photo.png`；
 * - 修改：`修改 文字：内容「旧」→「新」、字号 20→24`，只列真正变化的字段；
 * - 只有位置变化时判为移动：`移动 矩形`（批量时由历史列表聚合成 `移动 3 个元素`）。
 */
export function describeElementChange(input: DescribeElementChangeInput): ElementChangeDescription {
  const afterData = input.data ?? {};
  const beforeData = input.before?.data ?? null;

  if (input.opKind === 'delete') {
    const name = elementDisplayName(input.before?.type ?? input.type, beforeData ?? afterData, input.elementId);
    return { kind: 'delete', name, text: `删除 ${name}`, fields: [] };
  }

  if (!input.before) {
    const name = elementDisplayName(input.type, afterData, input.elementId);
    const suffix = createSuffix(input.type, afterData);
    // 矩形/椭圆等形状的新增描述用「类型 + 尺寸」，比 id 序号更直观
    const display = suffix ? `${descriptionTypeLabel(input.type)}${suffix}` : name;
    return {
      kind: 'create',
      name,
      text: `新增 ${display}`,
      fields: [],
    };
  }

  const fields = diffFields(
    beforeData ?? {},
    afterData,
    input.beforeZindexKey ?? null,
    input.zindexKey ?? null,
  );
  const name = elementDisplayName(input.type, afterData, input.elementId);
  const label = descriptionTypeLabel(input.type);

  if (fields.length === 0) {
    return { kind: 'update', name, text: `修改 ${label}`, fields };
  }

  const onlyPosition = fields.every((field) => field.label === '位置');
  if (onlyPosition) {
    // 明细里带上可读名字，批量展开时能区分是哪个元素
    return { kind: 'move', name, text: `移动 ${name}`, fields };
  }

  return {
    kind: 'update',
    name,
    text: `修改 ${label}：${fields.map(formatFieldDiff).join('、')}`,
    fields,
  };
}

/** 同一批同类操作聚合后的摘要：`移动 3 个元素` / `删除 5 个元素`。 */
export function batchSummaryText(kind: ChangeKind, count: number): string {
  const verb: Record<ChangeKind, string> = {
    create: '新增',
    update: '修改',
    move: '移动',
    delete: '删除',
  };
  return `${verb[kind]} ${count} 个元素`;
}
