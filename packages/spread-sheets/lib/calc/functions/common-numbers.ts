import { Args, EvalContext, MISSING } from '../evaluate.ts';
import type { NumberOptions } from './common-number-options.ts';
import { DEFAULT_NUMBERS } from './common-number-options.ts';
import {
  CalcError,
  raiseError,
  dateToSerial,
  parseNumberText,
  raise,
  ErrorCode,
  ReferenceValue,
  CalcArray,
} from '../values.ts';

/** Collects numeric values from arguments with reference coercion modes. */
export function numbers(
  args: Args,
  ctx: EvalContext,
  options: NumberOptions = {},
  start = 0,
  end = args.count,
): number[] {
  const config = { ...DEFAULT_NUMBERS, ...options };
  const result: number[] = [];
  const accept = (
    value: unknown,
    fromReference: boolean,
    fromArray: boolean,
  ): void => {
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
      let mode: typeof config.directText;
      if (fromArray) mode = config.arrayText;
      else if (fromReference) mode = config.refText;
      else mode = config.directText;
      switch (mode) {
        case 'ignore': {
          if (fromReference) return;
          const parsed = parseNumberText(value);
          if (parsed !== undefined) result.push(parsed);
          return;
        }
        case 'error':
          if (!fromReference) raise(ErrorCode.value);
          return;
        case 'zero': {
          // TASK 124 (measured, official VARA/STDEVA/SKEW.P family): text in a reference counts as
          // its numeric value when it parses, otherwise as a literal 0.
          const parsed = parseNumberText(value);
          result.push(parsed !== undefined ? parsed : 0);
          return;
        }
        case 'allZero':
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
      let boolMode: typeof config.directBool;
      if (fromArray) boolMode = config.arrayBool;
      else if (fromReference) boolMode = config.refBool;
      else boolMode = config.directBool;
      if (boolMode === 'ignore') return;
      if (boolMode === 'error') raise(ErrorCode.value);
      result.push(value ? 1 : 0);
      return;
    }
    raise(ErrorCode.value);
  };
  for (let index = start; index < end; index++) {
    const value = args.value(index);
    switch (true) {
      case value === MISSING:
        accept(null, false, false);
        break;
      case value instanceof ReferenceValue:
        for (const area of value.areas)
          for (let row = area.r1; row <= area.r2; row++)
            for (let col = area.c1; col <= area.c2; col++)
              accept(area.sheet._fastValue(row, col), true, false);
        break;
      case value instanceof CalcArray:
        for (const row of value.array)
          for (const item of row) accept(item, true, true);
        break;
      default:
        accept(value, false, false);
    }
  }
  return result;
}
