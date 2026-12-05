import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { numberPool } from './condition-number-pool.ts';

export function evaluateAverageCondition(
  this: Condition,
  evaluator: unknown,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const poolRange = state.filterRange_ ?? state.ranges_[0];
  const pool = poolRange ? numberPool(evaluator, poolRange) : [];
  if (!pool.length || typeof actual !== 'number') return false;
  const mean = pool.reduce((a, b) => a + b, 0) / pool.length;
  const sd = Math.sqrt(
    pool.reduce((a, b) => a + (b - mean) ** 2, 0) / pool.length,
  );
  const type = Number(state.args.type ?? 0);
  switch (type) {
    case 0:
      return actual > mean;
    case 1:
      return actual < mean;
    case 2:
      return actual >= mean;
    case 3:
      return actual <= mean;
    case 4:
      return actual > mean + sd;
    case 5:
      return actual < mean - sd;
    case 6:
      return actual > mean + 2 * sd;
    case 7:
      return actual < mean - 2 * sd;
    case 8:
      return actual > mean + 3 * sd;
    case 9:
      return actual < mean - 3 * sd;
    default:
      return false;
  }
}

export function evaluateTopCondition(
  this: Condition,
  evaluator: unknown,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const poolRange = state.filterRange_ ?? state.ranges_[0];
  const pool = poolRange ? numberPool(evaluator, poolRange) : [];
  if (!pool.length || typeof actual !== 'number') return false;
  const rank = Number(state.args.expected ?? 10);
  const bottom = Number(state.args.type ?? 0) === 1;
  const sorted = [...pool].sort((a, b) => (bottom ? a - b : b - a));
  const count = state.args.isPercent
    ? Math.max(1, Math.ceil((pool.length * rank) / 100))
    : Math.max(0, Math.trunc(rank));
  return sorted.slice(0, count).includes(actual);
}
