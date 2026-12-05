import { define, type DefinedFunction } from './common.ts';
import {
  dateArg,
  basisArg,
  isErr,
  validSerial,
  roundDate,
  numericResult,
} from './financial-bond-arguments.ts';
import { error, ErrorCode } from '../values.ts';
import { basisDays, yearBasis } from './financial-bond-calendar.ts';

export const FINANCIAL_DISCOUNT_FUNCTIONS: DefinedFunction[] = [
  define('DISC', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const price = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0 || price <= 0 || redemption <= 0) return error(ErrorCode.num);
    return numericResult(
      ((redemption - price) / redemption) *
        (yearBasis(basis, settlementDate, maturityDate) / days),
    );
  }),
  define('INTRATE', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const investment = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult(
      ((redemption - investment) / investment) *
        (yearBasis(basis, settlementDate, maturityDate) / days),
    );
  }),
  define('RECEIVED', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const investment = args.number(2);
    const discount = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    const denominator =
      1 - (discount * days) / yearBasis(basis, settlementDate, maturityDate);
    if (denominator === 0) return error(ErrorCode.num);
    return numericResult(investment / denominator);
  }),
  define('PRICEDISC', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const discount = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult(
      redemption -
        (discount * redemption * days) /
          yearBasis(basis, settlementDate, maturityDate),
    );
  }),
  define('YIELDDISC', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity))
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const price = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0 || price <= 0) return error(ErrorCode.num);
    return numericResult(
      ((redemption - price) / price) *
        (yearBasis(basis, settlementDate, maturityDate) / days),
    );
  }),
];
