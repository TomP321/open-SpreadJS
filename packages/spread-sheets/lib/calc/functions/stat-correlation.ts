import { Args, EvalContext } from '../evaluate.ts';
import {
  CalcError,
  parseNumberText,
  error,
  ErrorCode,
  Value,
  isError,
} from '../values.ts';
import { collectPairs } from './stat-collect.ts';
import { mean } from './stat-moments.ts';
import { numeric } from './common.ts';

export function strictTextPair(args: Args): CalcError | undefined {
  for (const index of [0, 1]) {
    const raw = args.value(index);
    if (typeof raw === 'string' && parseNumberText(raw) === undefined)
      return error(ErrorCode.value);
  }
  return undefined;
}

export function correlation(args: Args, ctx: EvalContext): Value {
  const pairs = collectPairs(args, ctx);
  if (isError(pairs)) return pairs;
  const { x, y } = pairs;
  if (x.length < 2) return error(ErrorCode.div0);
  const mx = mean(x),
    my = mean(y);
  let numerator = 0,
    sx = 0,
    sy = 0;
  for (let index = 0; index < x.length; index++) {
    numerator += (x[index]! - mx) * (y[index]! - my);
    sx += (x[index]! - mx) ** 2;
    sy += (y[index]! - my) ** 2;
  }
  if (sx === 0 || sy === 0) return error(ErrorCode.div0);
  return numeric(numerator / Math.sqrt(sx * sy));
}

export function covariance(
  args: Args,
  ctx: EvalContext,
  sample: boolean,
): Value {
  const pairs = collectPairs(args, ctx);
  if (isError(pairs)) return pairs;
  const { x } = pairs;
  // TASK 124 (measured): both P and S variants need at least two pairs (COVARIANCE.P(1,2) -> #DIV/0!).
  if (x.length < 2) return error(ErrorCode.div0);
  const { x: xs, y: ys } = pairs;
  const mx = mean(xs),
    my = mean(ys);
  let sum = 0;
  for (let index = 0; index < xs.length; index++)
    sum += (xs[index]! - mx) * (ys[index]! - my);
  return numeric(sum / (sample ? xs.length - 1 : xs.length));
}
