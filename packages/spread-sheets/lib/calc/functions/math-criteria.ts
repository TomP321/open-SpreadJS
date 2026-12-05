import { Args, EvalContext, MISSING, raiseError } from '../evaluate.ts';
import {
  Value,
  ReferenceValue,
  error,
  ErrorCode,
  normalizeNumber,
  ScalarValue,
  parseNumberText,
  dateToSerial,
  CalcError,
} from '../values.ts';
import { entries, makeCriterion, matchesCriterion } from './common.ts';

export function criteriaSum(
  args: Args,
  ctx: EvalContext,
  mode: 'sum' | 'average' | 'count' | 'max' | 'min',
): Value {
  const rangeEntries = [...entries(args, ctx, 0)];
  /* TASK 124 (measured on the trial): SUMIF's range and sum_range must be real references —
   * `=SUMIF(1,2,3)` and `=SUMIF(A1:A3,1,2)` both answer `#VALUE!`. */
  if (!(args.value(0) instanceof ReferenceValue)) return error(ErrorCode.value);
  if (args.count > 2 && !(args.value(2) instanceof ReferenceValue))
    return error(ErrorCode.value);
  const criterion = makeCriterion(args.scalar(1));
  const sumArg = args.count > 2 ? args.value(2) : undefined;
  const sumEntries =
    sumArg !== undefined && sumArg !== MISSING
      ? [...entries(args, ctx, 2)]
      : rangeEntries;
  const values: number[] = [];
  for (let index = 0; index < rangeEntries.length; index++) {
    const entry = rangeEntries[index]!;
    if (!matchesCriterion(criterion, entry.value, ctx)) continue;
    const target = sumEntries[index]?.value ?? null;
    if (mode === 'count') {
      values.push(1);
      continue;
    }
    const numeric = sumValue(target);
    if (numeric !== undefined) values.push(numeric);
  }
  if (mode === 'count') return values.length;
  if (!values.length)
    return mode === 'sum' || mode === 'max' || mode === 'min'
      ? 0
      : error(ErrorCode.div0);
  switch (mode) {
    case 'sum':
      return normalizeNumber(values.reduce((sum, value) => sum + value, 0));
    case 'average':
      return normalizeNumber(
        values.reduce((sum, value) => sum + value, 0) / values.length,
      );
    case 'max':
      return Math.max(...values);
    default:
      return Math.min(...values);
  }
}

export function sumValue(value: ScalarValue): number | undefined {
  if (value === null) return undefined;
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') return parseNumberText(value);
  if (value instanceof Date) return dateToSerial(value);
  if (value instanceof CalcError) raiseError(value);
  return undefined;
}
