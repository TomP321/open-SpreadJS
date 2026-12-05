import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import { incompleteBeta, betaPdf, betaInv } from './special.ts';
import { checkProb, distributionBool } from './stat-distribution.ts';

export const STAT_BETA_WEIBULL_FUNCTIONS: DefinedFunction[] = [
  define('BETA.DIST', 4, 6, (args) => {
    let x = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    // TASK 124 (measured): with custom bounds A/B the trial normalizes x and answers #NUM!
    // when it leaves [0,1] (BETA.DIST(1,2,3,4,5,6) -> #NUM!).
    if (args.count > 4) {
      const lo = args.number(4);
      const hi = args.count > 5 ? args.number(5) : 1;
      if (!(hi > lo)) return error(ErrorCode.num);
      x = (x - lo) / (hi - lo);
    }
    if (x < 0 || x > 1 || alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    if (args.count > 3 && args.boolean(3))
      return numeric(incompleteBeta(x, alpha, beta));
    return numeric(betaPdf(x, alpha, beta));
  }),
  define('BETA.INV', 3, 5, (args) => {
    const p = checkProb(args.number(0));
    if (isError(p)) return p;
    const alpha = args.number(1);
    const beta = args.number(2);
    if (alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    return numeric(betaInv(p, alpha, beta));
  }),
  define('WEIBULL.DIST', 4, 4, (args) => {
    const x = args.number(0);
    const shape = args.number(1);
    const scale = args.number(2);
    if (x < 0 || shape <= 0 || scale <= 0) return error(ErrorCode.num);
    if (distributionBool(args, 3))
      return numeric(1 - Math.exp(-Math.pow(x / scale, shape)));
    return numeric(
      (shape / scale) *
        Math.pow(x / scale, shape - 1) *
        Math.exp(-Math.pow(x / scale, shape)),
    );
  }),
];
