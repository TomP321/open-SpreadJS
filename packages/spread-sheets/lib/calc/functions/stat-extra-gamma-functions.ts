import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { lgamma } from './special.ts';
import { gammaCdf } from './stat-extra-gamma.ts';

export const STAT_EXTRA_GAMMA_FUNCTIONS: DefinedFunction[] = [
  define('GAMMADIST', 4, 4, (args) => {
    const x = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    if (x < 0 || alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    if (args.boolean(3)) {
      let sum = 0;
      const a = alpha;
      const value = x / beta;
      // Regularized lower incomplete gamma via series.
      let term = 1 / a;
      let total = term;
      let n = a;
      for (let iteration = 0; iteration < 1000; iteration++) {
        n += 1;
        term *= value / n;
        total += term;
        if (Math.abs(term) < Math.abs(total) * 1e-16) break;
      }
      sum = total * Math.exp(-value + a * Math.log(value) - lgamma(a));
      return normalizeNumber(sum);
    }
    return normalizeNumber(
      Math.exp(
        (alpha - 1) * Math.log(x) -
          x / beta -
          lgamma(alpha) -
          alpha * Math.log(beta),
      ),
    );
  }),
  define('GAMMAINV', 3, 3, (args) => {
    const p = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    if (p < 0 || p > 1 || alpha <= 0 || beta <= 0) return error(ErrorCode.num);
    // TASK 124 (measured): GAMMAINV(1,2,3) -> 1.79769e308 (clamped), p=0 -> 0.
    if (p === 1) return 1.79769e308;
    if (p === 0) return 0;
    let low = 0;
    let high = Math.max(1, alpha * beta * 10);
    for (let iteration = 0; iteration < 200; iteration++) {
      const mid = (low + high) / 2;
      if (gammaCdf(mid, alpha, beta) < p) low = mid;
      else high = mid;
    }
    return normalizeNumber((low + high) / 2);
  }),
  define('GAMMALN.PRECISE', 1, 1, (args) => {
    const x = args.number(0);
    if (x <= 0) return error(ErrorCode.num);
    return normalizeNumber(lgamma(x));
  }),
];
