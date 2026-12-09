export type FontBatchPlan = {
  /** 本次实际要新装的 slug（按请求顺序，占满剩余名额为止） */
  install: string[];
  /** 因账号上限未安装的 slug（保持请求顺序） */
  blocked: string[];
  /** 请求里本来就已经拥有的 slug */
  already: string[];
};

/**
 * 「一键补齐」的批量安装计划。
 *
 * 账号已有字体（含本次未请求的）都占名额；请求顺序就是补齐优先级，
 * 剩余名额不够时后面的整款挡下，绝不超装。
 */
export function planFontBatch(
  requested: readonly string[],
  installed: readonly string[],
  limit: number,
): FontBatchPlan {
  const owned = new Set(installed);
  const seen = new Set<string>();
  const unique = requested.filter((slug) => {
    if (seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });

  const already = unique.filter((slug) => owned.has(slug));
  const pending = unique.filter((slug) => !owned.has(slug));
  const capacity = Math.max(0, limit - owned.size);
  return {
    install: pending.slice(0, capacity),
    blocked: pending.slice(capacity),
    already,
  };
}
