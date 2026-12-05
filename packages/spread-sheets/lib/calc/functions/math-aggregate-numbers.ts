import {
  NestedArgs,
  iterateWrapped,
  IgnoreErrorArgs,
} from './math-aggregate-args.ts';
import { EvalContext, raiseError } from '../evaluate.ts';
import {
  isError,
  dateToSerial,
  Value,
  error,
  ErrorCode,
  normalizeNumber,
} from '../values.ts';
import { numeric } from './common.ts';
import { modeValue } from './math-aggregate-statistics.ts';

export function numericList(
  args: NestedArgs,
  ctx: EvalContext,
  ignoreErrors = false,
): number[] {
  const values: number[] = [];
  for (const value of iterateWrapped(args, ctx)) {
    if (isError(value)) {
      if (ignoreErrors) continue;
      raiseError(value);
    }
    if (value === null) continue;
    if (typeof value === 'number') values.push(value);
    else if (value instanceof Date) values.push(dateToSerial(value));
  }
  return values;
}

export function averageValues(args: NestedArgs, ctx: EvalContext): Value {
  const values = numericList(args, ctx, args instanceof IgnoreErrorArgs);
  if (!values.length) return error(ErrorCode.div0);
  return normalizeNumber(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

export function countValues(
  args: NestedArgs,
  ctx: EvalContext,
  countAll: boolean,
): Value {
  let count = 0;
  for (const value of iterateWrapped(args, ctx)) {
    if (countAll) {
      if (value !== null) count++;
    } else if (typeof value === 'number' || value instanceof Date) count++;
  }
  return count;
}

export function aggregateValues(
  args: NestedArgs,
  ctx: EvalContext,
  mode: 'sum' | 'max' | 'min' | 'product' | 'mode' | 'large' | 'small',
  parameter = 0,
): Value {
  const values = numericList(args, ctx, args instanceof IgnoreErrorArgs);
  switch (mode) {
    case 'sum':
      return normalizeNumber(values.reduce((sum, value) => sum + value, 0));
    case 'product':
      return values.length
        ? numeric(values.reduce((product, value) => product * value, 1))
        : 0;
    case 'max':
      return values.length ? Math.max(...values) : 0;
    case 'min':
      return values.length ? Math.min(...values) : 0;
    case 'mode':
      return modeValue(values);
  }
  const sorted = [...values].sort((a, b) => b - a);
  if (mode === 'large') return sorted[parameter - 1] ?? error(ErrorCode.num);
  return sorted[sorted.length - parameter] ?? error(ErrorCode.num);
}
