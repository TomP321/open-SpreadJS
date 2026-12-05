import { define, type DefinedFunction } from './common.ts';
import { collectNumbers, collectNumbersStrict } from './stat-extra-collect.ts';
import { percentRank } from './stat-extra-percent-rank.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';

export const STAT_EXTRA_RANK_PROBABILITY_FUNCTIONS: DefinedFunction[] = [
  define('PERCENTRANK', 2, 3, (args, ctx) => {
    const values = collectNumbers(args, ctx, 0);
    const target = args.number(1);
    return percentRank(
      values,
      target,
      false,
      args.isMissing(2) ? 3 : Math.trunc(args.number(2)),
    );
  }),
  define('PERCENTRANK.INC', 2, 3, (args, ctx) => {
    const values = collectNumbers(args, ctx, 0);
    return percentRank(
      values,
      args.number(1),
      false,
      args.isMissing(2) ? 3 : Math.trunc(args.number(2)),
    );
  }),
  define('PERCENTRANK.EXC', 2, 3, (args, ctx) => {
    const values = collectNumbers(args, ctx, 0);
    return percentRank(
      values,
      args.number(1),
      true,
      args.isMissing(2) ? 3 : Math.trunc(args.number(2)),
    );
  }),
  define('PROB', 3, 4, (args, ctx) => {
    // TASK 124 (measured): PROB validates strictly — non-numeric text in a reference answers
    // #VALUE!, a probability outside [0,1] answers #NUM!, size mismatch answers #N/A and
    // lower > upper answers #NUM!.
    const values = collectNumbersStrict(args, ctx, 0);
    const probabilities = collectNumbersStrict(args, ctx, 1);
    for (const probability of probabilities)
      if (probability < 0 || probability > 1) return error(ErrorCode.num);
    if (values.length !== probabilities.length) return error(ErrorCode.na);
    const lower = args.number(2);
    const upper = args.isMissing(3) ? lower : args.number(3);
    if (lower > upper) return error(ErrorCode.num);
    let sum = 0;
    for (let index = 0; index < values.length; index++)
      if (values[index]! >= lower && values[index]! <= upper)
        sum += probabilities[index]!;
    return normalizeNumber(sum);
  }),
];
