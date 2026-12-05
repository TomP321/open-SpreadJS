import { define, type DefinedFunction } from './common.ts';
import { complexArg, formatComplex } from './engineering-complex.ts';
import { error, ErrorCode } from '../values.ts';

export const ENGINEERING_COMPLEX_LOG_FUNCTIONS: DefinedFunction[] = [
  define('IMLN', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    if (value.re === 0 && value.im === 0) return error(ErrorCode.num); // measured: IMLN(0) -> #NUM!
    return formatComplex(
      Math.log(Math.hypot(value.re, value.im)),
      Math.atan2(value.im, value.re),
      value.suffix,
    );
  }),
  define('IMLOG10', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    if (value.re === 0 && value.im === 0) return error(ErrorCode.num); // measured: IMLOG10(0) -> #NUM!
    return formatComplex(
      Math.log10(Math.hypot(value.re, value.im)),
      Math.atan2(value.im, value.re) / Math.LN10,
      value.suffix,
    );
  }),
  define('IMLOG2', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    if (value.re === 0 && value.im === 0) return error(ErrorCode.num); // measured: IMLOG2(0) -> #NUM!
    return formatComplex(
      Math.log2(Math.hypot(value.re, value.im)),
      Math.atan2(value.im, value.re) / Math.LN2,
      value.suffix,
    );
  }),
];
