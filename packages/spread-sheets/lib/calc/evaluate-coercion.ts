import { type EvalContext } from './evaluate-types.ts';
import {
  Value,
  Missing,
  ScalarValue,
  MissingValue,
  ReferenceValue,
  error,
  ErrorCode,
  CalcArray,
  isLambda,
  parseNumberText,
  raise,
  dateToSerial,
  isError,
  raiseError,
  numberToText,
} from './values.ts';
import {
  implicitIntersect,
  ExternalRangeArray,
} from './evaluate-intersection.ts';

/** Converts any value to its scalar (non-reference, non-array) form. */
export function scalar(ctx: EvalContext, value: Value | Missing): ScalarValue {
  if (value instanceof MissingValue) return null;
  if (value instanceof ReferenceValue) return implicitIntersect(ctx, value);
  // External multi-cell ranges intersect like internal references (trial probe
  // `io2:update-after`: a 2x2 external range in scalar position answers #VALUE!).
  if (value instanceof ExternalRangeArray) {
    const bounds = value.bounds;
    // The intersection bounds guarantee the addressed entry in the loaded range.
    if (bounds.r1 === bounds.r2 && bounds.c1 <= ctx.col && ctx.col <= bounds.c2)
      return scalar(ctx, value.array[0]![ctx.col - bounds.c1]!);
    if (bounds.c1 === bounds.c2 && bounds.r1 <= ctx.row && ctx.row <= bounds.r2)
      return scalar(ctx, value.array[ctx.row - bounds.r1]![0]!);
    return error(ErrorCode.value);
  }
  if (value instanceof CalcArray) return value.at(0, 0);
  if (isLambda(value)) return error(ErrorCode.value);
  return value;
}

export function toNumber(ctx: EvalContext, value: Value | Missing): number {
  const resolved = scalar(ctx, value);
  if (resolved === null) return 0;
  if (typeof resolved === 'number') return resolved;
  if (typeof resolved === 'boolean') return resolved ? 1 : 0;
  if (typeof resolved === 'string') {
    const parsed = parseNumberText(resolved);
    if (parsed === undefined) raise(ErrorCode.value);
    return parsed;
  }
  if (resolved instanceof Date) return dateToSerial(resolved);
  if (isError(resolved)) raiseError(resolved);
  raise(ErrorCode.value);
}

export function toText(ctx: EvalContext, value: Value | Missing): string {
  const resolved = scalar(ctx, value);
  if (resolved === null) return '';
  if (typeof resolved === 'string') return resolved;
  if (typeof resolved === 'boolean') return resolved ? 'TRUE' : 'FALSE';
  if (typeof resolved === 'number') return numberToText(resolved);
  if (resolved instanceof Date) return numberToText(dateToSerial(resolved));
  if (isError(resolved)) raiseError(resolved);
  raise(ErrorCode.value);
}

export function toBoolean(ctx: EvalContext, value: Value | Missing): boolean {
  const resolved = scalar(ctx, value);
  if (resolved === null) return false;
  if (typeof resolved === 'boolean') return resolved;
  if (typeof resolved === 'number') return resolved !== 0;
  if (typeof resolved === 'string') {
    const upper = resolved.toUpperCase();
    if (upper === 'TRUE') return true;
    if (upper === 'FALSE') return false;
    raise(ErrorCode.value);
  }
  if (resolved instanceof Date) return true;
  if (isError(resolved)) raiseError(resolved);
  raise(ErrorCode.value);
}
