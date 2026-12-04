import { define, type DefinedFunction } from './common.ts';
import { scalarOf, compareEquality, safeScalar } from './logical-scalar.ts';
import { isError, error, ErrorCode } from '../values.ts';

export const LOGICAL_BRANCH_FUNCTIONS: DefinedFunction[] = [
  define(
    'SWITCH',
    3,
    253,
    (args, ctx) => {
      const target = args.value(0);
      const targetScalar = scalarOf(ctx, target);
      if (isError(targetScalar)) return targetScalar;
      let index = 1;
      for (; index + 1 < args.count; index += 2) {
        const candidate = scalarOf(ctx, args.value(index));
        if (isError(candidate)) return candidate;
        const comparison = compareEquality(targetScalar, candidate);
        if (comparison) return safeScalar(args, index + 1, ctx);
      }
      if (index < args.count) return safeScalar(args, index, ctx);
      return error(ErrorCode.na);
    },
    { lazy: true },
  ),
  define(
    'CHOOSE',
    2,
    255,
    (args, ctx) => {
      const index = args.number(0);
      if (index < 1 || index >= args.count) return error(ErrorCode.value);
      return safeScalar(args, Math.trunc(index), ctx);
    },
    { lazy: true },
  ),
];
