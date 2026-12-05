import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { normalCdf } from './special.ts';

export const STAT_EXTRA_LEGACY_WEIBULL_LOGNORMAL_FUNCTIONS: DefinedFunction[] =
  [
    define('WEIBULL', 4, 4, (args) => {
      const x = args.number(0);
      const shape = args.number(1);
      const scale = args.number(2);
      if (x < 0 || shape <= 0 || scale <= 0) return error(ErrorCode.num);
      if (args.boolean(3))
        return normalizeNumber(1 - Math.exp(-Math.pow(x / scale, shape)));
      return normalizeNumber(
        (shape / scale) *
          Math.pow(x / scale, shape - 1) *
          Math.exp(-Math.pow(x / scale, shape)),
      );
    }),
    define('LOGNORMDIST', 1, 3, (args) => {
      const x = args.number(0);
      const meanValue = args.isMissing(1) ? 0 : args.number(1);
      const sd = args.isMissing(2) ? 1 : args.number(2);
      if (x <= 0 || sd <= 0) return error(ErrorCode.num);
      return normalizeNumber(normalCdf((Math.log(x) - meanValue) / sd));
    }),
  ];
