import { define, numeric, type DefinedFunction } from './common.ts';
import { correlation, strictTextPair, covariance } from './stat-correlation.ts';
import { normalizeNumber, isError } from '../values.ts';
import { regression, regressionWithArgs } from './stat-regression.ts';

export const STAT_REGRESSION_FUNCTIONS: DefinedFunction[] = [
  define('CORREL', 2, 2, (args, ctx) => correlation(args, ctx)),
  // TASK 124 (measured): PEARSON/RSQ/COVARIANCE.*/SLOPE/INTERCEPT answer #VALUE! for a direct
  // unparseable text argument (COVARIANCE.P("foo","bar") -> #VALUE!), while CORREL stays lenient.
  define('PEARSON', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    return correlation(args, ctx);
  }),
  define('RSQ', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    const result = correlation(args, ctx);
    return typeof result === 'number'
      ? normalizeNumber(result * result)
      : result;
  }),
  define('COVARIANCE.P', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    return covariance(args, ctx, false);
  }),
  define('COVARIANCE.S', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    return covariance(args, ctx, true);
  }),
  define('SLOPE', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    return regression(args, ctx, 'slope');
  }),
  define('INTERCEPT', 2, 2, (args, ctx) => {
    const bad = strictTextPair(args);
    if (bad) return bad;
    return regression(args, ctx, 'intercept');
  }),
  define('FORECAST', 3, 3, (args, ctx) => {
    const x = args.number(0);
    const slope = regressionWithArgs(args, ctx, 1, 2, 'slope');
    const intercept = regressionWithArgs(args, ctx, 1, 2, 'intercept');
    if (isError(slope)) return slope;
    if (isError(intercept)) return intercept;
    return numeric(slope * x + intercept);
  }),
];
