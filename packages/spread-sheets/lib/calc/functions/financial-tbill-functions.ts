import { define, type DefinedFunction } from './common.ts';
import {
  dateArg,
  isErr,
  validSerial,
  numericResult,
} from './financial-bond-arguments.ts';
import { error, ErrorCode } from '../values.ts';

export const FINANCIAL_TBILL_FUNCTIONS: DefinedFunction[] = [
  define('TBILLPRICE', 3, 3, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const discount = args.number(2);
    // TASK 124 (measured, TBILLPRICE(0.1,100,20) = -455): the day count is the raw
    // serial difference (fractions kept) and must be in (0, 365].
    const days = maturity - settlement;
    if (days <= 0 || days > 365) return error(ErrorCode.num);
    return numericResult(100 * (1 - (discount * days) / 360));
  }),
  define('TBILLYIELD', 3, 3, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const price = args.number(2);
    const days = maturity - settlement;
    if (days <= 0 || days > 365 || price <= 0) return error(ErrorCode.num);
    return numericResult(((100 - price) / price) * (360 / days));
  }),
  define('TBILLEQ', 3, 3, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const discount = args.number(2);
    const days = maturity - settlement;
    if (days <= 0 || days > 365) return error(ErrorCode.num);
    const denominator = 360 - discount * days;
    if (denominator <= 0) return error(ErrorCode.num);
    return numericResult((365 * discount) / denominator);
  }),
];
