import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import {
  incompleteBeta,
  betaInv,
  chiSquareCdf,
  chiSquareInv,
} from './special.ts';

export const STAT_EXTRA_LEGACY_BETA_CHI_FUNCTIONS: DefinedFunction[] = [
  define('BETADIST', 3, 5, (args) => {
    const x = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    const lower = args.isMissing(3) ? 0 : args.number(3);
    const upper = args.isMissing(4) ? 1 : args.number(4);
    if (alpha <= 0 || beta <= 0 || upper <= lower) return error(ErrorCode.num);
    const normalized = (x - lower) / (upper - lower);
    if (normalized < 0 || normalized > 1) return error(ErrorCode.num);
    return normalizeNumber(incompleteBeta(normalized, alpha, beta));
  }),
  define('BETAINV', 3, 5, (args) => {
    const p = args.number(0);
    const alpha = args.number(1);
    const beta = args.number(2);
    const lower = args.isMissing(3) ? 0 : args.number(3);
    const upper = args.isMissing(4) ? 1 : args.number(4);
    if (p <= 0 || p >= 1 || alpha <= 0 || beta <= 0)
      return error(ErrorCode.num);
    return normalizeNumber(lower + (upper - lower) * betaInv(p, alpha, beta));
  }),
  define('CHIDIST', 2, 2, (args) => {
    const x = args.number(0);
    const df = Math.trunc(args.number(1));
    if (x < 0 || df < 1) return error(ErrorCode.num);
    return normalizeNumber(1 - chiSquareCdf(x, df));
  }),
  define('CHIINV', 2, 2, (args) => {
    const p = args.number(0);
    const df = Math.trunc(args.number(1));
    if (p < 0 || p > 1 || df < 1) return error(ErrorCode.num);
    // TASK 124 (measured): CHIINV shares the trial's clamped search (CHIINV(1,2) -> 0, p=0 -> 128).
    if (p >= 1) return 0;
    if (p <= 0) return 128;
    return normalizeNumber(chiSquareInv(1 - p, df));
  }),
];
