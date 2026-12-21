/**
 * Safe experiment assignment.
 *
 * Experiments are off unless the operator sets `VITE_EXPERIMENTS=1`. Assignment
 * is deterministic per experiment + random session id, so a visitor keeps the
 * same variant and no personal data is used or stored. There is no active
 * experiment in the UI today; this helper prepares the infrastructure only.
 */

export interface ExperimentVariant<T extends string = string> {
  id: T;
  /** Relative weight; weights are normalised across the variant list. */
  weight: number;
}

export interface ExperimentDefinition<T extends string = string> {
  id: string;
  variants: readonly ExperimentVariant<T>[];
}

function hash(input: string): number {
  // FNV-1a 32-bit: fast, stable across browsers and good enough for bucketing.
  let value = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

export function experimentsEnabled(): boolean {
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> }).env;
    return String(env?.VITE_EXPERIMENTS ?? '').trim() === '1';
  } catch {
    return false;
  }
}

/**
 * Returns the variant for a session, or null when experiments are disabled or
 * the definition is invalid. Same inputs always give the same variant.
 */
export function assignExperiment<T extends string>(
  experiment: ExperimentDefinition<T>,
  sessionId: string,
  enabled = experimentsEnabled(),
): T | null {
  if (!enabled || !sessionId) return null;
  const variants = experiment.variants.filter(
    (variant) => Number.isFinite(variant.weight) && variant.weight > 0,
  );
  if (variants.length === 0) return null;
  const total = variants.reduce((sum, variant) => sum + variant.weight, 0);
  const point = (hash(`${experiment.id}:${sessionId}`) / 0xffffffff) * total;
  let cursor = 0;
  for (const variant of variants) {
    cursor += variant.weight;
    if (point < cursor) return variant.id;
  }
  return variants[variants.length - 1].id;
}
