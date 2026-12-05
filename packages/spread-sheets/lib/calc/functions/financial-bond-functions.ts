import { define, type DefinedFunction } from './common.ts';
import {
  dateArg,
  basisArg,
  isErr,
  validSerial,
  numericResult,
} from './financial-bond-arguments.ts';
import { error, ErrorCode } from '../values.ts';
import {
  priceValue,
  yieldValue,
  durationValue,
} from './financial-bond-values.ts';

export const FINANCIAL_BOND_FUNCTIONS: DefinedFunction[] = [
  define('PRICE', 6, 7, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 6);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const value = priceValue(
      settlement,
      maturity,
      args.number(2),
      args.number(3),
      args.number(4),
      Math.trunc(args.number(5)),
      basis,
    );
    return isErr(value) ? value : numericResult(value);
  }),
  define('YIELD', 6, 7, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 6);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const value = yieldValue(
      settlement,
      maturity,
      args.number(2),
      args.number(3),
      args.number(4),
      Math.trunc(args.number(5)),
      basis,
    );
    return numericResult(value);
  }),
  define('DURATION', 5, 6, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 5);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const value = durationValue(
      settlement,
      maturity,
      args.number(2),
      args.number(3),
      Math.trunc(args.number(4)),
      basis,
    );
    return isErr(value) ? value : numericResult(value);
  }),
  define('MDURATION', 5, 6, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 5);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const value = durationValue(
      settlement,
      maturity,
      args.number(2),
      args.number(3),
      Math.trunc(args.number(4)),
      basis,
    );
    if (isErr(value)) return value;
    return numericResult(value / (1 + args.number(3) / args.number(4)));
  }),
];
