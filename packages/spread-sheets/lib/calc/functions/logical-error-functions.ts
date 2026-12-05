import { define, type DefinedFunction } from './common.ts';
import { isError, ReferenceValue, CalcArray, ErrorCode } from '../values.ts';
import { safeScalar, scalarOf } from './logical-scalar.ts';

export const LOGICAL_ERROR_FUNCTIONS: DefinedFunction[] = [
  define(
    'IFERROR',
    2,
    2,
    (args, ctx) => {
      const value = args.value(0);
      if (isError(value)) return safeScalar(args, 1, ctx);
      if (value instanceof ReferenceValue) {
        const scalar = scalarOf(ctx, value);
        if (isError(scalar)) return safeScalar(args, 1, ctx);
        return scalar;
      }
      if (value instanceof CalcArray) return value;
      return value;
    },
    { lazy: true },
  ),
  define(
    'IFNA',
    2,
    2,
    (args, ctx) => {
      const value = args.value(0);
      if (isError(value) && value.error === ErrorCode.na)
        return safeScalar(args, 1, ctx);
      if (value instanceof ReferenceValue) {
        const scalar = scalarOf(ctx, value);
        if (isError(scalar) && scalar.error === ErrorCode.na)
          return safeScalar(args, 1, ctx);
        return scalar;
      }
      return value;
    },
    { lazy: true },
  ),
];
