import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { combinations } from './stat-probability.ts';

export const STAT_DISCRETE_FUNCTIONS: DefinedFunction[] = [
  define('HYPGEOM.DIST', 5, 5, (args) => {
    const sampleSuccesses = Math.trunc(args.number(0));
    const sampleSize = Math.trunc(args.number(1));
    const populationSuccesses = Math.trunc(args.number(2));
    const populationSize = Math.trunc(args.number(3));
    if (sampleSize < 0 || populationSize < 0) return error(ErrorCode.num);
    const pmf = (k: number) =>
      (combinations(populationSuccesses, k) *
        combinations(populationSize - populationSuccesses, sampleSize - k)) /
      combinations(populationSize, sampleSize);
    if (args.boolean(4)) {
      let sum = 0;
      for (
        let k = Math.max(
          0,
          sampleSize - (populationSize - populationSuccesses),
        );
        k <= sampleSuccesses;
        k++
      )
        sum += pmf(k);
      return numeric(sum);
    }
    return numeric(pmf(sampleSuccesses));
  }),
  define('NEGBINOM.DIST', 4, 4, (args) => {
    const failures = Math.trunc(args.number(0));
    const successes = Math.trunc(args.number(1));
    const p = args.number(2);
    if (failures < 0 || successes < 1 || p <= 0 || p > 1)
      return error(ErrorCode.num);
    const pmf = (k: number) =>
      combinations(k + successes - 1, k) *
      Math.pow(p, successes) *
      Math.pow(1 - p, k);
    if (args.boolean(3)) {
      let sum = 0;
      for (let k = 0; k <= failures; k++) sum += pmf(k);
      return numeric(sum);
    }
    return numeric(pmf(failures));
  }),
];
