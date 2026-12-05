import { Args } from '../evaluate.ts';
import {
  CalcError,
  ReferenceValue,
  error,
  ErrorCode,
  dateToSerial,
  parseNumberText,
  CalcArray,
  serialToDate,
  normalizeNumber,
} from '../values.ts';

// TASK 124 (measured on the trial): every date argument of the bond/discount
// functions is a strict scalar — a multi-cell range answers #VALUE!, text that is
// not a number answers #VALUE!, an empty cell answers #VALUE!, an error value is
// propagated, TRUE/FALSE coerce to 1/0, numeric text coerces.
export function dateArg(args: Args, index: number): number | CalcError {
  let value = args.value(index);
  // A single-cell reference reads through (its error value propagates, measured);
  // only non-intersecting / multi-cell references answer #VALUE!.
  if (value instanceof ReferenceValue) {
    const areas = value.areas;
    if (
      areas.length === 1 &&
      areas[0]!.r1 === areas[0]!.r2 &&
      areas[0]!.c1 === areas[0]!.c2
    ) {
      value = args
        .environment()
        .host.getCellValue(areas[0]!.sheet, areas[0]!.r1, areas[0]!.c1);
    } else return error(ErrorCode.value);
  }
  if (value instanceof CalcError) return value;
  if (isReferenceLike(value)) return error(ErrorCode.value);
  if (value === null || value === undefined) return error(ErrorCode.value);
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : error(ErrorCode.num);
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') {
    const parsed = parseNumberText(value);
    return parsed !== undefined ? parsed : error(ErrorCode.value);
  }
  return error(ErrorCode.value);
}

function isReferenceLike(value: unknown): boolean {
  return (
    value instanceof ReferenceValue ||
    value instanceof CalcArray ||
    Array.isArray(value)
  );
}

// TASK 124 (measured): basis must be an integer 0..4, otherwise #NUM!.
export function basisArg(args: Args, index: number): number | CalcError {
  if (args.isMissing(index)) return 0;
  const basis = Math.trunc(args.number(index));
  if (basis < 0 || basis > 4) return error(ErrorCode.num);
  return basis;
}

// Serials far outside the supported calendar (Excel max 2958465) are invalid dates.
export function validSerial(serial: number): boolean {
  return Number.isFinite(serial) && serial >= -695755 && serial <= 2958465;
}

export function roundDate(serial: number): Date {
  return serialToDate(Math.round(serial));
}

export function isErr(value: unknown): value is CalcError {
  return typeof value === 'object' && value !== null && 'error' in value;
}

export function numericResult(value: number): number | CalcError {
  if (!Number.isFinite(value) || Number.isNaN(value))
    return error(ErrorCode.num);
  return normalizeNumber(value);
}
