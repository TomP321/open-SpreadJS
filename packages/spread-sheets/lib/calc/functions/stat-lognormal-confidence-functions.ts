import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { distributionBool, clampFinite } from './stat-distribution.ts';
import { normalCdf, normalPdf, normalInv, tInv } from './special.ts';

export const STAT_LOGNORMAL_CONFIDENCE_FUNCTIONS: DefinedFunction[] = [
  define('LOGNORM.DIST', 4, 4, (args) => {
    const x = args.number(0);
    const meanValue = args.number(1);
    const sd = args.number(2);
    if (x <= 0 || sd <= 0) return error(ErrorCode.num);
    const z = (Math.log(x) - meanValue) / sd;
    if (distributionBool(args, 3)) return numeric(normalCdf(z));
    return numeric(normalPdf(z) / (x * sd));
  }),
  define('LOGNORM.INV', 3, 3, (args) => {
    const p = args.number(0);
    if (p < 0 || p > 1) return error(ErrorCode.num);
    const sd = args.number(2);
    if (p === 0) return 0; // measured: LOGNORM.INV(0,-1,10000000000) -> 0
    if (p === 1) return error(ErrorCode.num);
    if (sd <= 0) return error(ErrorCode.num);
    return numeric(clampFinite(Math.exp(args.number(1) + sd * normalInv(p))));
  }),
  define('CONFIDENCE.NORM', 3, 3, (args) => {
    const alpha = args.number(0);
    const sd = args.number(1);
    const size = Math.trunc(args.number(2));
    if (alpha <= 0 || alpha >= 1 || sd <= 0 || size < 1)
      return error(ErrorCode.num);
    return numeric(normalInv(1 - alpha / 2) * (sd / Math.sqrt(size)));
  }),
  define('CONFIDENCE', 3, 3, (args) => {
    const alpha = args.number(0);
    const sd = args.number(1);
    const size = Math.trunc(args.number(2));
    if (alpha <= 0 || alpha >= 1 || sd <= 0 || size < 1)
      return error(ErrorCode.num);
    return numeric(normalInv(1 - alpha / 2) * (sd / Math.sqrt(size)));
  }),
  define('CONFIDENCE.T', 3, 3, (args) => {
    const alpha = args.number(0);
    const sd = args.number(1);
    const size = Math.trunc(args.number(2));
    if (alpha <= 0 || alpha >= 1 || sd <= 0 || size < 2)
      return error(ErrorCode.num);
    return numeric(tInv(1 - alpha / 2, size - 1) * (sd / Math.sqrt(size)));
  }),
];
