import { define, numeric, type DefinedFunction } from './common.ts';
import { gammaFunction, lgamma, gammaP } from './special.ts';
import { error, ErrorCode, isError } from '../values.ts';
import {
  distributionBool,
  checkProbInclusive,
  MAXDBL,
} from './stat-distribution.ts';

export const STAT_GAMMA_FUNCTIONS: DefinedFunction[] = [
  define('GAMMA', 1, 1, (args) => numeric(gammaFunction(args.number(0)))),
  define('GAMMALN', 1, 1, (args) => {
    const x = args.number(0);
    if (x <= 0) return error(ErrorCode.num);
    return numeric(lgamma(x));
  }),
  define('GAMMALN.PRECISE', 1, 1, (args) => {
    const x = args.number(0);
    if (x <= 0) return error(ErrorCode.num);
    return numeric(lgamma(x));
  }),
  define('GAMMA.DIST', 4, 4, (args) => {
    const x = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    if (x < 0 || alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    if (distributionBool(args, 3)) return numeric(gammaP(alpha, x / beta));
    return numeric(
      Math.exp(
        (alpha - 1) * Math.log(x) -
          x / beta -
          lgamma(alpha) -
          alpha * Math.log(beta),
      ),
    );
  }),
  define('GAMMA.INV', 3, 3, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const alpha = args.number(1);
    const beta = args.number(2);
    if (alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    if (p >= 1) return MAXDBL; // measured: GAMMA.INV(1,2,3) -> 1.79769e308
    if (p <= 0) return 0;
    let low = 0;
    let high = Math.max(1, alpha * beta * 10);
    while (gammaP(alpha, high / beta) < p) high *= 2;
    for (let iteration = 0; iteration < 200; iteration++) {
      const mid = (low + high) / 2;
      if (gammaP(alpha, mid / beta) < p) low = mid;
      else high = mid;
    }
    return numeric((low + high) / 2);
  }),
];
