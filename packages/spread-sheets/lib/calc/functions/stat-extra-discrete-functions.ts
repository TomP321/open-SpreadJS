import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { normalInv } from './special.ts';
import { combinations } from './stat-extra-gamma.ts';

export const STAT_EXTRA_DISCRETE_FUNCTIONS: DefinedFunction[] = [
  define('LOGINV', 3, 3, (args) => {
    const p = args.number(0);
    const meanValue = args.number(1);
    const sd = args.number(2);
    // TASK 124 (measured): LOGINV(0,-1,10000000000) -> 0 but LOGINV(1,2,3) -> #NUM!.
    if (p === 0) return 0;
    if (p < 0 || p >= 1 || sd <= 0) return error(ErrorCode.num);
    return normalizeNumber(Math.exp(meanValue + sd * normalInv(p)));
  }),
  define('NEGBINOMDIST', 3, 3, (args) => {
    const failures = Math.trunc(args.number(0));
    const successes = Math.trunc(args.number(1));
    const p = args.number(2);
    if (failures < 0 || successes < 1 || p <= 0 || p > 1)
      return error(ErrorCode.num);
    const combination = combinations(failures + successes - 1, failures);
    return normalizeNumber(
      combination * Math.pow(p, successes) * Math.pow(1 - p, failures),
    );
  }),
  define('BINOM.DIST.RANGE', 3, 4, (args) => {
    const trials = Math.trunc(args.number(0));
    const p = args.number(1);
    const successes = Math.trunc(args.number(2));
    const upper = args.isMissing(3) ? successes : Math.trunc(args.number(3));
    if (trials < 0 || p < 0 || p > 1 || successes < 0 || upper > trials)
      return error(ErrorCode.num);
    let sum = 0;
    for (let k = successes; k <= upper; k++)
      sum +=
        combinations(trials, k) * Math.pow(p, k) * Math.pow(1 - p, trials - k);
    return normalizeNumber(sum);
  }),
];
