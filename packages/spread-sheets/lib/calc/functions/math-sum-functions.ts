import {
  define,
  numbers,
  NUMBER_MODES,
  numeric,
  type DefinedFunction,
} from './common.ts';
import {
  ReferenceValue,
  CalcError,
  dateToSerial,
  parseNumberText,
  CalcArray,
  isError,
  normalizeNumber,
} from '../values.ts';
import { sumReferenceValues, raiseError, MISSING } from '../evaluate.ts';

export const MATH_SUM_FUNCTIONS: DefinedFunction[] = [
  define('SUM', 1, 255, (args, ctx) => {
    if (args.count === 1) {
      const single = args.value(0);
      if (single instanceof ReferenceValue)
        return sumReferenceValues(ctx, single);
    }
    let total = 0;
    for (let index = 0; index < args.count; index++) {
      const value = args.value(index);
      if (value instanceof ReferenceValue) {
        for (const area of value.areas) {
          const sheet = area.sheet;
          for (let row = area.r1; row <= area.r2; row++) {
            for (let col = area.c1; col <= area.c2; col++) {
              const cell = sheet._fastValue(row, col);
              switch (true) {
                case typeof cell === 'number':
                  total += cell;
                  break;
                case cell instanceof CalcError:
                  raiseError(cell);
                  break;
                case typeof cell === 'boolean':
                  total += cell ? 1 : 0;
                  break;
                case cell instanceof Date:
                  total += dateToSerial(cell);
                  break;
                case typeof cell === 'string': {
                  const parsed = parseNumberText(cell);
                  if (parsed !== undefined) total += parsed;
                  break;
                }
              }
            }
          }
        }
      } else if (value instanceof CalcArray) {
        for (const line of value.array)
          for (const item of line) {
            if (typeof item === 'number') total += item;
            else if (isError(item)) raiseError(item);
          }
      } else if (value !== MISSING) {
        if (isError(value)) raiseError(value);
        switch (true) {
          case typeof value === 'number':
            total += value;
            break;
          case typeof value === 'boolean':
            total += value ? 1 : 0;
            break;
          case value instanceof Date:
            total += dateToSerial(value);
            break;
          case typeof value === 'string': {
            const parsed = parseNumberText(value);
            if (parsed !== undefined) total += parsed;
            break;
          }
        }
      }
    }
    return normalizeNumber(total);
  }),
  define('PRODUCT', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.average);
    if (!values.length) return 0;
    let product = 1;
    for (const value of values) product *= value;
    return numeric(product);
  }),
  define('SUMSQ', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.sumsq);
    return normalizeNumber(
      values.reduce((sum, value) => sum + value * value, 0),
    );
  }),
];
