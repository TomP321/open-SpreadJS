import { define, type DefinedFunction } from './common.ts';
import { tTest, chiTest } from './stat-extra-tests.ts';
import { collectNumbers } from './stat-extra-collect.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { varianceOf, mean } from './stat-extra-moments.ts';
import { fCdf, normalCdf } from './special.ts';

export const STAT_EXTRA_HYPOTHESIS_FUNCTIONS: DefinedFunction[] = [
  define('T.TEST', 4, 4, (args, ctx) => tTest(args, ctx)),
  define('TTEST', 4, 4, (args, ctx) => tTest(args, ctx)),
  define('F.TEST', 2, 2, (args, ctx) => {
    const left = collectNumbers(args, ctx, 0);
    const right = collectNumbers(args, ctx, 1);
    if (left.length < 2 || right.length < 2) return error(ErrorCode.div0);
    const a = varianceOf(left).variance;
    const b = varianceOf(right).variance;
    if (a === 0 || b === 0) return error(ErrorCode.div0);
    const f = a / b;
    const p =
      2 *
      Math.min(
        fCdf(f, left.length - 1, right.length - 1),
        1 - fCdf(f, left.length - 1, right.length - 1),
      );
    return normalizeNumber(p);
  }),
  define('FTEST', 2, 2, (args, ctx) => {
    const left = collectNumbers(args, ctx, 0);
    const right = collectNumbers(args, ctx, 1);
    if (left.length < 2 || right.length < 2) return error(ErrorCode.div0);
    const a = varianceOf(left).variance;
    const b = varianceOf(right).variance;
    if (a === 0 || b === 0) return error(ErrorCode.div0);
    const f = a / b;
    return normalizeNumber(
      2 *
        Math.min(
          fCdf(f, left.length - 1, right.length - 1),
          1 - fCdf(f, left.length - 1, right.length - 1),
        ),
    );
  }),
  define('CHISQ.TEST', 2, 2, (args, ctx) => chiTest(args, ctx)),
  define('CHITEST', 2, 2, (args, ctx) => chiTest(args, ctx)),
  define('Z.TEST', 2, 3, (args, ctx) => {
    const values = collectNumbers(args, ctx, 0);
    // TASK 124 (measured): Z.TEST needs at least two values (Z.TEST(1,2,3) -> #DIV/0!).
    if (values.length < 2) return error(ErrorCode.div0);
    const target = args.number(1);
    const sigma = args.isMissing(2)
      ? Math.sqrt(varianceOf(values).variance)
      : args.number(2);
    if (sigma <= 0) return error(ErrorCode.div0);
    const z = (mean(values) - target) / (sigma / Math.sqrt(values.length));
    return normalizeNumber(1 - normalCdf(z));
  }),
  define('ZTEST', 2, 3, (args, ctx) => {
    const values = collectNumbers(args, ctx, 0);
    // TASK 124 (measured): Z.TEST needs at least two values (Z.TEST(1,2,3) -> #DIV/0!).
    if (values.length < 2) return error(ErrorCode.div0);
    const target = args.number(1);
    const sigma = args.isMissing(2)
      ? Math.sqrt(varianceOf(values).variance)
      : args.number(2);
    if (sigma <= 0) return error(ErrorCode.div0);
    return normalizeNumber(
      1 -
        normalCdf((mean(values) - target) / (sigma / Math.sqrt(values.length))),
    );
  }),
];
