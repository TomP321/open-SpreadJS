import { Args, EvalContext, raiseError } from '../evaluate.ts';
import { entries } from './common.ts';
import {
  isError,
  dateToSerial,
  parseNumberText,
  error,
  ErrorCode,
  ReferenceValue,
  CalcArray,
} from '../values.ts';

export function collectNumbers(
  args: Args,
  ctx: EvalContext,
  index: number,
): number[] {
  const values: number[] = [];
  for (const entry of entries(args, ctx, index)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    switch (true) {
      case typeof value === 'number':
        values.push(value);
        break;
      case value instanceof Date:
        values.push(dateToSerial(value));
        break;
      case typeof value === 'boolean':
        // TASK 124 (measured): booleans inside references count as 1/0
        // (LINEST(A1:A3,B1:B3) fits x={4,5,1}); a direct boolean is accepted too.
        values.push(value ? 1 : 0);
        break;
      case typeof value === 'string': {
        const parsed = parseNumberText(value);
        if (parsed !== undefined) values.push(parsed);
        else if (!entry.fromReference) raiseError(error(ErrorCode.value));
        break;
      }
    }
  }
  return values;
}

/** TASK 124 (measured): PROB-style collectors reject any non-numeric text in references. */
export function collectNumbersStrict(
  args: Args,
  ctx: EvalContext,
  index: number,
): number[] {
  const values: number[] = [];
  for (const entry of entries(args, ctx, index)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    if (value === null) continue;
    switch (true) {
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
        if (parsed === undefined) raiseError(error(ErrorCode.value));
        values.push(parsed);
        break;
      }
      default:
        raiseError(error(ErrorCode.value));
    }
  }
  return values;
}

/** TASK 124 (measured): LINEST/TREND/GROWTH/LOGEST reject a 2-D first/second argument (#VALUE!). */
export function argIs2D(args: Args, index: number): boolean {
  const value = args.value(index);
  if (value instanceof ReferenceValue)
    return value.areas.some((area) => area.r2 > area.r1 && area.c2 > area.c1);
  if (value instanceof CalcArray)
    return value.rowCount > 1 && value.colCount > 1;
  return false;
}

export function toFlag(args: Args, index: number): boolean {
  // TASK 124 (measured): LINEST/TREND flags accept numbers (any non-zero value is TRUE).
  const value = args.safe(index);
  if (isError(value)) return true;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (value === null) return false;
  return true;
}
