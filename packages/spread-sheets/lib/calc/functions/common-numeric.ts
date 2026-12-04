import { CalcError, error, ErrorCode, normalizeNumber } from '../values.ts';

/** Numeric result guard: functions turn NaN into #NUM! but keep infinities. */
export function numeric(value: number): number | CalcError {
  if (Number.isNaN(value)) return error(ErrorCode.num);
  return normalizeNumber(value);
}

/**
 * Coerce a helper result that may be an error value into a number for plain
 * arithmetic, exactly like the implicit JS coercion did (CalcError object -> NaN).
 */
export function forMath(value: number | CalcError): number {
  return typeof value === 'number' ? value : Number.NaN;
}

export function integer(value: number): number {
  return Math.trunc(value);
}
