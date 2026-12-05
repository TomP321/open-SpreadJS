import { define, type DefinedFunction } from './common.ts';
import {
  isError,
  error,
  ErrorCode,
  ReferenceValue,
  CalcArray,
} from '../values.ts';
import { arrayCondition, selectArray } from './logical-array-condition.ts';
import { truthy, scalarOf, safeScalar } from './logical-scalar.ts';
import { MISSING } from '../evaluate.ts';

export const LOGICAL_IF_FUNCTIONS: DefinedFunction[] = [
  define(
    'IF',
    2,
    3,
    (args, ctx) => {
      const condition = args.value(0);
      if (isError(condition)) return condition;
      const array = arrayCondition(ctx, condition);
      if (array) {
        return selectArray(
          args,
          ctx,
          array,
          () => args.value(1),
          () => args.value(2),
        );
      }
      const test = truthy(scalarOf(ctx, condition));
      if (isError(test)) return test;
      if (test) {
        if (args.isMissing(1)) return 0;
        return safeScalar(args, 1, ctx);
      }
      if (args.isMissing(2)) return false;
      return safeScalar(args, 2, ctx);
    },
    { lazy: true },
  ),
  define(
    'IFS',
    2,
    254,
    (args, ctx) => {
      for (let index = 0; index + 1 < args.count; index += 2) {
        // TASK 124 (measured): IFS scalarizes a 1-D reference to its first cell
        // (IFS(A1:A3,1,2) -> 1) but rejects 2-D references (-> #VALUE!); errors and text answer #VALUE!.
        let value = args.value(index);
        if (value === MISSING) return error(ErrorCode.value);
        if (value instanceof ReferenceValue) {
          if (value.areas.length !== 1) return error(ErrorCode.value);
          const area = value.areas[0]!;
          if (area.r2 > area.r1 && area.c2 > area.c1)
            return error(ErrorCode.value);
          value = ctx.host.getCellValue(area.sheet, area.r1, area.c1);
        }
        if (isError(value) || value instanceof CalcArray)
          return error(ErrorCode.value);
        if (typeof value !== 'boolean' && typeof value !== 'number') {
          if (typeof value === 'string') {
            const upper = value.toUpperCase();
            if (upper !== 'TRUE' && upper !== 'FALSE')
              return error(ErrorCode.value);
            if (upper === 'TRUE') return safeScalar(args, index + 1, ctx);
            continue;
          }
          return error(ErrorCode.value);
        }
        if (value === true || (typeof value === 'number' && value !== 0))
          return safeScalar(args, index + 1, ctx);
      }
      return error(ErrorCode.na);
    },
    { lazy: true },
  ),
];
