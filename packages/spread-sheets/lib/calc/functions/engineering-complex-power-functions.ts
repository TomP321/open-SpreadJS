import { define, type DefinedFunction } from './common.ts';
import {
  complexArg,
  complexParts,
  formatComplex,
} from './engineering-complex.ts';
import { error, ErrorCode, isError } from '../values.ts';

export const ENGINEERING_COMPLEX_POWER_FUNCTIONS: DefinedFunction[] = [
  define('IMPOWER', 2, 2, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    // TASK 124 (measured): the power parses as a complex real number (IMPOWER("foo","bar") ->
    // #NUM!) and 0 raised to a negative power answers #NUM! (IMPOWER(0,-1) -> #NUM!).
    const powerArg = args.value(1);
    let power: number | undefined;
    switch (true) {
      case isError(powerArg):
        power = undefined;
        break;
      case typeof powerArg === 'number':
        power = powerArg;
        break;
      case typeof powerArg === 'boolean':
        power = powerArg ? 1 : 0;
        break;
      case powerArg === null || powerArg === undefined:
        power = 0;
        break;
      case typeof powerArg === 'string': {
        const parsed = complexParts(powerArg);
        if (parsed && parsed.im === 0) power = parsed.re;
        break;
      }
    }
    if (power === undefined || !Number.isFinite(power))
      return error(ErrorCode.num);
    if (value.re === 0 && value.im === 0 && power < 0)
      return error(ErrorCode.num);
    const magnitude = Math.pow(Math.hypot(value.re, value.im), power);
    const angle = Math.atan2(value.im, value.re) * power;
    const re = magnitude * Math.cos(angle);
    const im = magnitude * Math.sin(angle);
    if (!Number.isFinite(re) || !Number.isFinite(im))
      return error(ErrorCode.num);
    return formatComplex(re, im, value.suffix);
  }),
  define('IMSQRT', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    const magnitude = Math.sqrt(Math.hypot(value.re, value.im));
    const angle = Math.atan2(value.im, value.re) / 2;
    return formatComplex(
      magnitude * Math.cos(angle),
      magnitude * Math.sin(angle),
      value.suffix,
    );
  }),
  define('IMEXP', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    const magnitude = Math.exp(value.re);
    return formatComplex(
      magnitude * Math.cos(value.im),
      magnitude * Math.sin(value.im),
      value.suffix,
    );
  }),
];
