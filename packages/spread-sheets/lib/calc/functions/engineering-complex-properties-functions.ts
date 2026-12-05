import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { formatComplex, complexArg } from './engineering-complex.ts';

export const ENGINEERING_COMPLEX_PROPERTIES_FUNCTIONS: DefinedFunction[] = [
  define('COMPLEX', 2, 3, (args) => {
    const re = args.number(0);
    const im = args.number(1);
    const suffix = args.isMissing(2) ? 'i' : args.text(2);
    if (suffix !== 'i' && suffix !== 'j') return error(ErrorCode.value);
    return formatComplex(re, im, suffix);
  }),
  define('IMREAL', 1, 1, (args) => {
    const value = complexArg(args, 0);
    return value ? value.re : error(ErrorCode.num);
  }),
  define('IMAGINARY', 1, 1, (args) => {
    const value = complexArg(args, 0);
    return value ? value.im : error(ErrorCode.num);
  }),
  define('IMABS', 1, 1, (args) => {
    const value = complexArg(args, 0);
    return value
      ? normalizeNumber(Math.hypot(value.re, value.im))
      : error(ErrorCode.num);
  }),
  define('IMARGUMENT', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    if (value.re === 0 && value.im === 0) return error(ErrorCode.div0);
    return normalizeNumber(Math.atan2(value.im, value.re));
  }),
  define('IMCONJUGATE', 1, 1, (args) => {
    const value = complexArg(args, 0);
    return value
      ? formatComplex(value.re, -value.im, value.suffix)
      : error(ErrorCode.num);
  }),
];
