import { Args, EvalContext, ScalarValue, MISSING } from '../evaluate.ts';
import type { NumberOptions } from './common-number-options.ts';
import { DEFAULT_NUMBERS } from './common-number-options.ts';
import { CalcError, raiseError, dateToSerial, parseNumberText, raise, ErrorCode, ReferenceValue, CalcArray } from '../values.ts';

/** Collects numeric values from arguments with SpreadJS coercion modes. */
export function numbers(
  args: Args,
  ctx: EvalContext,
  options: NumberOptions = {},
  start = 0,
  end = args.count,
): number[] {
  const config = { ...DEFAULT_NUMBERS, ...options };
  const result: number[] = [];
  const accept = (value: ScalarValue, fromReference: boolean, fromArray: boolean): void => {
    if (value instanceof CalcError) {
      if (config.errors === 'raise') raiseError(value);
      return;
    }
    if (value === null) {
      if (config.refNull === 'zero') result.push(0);
      return;
    }
    if (typeof value === 'number') {
      result.push(value);
      return;
    }
    if (value instanceof Date) {
      result.push(dateToSerial(value));
      return;
    }
    if (typeof value === 'string') {
      const mode = fromArray ? config.arrayText : fromReference ? config.refText : config.directText;
      if (mode === 'ignore') {
        if (fromReference) return;
        const parsed = parseNumberText(value);
        if (parsed !== undefined) result.push(parsed);
        return;
      }
      if (mode === 'error') {
        if (!fromReference) raise(ErrorCode.value);
        return;
      }
      if (mode === 'zero') {
        // TASK 124 (measured, official VARA/STDEVA/SKEW.P family): text in a reference counts as
        // its numeric value when it parses, otherwise as a literal 0.
        const parsed = parseNumberText(value);
        result.push(parsed !== undefined ? parsed : 0);
        return;
      }
      if (mode === 'allZero') {
        // TASK 124 (measured, official AVERAGEA family): text in a reference/array always counts 0.
        result.push(0);
        return;
      }
      const parsed = parseNumberText(value);
      if (parsed !== undefined) result.push(parsed);
      else if (!fromReference) raise(ErrorCode.value);
      return;
    }
    if (typeof value === 'boolean') {
      const boolMode = fromArray ? config.arrayBool : fromReference ? config.refBool : config.directBool;
      if (boolMode === 'ignore') return;
      if (boolMode === 'error') raise(ErrorCode.value);
      result.push(value ? 1 : 0);
      return;
    }
    raise(ErrorCode.value);
  };
  for (let index = start; index < end; index++) {
    const value = args.value(index);
    if (value === MISSING) accept(null, false, false);
    else if (value instanceof ReferenceValue) {
      for (const area of value.areas)
        for (let row = area.r1; row <= area.r2; row++)
          for (let col = area.c1; col <= area.c2; col++)
            accept(area.sheet._fastValue(row, col) as ScalarValue, true, false);
    } else if (value instanceof CalcArray) {
      for (const row of value.array) for (const item of row) accept(item as ScalarValue, true, true);
    } else accept(value as ScalarValue, false, false);
  }
  return result;
}
