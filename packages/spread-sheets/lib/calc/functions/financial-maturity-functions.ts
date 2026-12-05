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

export const FINANCIAL_MATURITY_FUNCTIONS: DefinedFunction[] = [
  define('PRICEMAT', 5, 6, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const issue = dateArg(args, 2);
    const basis = basisArg(args, 5);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(issue)) return issue;
    if (isErr(basis)) return basis;
    if (
      !validSerial(settlement) ||
      !validSerial(maturity) ||
      !validSerial(issue)
    )
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const issueDate = roundDate(issue);
    const rate = args.number(3);
    const yieldRate = args.number(4);
    // TASK 124 (measured): the trial answers #NUM! when issue is not before settlement
    // or settlement is not before maturity.
    const daysIssueToSettlement = basisDays(issueDate, settlementDate, basis);
    const daysIssueToMaturity = basisDays(issueDate, maturityDate, basis);
    const daysSettlementToMaturity = basisDays(
      settlementDate,
      maturityDate,
      basis,
    );
    if (
      daysIssueToSettlement < 0 ||
      daysSettlementToMaturity <= 0 ||
      daysIssueToMaturity < 0
    )
      return error(ErrorCode.num);
    const b = yearBasis(basis, issueDate, maturityDate);
    const value =
      (100 + (rate * 100 * daysIssueToMaturity) / b) /
        (1 + (yieldRate * daysSettlementToMaturity) / b) -
      (rate * 100 * daysIssueToSettlement) / b;
    return numericResult(value);
  }),
  define('YIELDMAT', 5, 6, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const issue = dateArg(args, 2);
    const basis = basisArg(args, 5);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(issue)) return issue;
    if (isErr(basis)) return basis;
    if (
      !validSerial(settlement) ||
      !validSerial(maturity) ||
      !validSerial(issue)
    )
      return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const issueDate = roundDate(issue);
    const rate = args.number(3);
    const price = args.number(4);
    const b = yearBasis(basis, issueDate, maturityDate);
    // TASK 124 (measured, YIELDMAT(1,2,3,4,5) = 4680): the trial charges the issue->
    // maturity and issue->settlement day counts as magnitudes but requires maturity > settlement.
    const dim = Math.abs(basisDays(issueDate, maturityDate, basis));
    const a = Math.abs(basisDays(issueDate, settlementDate, basis));
    const dsm = basisDays(settlementDate, maturityDate, basis);
    if (dsm <= 0) return error(ErrorCode.num);
    const value =
      ((100 + (rate * 100 * dim) / b) / (price + (rate * 100 * a) / b) - 1) *
      (b / dsm);
    return numericResult(value);
  }),
];
