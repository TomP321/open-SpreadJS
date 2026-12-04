import { define, type DefinedFunction } from './common.ts';
import { normalizeNumber, error, ErrorCode } from '../values.ts';
import { erf, erfc, besselJ, besselI } from './special.ts';
import { besselYFull, besselKFull } from './engineering-bessel.ts';

export const ENGINEERING_SPECIAL_FUNCTIONS: DefinedFunction[] = [
  define('ERF', 1, 2, (args) => {
    if (args.count > 1) {
      const lower = args.number(0);
      const upper = args.number(1);
      return normalizeNumber(erf(upper) - erf(lower));
    }
    return normalizeNumber(erf(args.number(0)));
  }),
  define('ERF.PRECISE', 1, 1, (args) => normalizeNumber(erf(args.number(0)))),
  define('ERFC', 1, 1, (args) => normalizeNumber(erfc(args.number(0)))),
  define('ERFC.PRECISE', 1, 1, (args) => normalizeNumber(erfc(args.number(0)))),
  define('BESSELJ', 2, 2, (args) => {
    const x = args.number(0);
    const n = Math.trunc(args.number(1));
    if (n < 0) return error(ErrorCode.num);
    return normalizeNumber(besselJ(x, n));
  }),
  define('BESSELI', 2, 2, (args) => {
    const x = args.number(0);
    const n = Math.trunc(args.number(1));
    if (n < 0) return error(ErrorCode.num);
    return normalizeNumber(besselI(x, n));
  }),
  define('BESSELY', 2, 2, (args) => {
    const x = args.number(0);
    const n = Math.trunc(args.number(1));
    if (x <= 0 || n < 0) return error(ErrorCode.num);
    return normalizeNumber(besselYFull(x, n));
  }),
  define('BESSELK', 2, 2, (args) => {
    const x = args.number(0);
    const n = Math.trunc(args.number(1));
    if (x <= 0 || n < 0) return error(ErrorCode.num);
    return normalizeNumber(besselKFull(x, n));
  }),
];
