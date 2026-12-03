import { Args, EvalContext } from '../evaluate.ts';
import { Value, error, ErrorCode } from '../values.ts';
import { numbers, NUMBER_MODES, numeric } from './common.ts';

export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function variance(values: number[], sample: boolean): number {
  const average = mean(values);
  let sum = 0;
  for (const value of values) sum += (value - average) ** 2;
  return sum / (sample ? values.length - 1 : values.length);
}

export function stdev(
  args: Args,
  ctx: EvalContext,
  sample: boolean,
  aMode: boolean,
  squared: boolean,
  directBoolError = false,
): Value {
  const values = aMode
    ? numbers(args, ctx, directBoolError ? NUMBER_MODES.avar : NUMBER_MODES.avarCoerce)
    : numbers(args, ctx, NUMBER_MODES.average);
  if (sample && values.length < 2) return error(ErrorCode.div0);
  if (!values.length) return error(ErrorCode.div0);
  const result = variance(values, sample);
  return numeric(squared ? result : Math.sqrt(result));
}
