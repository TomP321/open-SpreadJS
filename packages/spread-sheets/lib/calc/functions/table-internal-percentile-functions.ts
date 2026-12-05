import { define, type DefinedFunction } from './common.ts';
import { argValue, isReference } from './table-internal-scalar.ts';
import {
  isError,
  error,
  ErrorCode,
  ReferenceValue,
  parseNumberText,
} from '../values.ts';

export const TABLE_INTERNAL_PERCENTILE_FUNCTIONS: DefinedFunction[] = [
  // PERCENTOF(part, total): measured SUM-of-first-argument semantics: references sum their
  // numeric values (text numbers and booleans count), direct text counts 0, errors answer #NUM!.
  define('PERCENTOF', 2, 2, (args) => {
    let part = 0;
    const first = argValue(args, 0);
    if (isError(first)) return error(ErrorCode.num);
    if (first instanceof ReferenceValue) {
      for (const area of first.areas)
        for (let row = area.r1; row <= area.r2; row++)
          for (let col = area.c1; col <= area.c2; col++) {
            const value = area.sheet._fastValue(row, col);
            if (typeof value === 'number') part += value;
            else if (typeof value === 'string') {
              const parsed = parseNumberText(value);
              if (parsed !== undefined) part += parsed;
            } else if (typeof value === 'boolean') part += value ? 1 : 0;
          }
    } else if (typeof first === 'number') part = first;
    else if (typeof first === 'boolean') part = first ? 1 : 0;
    const second = argValue(args, 1);
    if (isError(second)) return error(ErrorCode.num);
    if (isReference(second)) return error(ErrorCode.num);
    let total = 0;
    if (typeof second === 'number') total = second;
    else if (typeof second === 'boolean') total = second ? 1 : 0;
    if (total === 0) return error(ErrorCode.div0);
    return part / total;
  }),
  // NTILE: percentile helper used inside a table; measured outside a table it answers 0 for
  // scalars, #VALUE! for references and propagates errors.
  define('NTILE', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    return 0;
  }),
];
