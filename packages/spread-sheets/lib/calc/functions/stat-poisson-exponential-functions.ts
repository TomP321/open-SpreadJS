import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { distributionBool } from './stat-distribution.ts';
import { gammaP, gammaFunction } from './special.ts';

export const STAT_POISSON_EXPONENTIAL_FUNCTIONS: DefinedFunction[] = [
  define('POISSON.DIST', 3, 3, (args) => {
    const x = Math.trunc(args.number(0));
    const meanValue = args.number(1);
    if (x < 0 || meanValue < 0) return error(ErrorCode.num);
    if (distributionBool(args, 2)) return numeric(1 - gammaP(x + 1, meanValue));
    return numeric(
      (Math.exp(-meanValue) * Math.pow(meanValue, x)) / gammaFunction(x + 1),
    );
  }),
  define('POISSON', 3, 3, (args) => {
    const x = Math.trunc(args.number(0));
    const meanValue = args.number(1);
    if (x < 0 || meanValue < 0) return error(ErrorCode.num);
    if (distributionBool(args, 2)) return numeric(1 - gammaP(x + 1, meanValue));
    return numeric(
      (Math.exp(-meanValue) * Math.pow(meanValue, x)) / gammaFunction(x + 1),
    );
  }),
  define('EXPON.DIST', 3, 3, (args) => {
    const x = args.number(0);
    const lambda = args.number(1);
    if (x < 0 || lambda <= 0) return error(ErrorCode.num);
    return numeric(
      distributionBool(args, 2)
        ? 1 - Math.exp(-lambda * x)
        : lambda * Math.exp(-lambda * x),
    );
  }),
  define('EXPONDIST', 3, 3, (args) => {
    const x = args.number(0);
    const lambda = args.number(1);
    if (x < 0 || lambda <= 0) return error(ErrorCode.num);
    return numeric(
      distributionBool(args, 2)
        ? 1 - Math.exp(-lambda * x)
        : lambda * Math.exp(-lambda * x),
    );
  }),
];
