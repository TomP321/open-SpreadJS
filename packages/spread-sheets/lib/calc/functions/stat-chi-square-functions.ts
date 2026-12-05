import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import { distributionBool, checkProbInclusive } from './stat-distribution.ts';
import { chiSquareCdf, chiSquarePdf, chiSquareInv } from './special.ts';

export const STAT_CHI_SQUARE_FUNCTIONS: DefinedFunction[] = [
  define('CHISQ.DIST', 3, 3, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (x < 0 || df < 1) return error(ErrorCode.num);
    return numeric(
      distributionBool(args, 2) ? chiSquareCdf(x, df) : chiSquarePdf(x, df),
    );
  }),
  define('CHISQ.DIST.RT', 2, 2, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (x < 0 || df < 1) return error(ErrorCode.num);
    return numeric(1 - chiSquareCdf(x, df));
  }),
  define('CHISQ.INV', 2, 2, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const df = Math.trunc(args.number(1));
    if (df < 1) return error(ErrorCode.num);
    if (p >= 1) return 128; // measured trial bisection ceiling
    if (p <= 0) return 0;
    return numeric(chiSquareInv(p, df));
  }),
  define('CHISQ.INV.RT', 2, 2, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const df = Math.trunc(args.number(1));
    if (df < 1) return error(ErrorCode.num);
    if (p >= 1) return 0;
    if (p <= 0) return 128; // measured trial bisection ceiling
    return numeric(chiSquareInv(1 - p, df));
  }),
];
