import { Args } from '../evaluate.ts';
import { Value, error, ErrorCode } from '../values.ts';
import {
  dateArg,
  basisArg,
  isErr,
  validSerial,
  numericResult,
} from './financial-bond-arguments.ts';
import { priceValue, yieldValue } from './financial-bond-values.ts';
import { define, type DefinedFunction } from './common.ts';

function odds(args: Args, mode: 'price' | 'yield'): Value {
  const settlement = dateArg(args, 0);
  const maturity = dateArg(args, 1);
  const issue = dateArg(args, 2);
  const firstCoupon = dateArg(args, 3);
  const basis = basisArg(args, 8);
  if (isErr(settlement)) return settlement;
  if (isErr(maturity)) return maturity;
  if (isErr(issue)) return issue;
  if (isErr(firstCoupon)) return firstCoupon;
  if (isErr(basis)) return basis;
  if (
    !validSerial(settlement) ||
    !validSerial(maturity) ||
    !validSerial(issue) ||
    !validSerial(firstCoupon)
  )
    return error(ErrorCode.num);
  const rate = args.number(4);
  if (mode === 'price') {
    const yieldRate = args.number(5);
    const redemption = args.number(6);
    const frequency = Math.trunc(args.number(7));
    const value = priceValue(
      settlement,
      maturity,
      rate,
      yieldRate,
      redemption,
      frequency,
      basis,
    );
    return isErr(value) ? value : numericResult(value);
  }
  const price = args.number(5);
  const redemption = args.number(6);
  const frequency = Math.trunc(args.number(7));
  const value = yieldValue(
    settlement,
    maturity,
    rate,
    price,
    redemption,
    frequency,
    basis,
  );
  void issue;
  void firstCoupon;
  return numericResult(value);
}

export const FINANCIAL_ODD_COUPON_FUNCTIONS: DefinedFunction[] = [
  define('ODDFPRICE', 8, 9, (args) => odds(args, 'price')),
  define('ODDFYIELD', 8, 9, (args) => odds(args, 'yield')),
  define('ODDLPRICE', 7, 8, (args) => odds(args, 'price')),
  define('ODDLYIELD', 7, 8, (args) => odds(args, 'yield')),
];
