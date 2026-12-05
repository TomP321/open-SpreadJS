import { Args, EvalContext } from '../evaluate.ts';
import { CalcError, error, ErrorCode, Value, isError } from '../values.ts';
import { flattenValues } from './stat-collect.ts';
import { mean } from './stat-moments.ts';
import { numeric } from './common.ts';

export function regressionWithArgs(
  args: Args,
  ctx: EvalContext,
  yIndex: number,
  xIndex: number,
  mode: 'slope' | 'intercept',
): number | CalcError {
  const xs = flattenValues(args, ctx, xIndex);
  const ys = flattenValues(args, ctx, yIndex);
  // TASK 124 (measured): size mismatch answers #N/A (SLOPE(A1:A3,1) -> #N/A).
  if (xs.length !== ys.length) return error(ErrorCode.na);
  if (xs.length < 2) return error(ErrorCode.div0);
  const mx = mean(xs),
    my = mean(ys);
  let numerator = 0,
    denominator = 0;
  for (let index = 0; index < xs.length; index++) {
    numerator += (xs[index]! - mx) * (ys[index]! - my);
    denominator += (xs[index]! - mx) ** 2;
  }
  if (denominator === 0) return error(ErrorCode.div0);
  const slope = numerator / denominator;
  if (mode === 'slope') return slope;
  return my - slope * mx;
}

export function regression(
  args: Args,
  ctx: EvalContext,
  mode: 'slope' | 'intercept',
): Value {
  const result = regressionWithArgs(args, ctx, 0, 1, mode);
  return isError(result) ? result : numeric(result);
}
