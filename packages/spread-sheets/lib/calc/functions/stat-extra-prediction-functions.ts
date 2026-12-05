import { define, type DefinedFunction } from './common.ts';
import { argIs2D, collectNumbers, toFlag } from './stat-extra-collect.ts';
import {
  error,
  ErrorCode,
  isError,
  CalcArray,
  normalizeNumber,
} from '../values.ts';
import { regress } from './stat-extra-regression.ts';

export const STAT_EXTRA_PREDICTION_FUNCTIONS: DefinedFunction[] = [
  define('TREND', 1, 4, (args, ctx) => {
    // TASK 124 (measured): 2-D known_y/known_x -> #VALUE!; known_y/known_x size mismatch -> #N/A.
    if (argIs2D(args, 0) || argIs2D(args, 1)) return error(ErrorCode.value);
    const y = collectNumbers(args, ctx, 0);
    const x = args.isMissing(1)
      ? y.map((_, index) => index + 1)
      : collectNumbers(args, ctx, 1);
    const constant = args.isMissing(3) ? true : toFlag(args, 3);
    const regression = regress(x, y, constant);
    if (isError(regression)) return regression;
    const newX = args.isMissing(2) ? x : collectNumbers(args, ctx, 2);
    return new CalcArray(
      newX.map((value) => [
        normalizeNumber(regression.slope * value + regression.intercept),
      ]),
    );
  }),
  define('GROWTH', 1, 4, (args, ctx) => {
    // TASK 124 (measured): 2-D known_y/known_x -> #VALUE!; size mismatch -> #N/A; y<=0 -> #NUM!.
    if (argIs2D(args, 0) || argIs2D(args, 1)) return error(ErrorCode.value);
    const yValues = collectNumbers(args, ctx, 0);
    if (yValues.some((value) => value <= 0)) return error(ErrorCode.num);
    const x = args.isMissing(1)
      ? yValues.map((_, index) => index + 1)
      : collectNumbers(args, ctx, 1);
    const constant = args.isMissing(3) ? true : toFlag(args, 3);
    const regression = regress(
      x,
      yValues.map((value) => Math.log(value)),
      constant,
    );
    if (isError(regression)) return regression;
    const newX = args.isMissing(2) ? x : collectNumbers(args, ctx, 2);
    return new CalcArray(
      newX.map((value) => [
        normalizeNumber(
          Math.exp(regression.slope * value + regression.intercept),
        ),
      ]),
    );
  }),
];
