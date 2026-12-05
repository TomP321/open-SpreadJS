import { define, type DefinedFunction } from './common.ts';
import { collectNumbers, argIs2D, toFlag } from './stat-extra-collect.ts';
import { regress } from './stat-extra-regression.ts';
import {
  isError,
  error,
  ErrorCode,
  normalizeNumber,
  ScalarValue,
  CalcArray,
} from '../values.ts';
import { mean } from './stat-extra-moments.ts';

export const STAT_EXTRA_FIT_FUNCTIONS: DefinedFunction[] = [
  define('STEYX', 2, 2, (args, ctx) => {
    const y = collectNumbers(args, ctx, 0);
    const x = collectNumbers(args, ctx, 1);
    const regression = regress(x, y, true);
    if (isError(regression)) return regression;
    if (regression.points < 3) return error(ErrorCode.div0);
    return normalizeNumber(Math.sqrt(regression.sse / (regression.points - 2)));
  }),
  define('LINEST', 1, 4, (args, ctx) => {
    // TASK 124 (measured): a 2-D known_y/known_x answers #VALUE! and a size mismatch
    // answers #NUM! (LINEST(A1:A3,1,2)); a single pair is degenerate with slope 0 (LINEST(1,2) -> 0).
    if (argIs2D(args, 0) || argIs2D(args, 1)) return error(ErrorCode.value);
    const y = collectNumbers(args, ctx, 0);
    const x = args.isMissing(1)
      ? y.map((_, index) => index + 1)
      : collectNumbers(args, ctx, 1);
    const constant = args.isMissing(2) ? true : toFlag(args, 2);
    const stats = args.isMissing(3) ? false : toFlag(args, 3);
    const regression = regress(x, y, constant);
    if (isError(regression)) return error(ErrorCode.num);
    const n = regression.points;
    const rows: ScalarValue[][] = [
      [
        normalizeNumber(regression.slope),
        normalizeNumber(regression.intercept),
      ],
    ];
    if (stats) {
      const sey =
        n > 2 ? Math.sqrt(regression.sse / (n - 2)) : error(ErrorCode.na);
      const sxx =
        x.reduce((sum, value) => sum + value * value, 0) - n * mean(x) ** 2;
      const seSlope =
        typeof sey === 'number' && sxx > 0
          ? sey / Math.sqrt(sxx)
          : error(ErrorCode.na);
      const seIntercept =
        typeof sey === 'number'
          ? sey * Math.sqrt(1 / n + mean(x) ** 2 / (sxx || 1))
          : error(ErrorCode.na);
      const r2 =
        regression.ssr + regression.sse !== 0
          ? regression.ssr / (regression.ssr + regression.sse)
          : error(ErrorCode.na);
      rows.push([seSlope, seIntercept]);
      rows.push([r2, sey]);
      rows.push([n - 2, regression.ssr]);
    }
    return new CalcArray(rows);
  }),
  define('LOGEST', 1, 4, (args, ctx) => {
    // TASK 124 (measured): 2-D known_y/known_x -> #VALUE!, size mismatch -> #NUM!, degenerate
    // single pair -> 0 (the trial short-circuits before the y>0 check: LOGEST(0,-1,1e10,.5) -> 0).
    if (argIs2D(args, 0) || argIs2D(args, 1)) return error(ErrorCode.value);
    const yValues = collectNumbers(args, ctx, 0);
    const x = args.isMissing(1)
      ? yValues.map((_, index) => index + 1)
      : collectNumbers(args, ctx, 1);
    if (x.length !== yValues.length) return error(ErrorCode.num);
    const constant = args.isMissing(2) ? true : toFlag(args, 2);
    if (x.length < 2) return new CalcArray([[0, 0]]);
    if (yValues.some((value) => value <= 0)) return error(ErrorCode.num);
    const y = yValues.map((value) => Math.log(value));
    const regression = regress(x, y, constant);
    if (isError(regression)) return regression;
    const rows: ScalarValue[][] = [
      [
        normalizeNumber(Math.exp(regression.slope)),
        normalizeNumber(Math.exp(regression.intercept)),
      ],
    ];
    return new CalcArray(rows);
  }),
];
