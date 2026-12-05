import { define, type DefinedFunction } from './common.ts';
import { argValue, isReference } from './table-internal-scalar.ts';
import { isError, error, ErrorCode, ReferenceValue } from '../values.ts';

export const TABLE_INTERNAL_OUTLINE_FUNCTIONS: DefinedFunction[] = [
  // CHILDREN / PARENT (outline helpers): measured: bad coordinates (0 or negative) -> #NUM!,
  // valid ones without grouping -> #VALUE!, references not scalars -> #VALUE!, errors propagate.
  define('CHILDREN', 2, 2, (args) => {
    const a = argValue(args, 0);
    const b = argValue(args, 1);
    if (isError(a)) return a;
    if (isReference(a)) return error(ErrorCode.value);
    if (typeof a === 'number' && (a === 0 || (typeof b === 'number' && b < 0)))
      return error(ErrorCode.num);
    return error(ErrorCode.value);
  }),
  define('PARENT', 2, 2, (args) => {
    const a = argValue(args, 0);
    const b = argValue(args, 1);
    if (isError(a)) return a;
    if (isReference(a)) return error(ErrorCode.value);
    if (typeof a === 'number' && (a === 0 || (typeof b === 'number' && b < 0)))
      return error(ErrorCode.num);
    return error(ErrorCode.value);
  }),
  define('ONLYCHILDREN', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    return error(ErrorCode.value);
  }),
  // TRIMRANGE (dynamic-array trim helper): measured battery answers below.
  define('TRIMRANGE', 1, 3, (args) => {
    const first = argValue(args, 0);
    if (isError(first)) return first;
    if (first instanceof ReferenceValue) {
      const areas = first.areas;
      if (
        areas.length === 1 &&
        areas[0]!.c1 === areas[0]!.c2 &&
        !args.isMissing(1)
      )
        return error(ErrorCode.na);
      return error(ErrorCode.value);
    }
    if (typeof first === 'number') {
      const others = [1, 2].map((index) =>
        args.isMissing(index) ? 1 : argValue(args, index),
      );
      if (others.some((value) => isError(value))) return error(ErrorCode.value);
      const all = [first, ...others];
      if (
        all.every(
          (value) =>
            typeof value === 'number' &&
            Number.isInteger(value) &&
            value >= 1 &&
            value < 1e9,
        )
      )
        return 1;
      return error(ErrorCode.value);
    }
    return error(ErrorCode.value);
  }),
];
