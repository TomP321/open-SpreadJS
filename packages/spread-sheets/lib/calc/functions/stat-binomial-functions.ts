import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { distributionBool } from './stat-distribution.ts';
import { binomialPmf } from './stat-probability.ts';

export const STAT_BINOMIAL_FUNCTIONS: DefinedFunction[] = [
  define('BINOM.DIST', 4, 4, (args) => {
    const successes = Math.trunc(args.number(0));
    const trials = Math.trunc(args.number(1));
    const p = args.number(2);
    if (successes < 0 || successes > trials || trials < 0 || p < 0 || p > 1)
      return error(ErrorCode.num);
    if (distributionBool(args, 3)) {
      let sum = 0;
      for (let k = 0; k <= successes; k++) sum += binomialPmf(k, trials, p);
      return numeric(sum);
    }
    return numeric(binomialPmf(successes, trials, p));
  }),
  define('BINOMDIST', 4, 4, (args) => {
    const successes = Math.trunc(args.number(0));
    const trials = Math.trunc(args.number(1));
    const p = args.number(2);
    if (successes < 0 || successes > trials || p < 0 || p > 1)
      return error(ErrorCode.num);
    if (distributionBool(args, 3)) {
      let sum = 0;
      for (let k = 0; k <= successes; k++) sum += binomialPmf(k, trials, p);
      return numeric(sum);
    }
    return numeric(binomialPmf(successes, trials, p));
  }),
  define('BINOM.INV', 3, 3, (args) => {
    const trials = Math.trunc(args.number(0));
    const p = args.number(1);
    const alpha = args.number(2);
    if (trials < 0 || p < 0 || p > 1 || alpha < 0 || alpha > 1)
      return error(ErrorCode.num);
    let cumulative = 0;
    for (let k = 0; k <= trials; k++) {
      cumulative += binomialPmf(k, trials, p);
      if (cumulative >= alpha) return k;
    }
    return trials;
  }),
  define('CRITBINOM', 3, 3, (args) => {
    const trials = Math.trunc(args.number(0));
    const p = args.number(1);
    const alpha = args.number(2);
    // TASK 124 (measured): CRITBINOM validates its probability and alpha (CRITBINOM(1,2,3) -> #NUM!).
    if (trials < 0 || p < 0 || p > 1 || alpha < 0 || alpha > 1)
      return error(ErrorCode.num);
    let cumulative = 0;
    for (let k = 0; k <= trials; k++) {
      cumulative += binomialPmf(k, trials, p);
      if (cumulative >= alpha) return k;
    }
    return trials;
  }),
];
