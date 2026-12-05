import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { numericOrError, collectValues } from './financial-arguments.ts';

export const FINANCIAL_RETURN_FUNCTIONS: DefinedFunction[] = [
  define('EFFECT', 2, 2, (args) => {
    const nominal = args.number(0);
    const periods = Math.trunc(args.number(1));
    if (nominal <= 0 || periods < 1) return error(ErrorCode.num);
    return numericOrError(Math.pow(1 + nominal / periods, periods) - 1);
  }),
  define('NOMINAL', 2, 2, (args) => {
    const effect = args.number(0);
    const periods = Math.trunc(args.number(1));
    if (effect <= 0 || periods < 1) return error(ErrorCode.num);
    return numericOrError(periods * (Math.pow(1 + effect, 1 / periods) - 1));
  }),
  define('MIRR', 3, 3, (args, ctx) => {
    const values = collectValues(args, ctx, 0);
    const financeRate = args.number(1);
    const reinvestRate = args.number(2);
    if (
      !values.some((value) => value > 0) ||
      !values.some((value) => value < 0)
    )
      return error(ErrorCode.div0);
    const n = values.length;
    let positive = 0;
    let negative = 0;
    for (let index = 0; index < n; index++) {
      if (values[index]! > 0)
        positive += values[index]! * Math.pow(1 + reinvestRate, n - 1 - index);
      else negative += values[index]! / Math.pow(1 + financeRate, index);
    }
    if (negative === 0) return error(ErrorCode.div0);
    return numericOrError(Math.pow(positive / -negative, 1 / (n - 1)) - 1);
  }),
];
