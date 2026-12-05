import { define, integer, type DefinedFunction } from './common.ts';
import { roundValue } from './math-rounding.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';

export const MATH_ROUNDING_FUNCTIONS: DefinedFunction[] = [
  define('ROUND', 2, 2, (args, _ctx) =>
    roundValue(args.number(0), integer(args.number(1)), 'half'),
  ),
  define('ROUNDUP', 2, 2, (args, _ctx) =>
    roundValue(args.number(0), integer(args.number(1)), 'up'),
  ),
  define('ROUNDDOWN', 2, 2, (args, _ctx) =>
    roundValue(args.number(0), integer(args.number(1)), 'down'),
  ),
  define('MROUND', 2, 2, (args) => {
    const value = args.number(0);
    const multiple = args.number(1);
    if (multiple === 0) return 0;
    if (value * multiple < 0) return error(ErrorCode.num);
    return normalizeNumber(
      Math.sign(value) *
        Math.round(Math.abs(value) / Math.abs(multiple)) *
        Math.abs(multiple),
    );
  }),
  define('CEILING', 2, 2, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : args.number(1);
    if (significance === 0) return 0;
    if (value * significance < 0) return error(ErrorCode.num);
    const factor = Math.abs(significance);
    return normalizeNumber(
      Math.ceil(Math.abs(value) / factor - 1e-14) *
        factor *
        Math.sign(value || 1),
    );
  }),
  define('CEILING.MATH', 1, 3, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : Math.abs(args.number(1));
    const mode = args.isMissing(2) ? 0 : args.number(2);
    if (significance === 0) return 0;
    if (value >= 0)
      return normalizeNumber(
        Math.ceil(value / significance - 1e-14) * significance,
      );
    if (mode !== 0)
      return normalizeNumber(
        -Math.ceil(-value / significance - 1e-14) * significance,
      );
    return normalizeNumber(
      -Math.floor(-value / significance + 1e-14) * significance,
    );
  }),
  define('CEILING.PRECISE', 1, 2, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : Math.abs(args.number(1));
    if (significance === 0) return 0;
    return normalizeNumber(
      Math.ceil(value / significance - 1e-14) * significance,
    );
  }),
  define('ISO.CEILING', 1, 2, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : Math.abs(args.number(1));
    if (significance === 0) return 0;
    return normalizeNumber(
      Math.ceil(value / significance - 1e-14) * significance,
    );
  }),
  define('FLOOR', 2, 2, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : args.number(1);
    if (significance === 0) return 0;
    if (value * significance < 0) return error(ErrorCode.num);
    const factor = Math.abs(significance);
    return normalizeNumber(
      Math.floor(Math.abs(value) / factor + 1e-14) *
        factor *
        Math.sign(value || 1),
    );
  }),
  define('FLOOR.MATH', 1, 3, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : Math.abs(args.number(1));
    const mode = args.isMissing(2) ? 0 : args.number(2);
    if (significance === 0) return 0;
    if (value >= 0)
      return normalizeNumber(
        Math.floor(value / significance + 1e-14) * significance,
      );
    if (mode !== 0)
      return normalizeNumber(
        -Math.floor(-value / significance + 1e-14) * significance,
      );
    return normalizeNumber(
      -Math.ceil(-value / significance - 1e-14) * significance,
    );
  }),
  define('FLOOR.PRECISE', 1, 2, (args) => {
    const value = args.number(0);
    const significance = args.isMissing(1) ? 1 : Math.abs(args.number(1));
    if (significance === 0) return 0;
    return normalizeNumber(
      Math.floor(value / significance + 1e-14) * significance,
    );
  }),
  define('INT', 1, 1, (args) => Math.floor(args.number(0))),
  define('TRUNC', 1, 2, (args) =>
    roundValue(
      args.number(0),
      args.isMissing(1) ? 0 : integer(args.number(1)),
      'down',
    ),
  ),
  define('MOD', 2, 2, (args) => {
    const value = args.number(0);
    const divisor = args.number(1);
    if (divisor === 0) return error(ErrorCode.div0);
    return normalizeNumber(value - divisor * Math.floor(value / divisor));
  }),
];
