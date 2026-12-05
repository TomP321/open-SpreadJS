import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { numericOrError } from './financial-arguments.ts';

export const FINANCIAL_DOLLAR_FUNCTIONS: DefinedFunction[] = [
  define('DOLLARDE', 2, 2, (args) => {
    const dollar = args.number(0);
    const fraction = Math.trunc(args.number(1));
    // TASK 124 (measured): the trial divides by the fraction (DOLLARDE(1.123,0) -> #DIV/0!)
    // and a negative fraction answers #NUM! (DOLLARDE(0,-1) -> #NUM!).
    if (fraction < 0) return error(ErrorCode.num);
    if (fraction === 0) return error(ErrorCode.div0);
    if (fraction === 1) return dollar;
    const sign = dollar < 0 ? -1 : 1;
    const absolute = Math.abs(dollar);
    const integer = Math.floor(absolute);
    const digits =
      (absolute - integer) *
      Math.pow(10, Math.ceil(Math.log10(Math.abs(fraction)) || 1));
    const result = sign * (integer + digits / fraction);
    return numericOrError(result);
  }),
  define('DOLLARFR', 2, 2, (args) => {
    const dollar = args.number(0);
    const fraction = Math.trunc(args.number(1));
    if (fraction < 0) return error(ErrorCode.num); // measured: DOLLARFR(0,-1) -> #NUM!
    if (fraction === 0) return error(ErrorCode.div0);
    if (fraction === 1) return dollar;
    const sign = dollar < 0 ? -1 : 1;
    const absolute = Math.abs(dollar);
    const integer = Math.floor(absolute);
    const decimals = absolute - integer;
    const result =
      sign *
      (integer +
        (decimals * fraction) /
          Math.pow(10, Math.ceil(Math.log10(Math.abs(fraction)) || 1)));
    return numericOrError(result);
  }),
];
