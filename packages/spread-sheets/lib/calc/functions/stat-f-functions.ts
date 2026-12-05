import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import { distributionBool, checkProbInclusive } from './stat-distribution.ts';
import { fCdf, fInv } from './special.ts';
import { fPdfApprox } from './stat-probability.ts';

export const STAT_F_FUNCTIONS: DefinedFunction[] = [
  define('F.DIST', 4, 4, (args) => {
    const x = args.number(0);
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    if (x < 0 || d1 < 1 || d2 < 1) return error(ErrorCode.num);
    return numeric(
      distributionBool(args, 3) ? fCdf(x, d1, d2) : fPdfApprox(x, d1, d2),
    );
  }),
  define('F.DIST.RT', 3, 3, (args) => {
    const x = args.number(0);
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    if (x < 0 || d1 < 1 || d2 < 1) return error(ErrorCode.num);
    return numeric(1 - fCdf(x, d1, d2));
  }),
  define('F.INV', 3, 3, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    if (d1 < 1 || d2 < 1) return error(ErrorCode.num);
    if (p >= 1) return Infinity; // measured: F.INV(1,2,3) -> Infinity
    if (p <= 0) return 0;
    return numeric(fInv(p, d1, d2));
  }),
  define('F.INV.RT', 3, 3, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    if (d1 < 1 || d2 < 1) return error(ErrorCode.num);
    if (p >= 1) return error(ErrorCode.value); // measured: F.INV.RT(1,2,3) -> #VALUE!
    if (p <= 0) return Infinity;
    return numeric(fInv(1 - p, d1, d2));
  }),
];
