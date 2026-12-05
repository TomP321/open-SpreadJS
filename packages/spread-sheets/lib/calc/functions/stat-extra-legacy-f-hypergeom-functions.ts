import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { fCdf, fInv } from './special.ts';
import { combinations } from './stat-extra-gamma.ts';

export const STAT_EXTRA_LEGACY_F_HYPERGEOM_FUNCTIONS: DefinedFunction[] = [
  define('FDIST', 3, 3, (args) => {
    const x = args.number(0);
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    if (x < 0 || d1 < 1 || d2 < 1) return error(ErrorCode.num);
    return normalizeNumber(1 - fCdf(x, d1, d2));
  }),
  define('FINV', 3, 3, (args) => {
    const p = args.number(0);
    const d1 = Math.trunc(args.number(1));
    const d2 = Math.trunc(args.number(2));
    // TASK 124 (measured): FINV(1,2,3) -> #VALUE! (unlike F.INV, which returns Infinity).
    if (p === 1) return error(ErrorCode.value);
    if (p < 0 || p > 1 || d1 < 1 || d2 < 1) return error(ErrorCode.num);
    if (p === 0) return Infinity;
    return normalizeNumber(fInv(1 - p, d1, d2));
  }),
  define('HYPGEOMDIST', 4, 4, (args) => {
    const sampleSuccesses = Math.trunc(args.number(0));
    const sampleSize = Math.trunc(args.number(1));
    const populationSuccesses = Math.trunc(args.number(2));
    const populationSize = Math.trunc(args.number(3));
    // TASK 124 (measured): legacy HYPGEOMDIST validates its sample/population sizes (#NUM!).
    if (
      sampleSuccesses < 0 ||
      sampleSize < 0 ||
      populationSuccesses < 0 ||
      populationSize < 0 ||
      sampleSize > populationSize ||
      sampleSuccesses > populationSuccesses
    )
      return error(ErrorCode.num);
    return normalizeNumber(
      (combinations(populationSuccesses, sampleSuccesses) *
        combinations(
          populationSize - populationSuccesses,
          sampleSize - sampleSuccesses,
        )) /
        combinations(populationSize, sampleSize),
    );
  }),
];
