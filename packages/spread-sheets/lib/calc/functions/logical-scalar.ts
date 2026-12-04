import { EvalContext, MISSING, Args } from '../evaluate.ts';
import {
  Value,
  ScalarValue,
  ReferenceValue,
  error,
  ErrorCode,
  CalcArray,
  isMissing,
  isLambda,
  CalcError,
  isError,
  numberToText,
  dateToSerial,
} from '../values.ts';

export function scalarOf(ctx: EvalContext, value: Value): ScalarValue {
  if (value instanceof ReferenceValue) {
    const area = value.areas[0];
    if (!area) return error(ErrorCode.value);
    if (area.r1 === area.r2 && area.c1 === area.c2) return ctx.host.getCellValue(area.sheet, area.r1, area.c1);
    if (area.r1 === area.r2) {
      if (ctx.col < area.c1 || ctx.col > area.c2) return error(ErrorCode.value);
      return ctx.host.getCellValue(area.sheet, area.r1, ctx.col);
    }
    if (area.c1 === area.c2) {
      if (ctx.row < area.r1 || ctx.row > area.r2) return error(ErrorCode.value);
      return ctx.host.getCellValue(area.sheet, ctx.row, area.c1);
    }
    return error(ErrorCode.value);
  }
  if (value instanceof CalcArray) return value.at(0, 0);
  if (isMissing(value) || value === MISSING) return null;
  if (isLambda(value)) return error(ErrorCode.value);
  return value as ScalarValue;
}

export function truthy(value: ScalarValue): boolean | CalcError {
  if (isError(value)) return value;
  if (value === null) return false;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const upper = value.toUpperCase();
    if (upper === 'TRUE') return true;
    if (upper === 'FALSE') return false;
    return error(ErrorCode.value);
  }
  return true;
}

export function safeScalar(args: Args, index: number, ctx: EvalContext): Value {
  const value = args.value(index);
  if (value instanceof ReferenceValue || value instanceof CalcArray) return value;
  if (isMissing(value)) return null;
  void ctx;
  return value as ScalarValue;
}

export function compareEquality(a: ScalarValue, b: ScalarValue): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (typeof a === 'string' && typeof b === 'string') return a.toLowerCase() === b.toLowerCase();
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b;
  if (typeof a === 'number' && typeof b === 'string') return numberToText(a) === b;
  if (typeof a === 'string' && typeof b === 'number') return a === numberToText(b);
  return false;
}

export function dateSerial(value: Date): number {
  return dateToSerial(value);
}

export function valueType(value: ScalarValue): number {
  if (isError(value)) return 16;
  if (value === null) return 1;
  if (typeof value === 'number') return 1;
  if (value instanceof Date) return 1;
  if (typeof value === 'string') return 2;
  if (typeof value === 'boolean') return 4;
  return 1;
}
