import { Args, EvalContext, raiseError } from '../evaluate.ts';
import { entries } from './common.ts';
import {
  isError,
  dateToSerial,
  parseNumberText,
  error,
  ErrorCode,
  CalcError,
  normalizeNumber,
} from '../values.ts';

export function collectValues(
  args: Args,
  ctx: EvalContext,
  index: number,
): number[] {
  const values: number[] = [];
  for (const entry of entries(args, ctx, index)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    switch (true) {
      case value === null:
        values.push(0);
        break;
      case typeof value === 'number':
        values.push(value);
        break;
      case value instanceof Date:
        values.push(dateToSerial(value));
        break;
      case typeof value === 'boolean':
        values.push(value ? 1 : 0);
        break;
      case typeof value === 'string': {
        const parsed = parseNumberText(value);
        if (parsed !== undefined) values.push(parsed);
        // TASK 124 (measured): a DIRECT text argument that is not a number answers #VALUE!
        // (IRR("foo") -> #VALUE!), while text inside references/arrays is ignored.
        else if (!entry.fromReference) raiseError(error(ErrorCode.value));
        break;
      }
    }
  }
  return values;
}

export function optional(args: Args, index: number, fallback: number): number {
  return args.isMissing(index) ? fallback : args.number(index);
}

export function numericOrError(value: number | CalcError): number | CalcError {
  if (value instanceof CalcError) return value;
  if (!Number.isFinite(value) || Number.isNaN(value))
    return error(ErrorCode.num);
  return normalizeNumber(value);
}
