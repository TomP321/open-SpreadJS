import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { numericOrError, collectValues } from './financial-arguments.ts';

export const FINANCIAL_GROWTH_FUNCTIONS: DefinedFunction[] = [
  define('PDURATION', 3, 3, (args) => {
    const rate = args.number(0);
    const present = args.number(1);
    const future = args.number(2);
    if (rate <= 0 || present <= 0 || future <= 0) return error(ErrorCode.num);
    return numericOrError(
      (Math.log(future) - Math.log(present)) / Math.log(1 + rate),
    );
  }),
  define('RRI', 3, 3, (args) => {
    const periods = args.number(0);
    const present = args.number(1);
    const future = args.number(2);
    if (periods <= 0 || present <= 0 || future <= 0)
      return error(ErrorCode.num);
    return numericOrError(Math.pow(future / present, 1 / periods) - 1);
  }),
  define('ISPMT', 4, 4, (args) => {
    const rate = args.number(0);
    const period = args.number(1);
    const nperValue = args.number(2);
    const present = args.number(3);
    // TASK 124 (measured): ISPMT divides by nper (ISPMT(0.1,1,0,-1000) -> #DIV/0!).
    if (nperValue === 0) return error(ErrorCode.div0);
    return numericOrError((present * rate * (period - nperValue)) / nperValue);
  }),
  define('FVSCHEDULE', 2, 2, (args, ctx) => {
    const principal = args.number(0);
    const rates = collectValues(args, ctx, 1);
    let value = principal;
    for (const rate of rates) value *= 1 + rate;
    return numericOrError(value);
  }),
];
