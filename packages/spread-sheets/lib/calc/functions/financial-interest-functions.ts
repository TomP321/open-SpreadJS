import { define, forMath, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { numericOrError, optional } from './financial-arguments.ts';
import { ipmtValue, pmt } from './financial-annuity.ts';

export const FINANCIAL_INTEREST_FUNCTIONS: DefinedFunction[] = [
  define('IPMT', 4, 6, (args) => {
    const rate = args.number(0);
    const period = args.number(1);
    const nperValue = args.number(2);
    const present = args.number(3);
    // TASK 124 (measured): the trial truncates `type` and answers #NUM! unless it is 0 or 1
    // (IPMT(...,0.5) behaves as 0, IPMT(...,2)/(…,6) answer #NUM!).
    const type = args.isMissing(5) ? 0 : Math.trunc(args.number(5));
    if (type !== 0 && type !== 1) return error(ErrorCode.num);
    if (period < 1 || period > nperValue) return error(ErrorCode.num);
    return numericOrError(
      ipmtValue(rate, period, nperValue, present, optional(args, 4, 0), type),
    );
  }),
  define('PPMT', 4, 6, (args) => {
    const rate = args.number(0);
    const period = args.number(1);
    const nperValue = args.number(2);
    const present = args.number(3);
    // TASK 124 (measured): PPMT clamps any non-zero type to 1 (PPMT(…,2)/(…,-1) == PPMT(…,1)).
    const type = !args.isMissing(5) && args.number(5) !== 0 ? 1 : 0;
    if (period < 1 || period > nperValue) return error(ErrorCode.num);
    const interest = ipmtValue(
      rate,
      period,
      nperValue,
      present,
      optional(args, 4, 0),
      type,
    );
    return numericOrError(
      forMath(pmt(rate, nperValue, present, optional(args, 4, 0), type)) -
        interest,
    );
  }),
  define('CUMIPMT', 6, 6, (args) => {
    const rate = args.number(0);
    const nperValue = args.number(1);
    const present = args.number(2);
    // TASK 124 (measured): the trial answers #NUM! unless pv > 0 and type is 0/1.
    if (present <= 0) return error(ErrorCode.num);
    const start = Math.trunc(args.number(3));
    const end = Math.trunc(args.number(4));
    const type = Math.trunc(args.number(5));
    if (type !== 0 && type !== 1) return error(ErrorCode.num);
    if (start < 1 || end > nperValue || start > end)
      return error(ErrorCode.num);
    let sum = 0;
    for (let period = start; period <= end; period++)
      sum += ipmtValue(rate, period, nperValue, present, 0, type);
    return numericOrError(sum);
  }),
  define('CUMPRINC', 6, 6, (args) => {
    const rate = args.number(0);
    const nperValue = args.number(1);
    const present = args.number(2);
    if (present <= 0) return error(ErrorCode.num);
    const start = Math.trunc(args.number(3));
    const end = Math.trunc(args.number(4));
    const type = Math.trunc(args.number(5));
    if (type !== 0 && type !== 1) return error(ErrorCode.num);
    if (start < 1 || end > nperValue || start > end)
      return error(ErrorCode.num);
    let sum = 0;
    for (let period = start; period <= end; period++)
      sum +=
        forMath(pmt(rate, nperValue, present, 0, type)) -
        ipmtValue(rate, period, nperValue, present, 0, type);
    return numericOrError(sum);
  }),
];
