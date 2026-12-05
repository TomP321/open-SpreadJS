import { define, type DefinedFunction } from './common.ts';
import { normalizeNumber, error, ErrorCode } from '../values.ts';
import { normalCdf } from './special.ts';
import { fisher } from './stat-extra-moments.ts';

export const STAT_EXTRA_TRANSFORM_FUNCTIONS: DefinedFunction[] = [
  define('GAUSS', 1, 1, (args) =>
    normalizeNumber(normalCdf(args.number(0)) - 0.5),
  ),
  define('FISHER', 1, 1, (args) => {
    const value = args.number(0);
    if (value <= -1 || value >= 1) return error(ErrorCode.num);
    return normalizeNumber(fisher(value));
  }),
  define('FISHERINV', 1, 1, (args) =>
    normalizeNumber(Math.tanh(args.number(0))),
  ),
];
