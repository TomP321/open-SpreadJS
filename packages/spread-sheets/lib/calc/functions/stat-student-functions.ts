import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import { distributionBool, checkProbInclusive } from './stat-distribution.ts';
import { tCdf, tPdf, tInv } from './special.ts';

export const STAT_STUDENT_FUNCTIONS: DefinedFunction[] = [
  define('T.DIST', 3, 3, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (df < 1) return error(ErrorCode.num);
    return numeric(distributionBool(args, 2) ? tCdf(x, df) : tPdf(x, df));
  }),
  define('T.DIST.2T', 2, 2, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (x < 0 || df < 1) return error(ErrorCode.num);
    return numeric(2 * (1 - tCdf(x, df)));
  }),
  define('T.DIST.RT', 2, 2, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (df < 1) return error(ErrorCode.num);
    return numeric(1 - tCdf(x, df));
  }),
  define('T.INV', 2, 2, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const df = Math.trunc(args.number(1));
    if (df < 1) return error(ErrorCode.num);
    if (p >= 1) return 134217728; // measured trial bisection ceiling (2^27)
    if (p <= 0) return -134217728;
    return numeric(tInv(p, df));
  }),
  define('T.INV.2T', 2, 2, (args) => {
    const p = args.number(0);
    const df = Math.trunc(args.number(1));
    if (p <= 0 || p > 1 || df < 1) return error(ErrorCode.num);
    return numeric(tInv(1 - p / 2, df));
  }),
  define('TDIST', 3, 3, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    const tails = Math.trunc(args.number(2));
    if (x < 0 || df < 1 || (tails !== 1 && tails !== 2))
      return error(ErrorCode.num);
    return numeric(tails === 1 ? 1 - tCdf(x, df) : 2 * (1 - tCdf(x, df)));
  }),
  define('TINV', 2, 2, (args) => {
    const p = args.number(0);
    const df = Math.trunc(args.number(1));
    if (p <= 0 || p > 1 || df < 1) return error(ErrorCode.num);
    return numeric(tInv(1 - p / 2, df));
  }),
];
