import { NestedArgs, IgnoreErrorArgs } from './math-aggregate-args.ts';
import { EvalContext } from '../evaluate.ts';
import { Value, error, ErrorCode, normalizeNumber } from '../values.ts';
import { numericList } from './math-aggregate-numbers.ts';
import { numeric } from './common.ts';

export function varianceValues(
  args: NestedArgs,
  ctx: EvalContext,
  sample: boolean,
  squareRoot: boolean,
): Value {
  const values = numericList(args, ctx, args instanceof IgnoreErrorArgs);
  if (sample && values.length < 2) return error(ErrorCode.div0);
  if (squareRoot && values.length < 1) return error(ErrorCode.div0);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  let sum = 0;
  for (const value of values) sum += (value - mean) ** 2;
  const variance = sample ? sum / (values.length - 1) : sum / values.length;
  return numeric(squareRoot ? Math.sqrt(variance) : variance);
}

export function medianValues(args: NestedArgs, ctx: EvalContext): Value {
  const values = numericList(args, ctx, args instanceof IgnoreErrorArgs).sort(
    (a, b) => a - b,
  );
  if (!values.length) return error(ErrorCode.num);
  const middle = Math.floor(values.length / 2);
  return values.length % 2
    ? values[middle]!
    : normalizeNumber((values[middle - 1]! + values[middle]!) / 2);
}

export function percentileValues(
  args: NestedArgs,
  ctx: EvalContext,
  p: number,
  exclude = false,
): Value {
  const values = numericList(args, ctx, args instanceof IgnoreErrorArgs).sort(
    (a, b) => a - b,
  );
  if (!values.length) return error(ErrorCode.num);
  if (p < 0 || p > 1) return error(ErrorCode.num);
  if (exclude) {
    const rank = p * (values.length + 1);
    if (rank < 1 || rank > values.length) return error(ErrorCode.num);
    const lower = Math.floor(rank);
    const upper = Math.ceil(rank);
    if (lower === upper) return values[lower - 1]!;
    return normalizeNumber(
      values[lower - 1]! +
        (rank - lower) * (values[upper - 1]! - values[lower - 1]!),
    );
  }
  const rank = p * (values.length - 1);
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  if (lower === upper) return values[lower]!;
  return normalizeNumber(
    values[lower]! + (rank - lower) * (values[upper]! - values[lower]!),
  );
}

export function modeValue(values: number[]): Value {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  let best: number | undefined;
  let bestCount = 1;
  for (const value of values) {
    const count = counts.get(value)!;
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best === undefined ? error(ErrorCode.na) : best;
}
