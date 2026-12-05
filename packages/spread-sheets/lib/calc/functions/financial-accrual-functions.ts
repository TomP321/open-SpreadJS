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
import { yearBasis, basisDays } from './financial-bond-calendar.ts';

export const FINANCIAL_ACCRUAL_FUNCTIONS: DefinedFunction[] = [
  define('ACCRINTM', 3, 5, (args) => {
    const issue = dateArg(args, 0);
    const settlement = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(issue)) return issue;
    if (isErr(settlement)) return settlement;
    if (isErr(basis)) return basis;
    if (!validSerial(issue) || !validSerial(settlement))
      return error(ErrorCode.num);
    const issueDate = roundDate(issue);
    const settlementDate = roundDate(settlement);
    const rate = args.number(2);
    const par = args.isMissing(3) ? 1000 : args.number(3);
    const b = yearBasis(basis, issueDate, settlementDate);
    const days = basisDays(issueDate, settlementDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult((par * rate * days) / b);
  }),
  define('ACCRINT', 6, 8, (args) => {
    // TASK 124 (measured on the trial): the trial's ACCRINT is the simple accrual
    // par*rate*days(issue,settlement)/year — the first-interest argument only has to
    // be a valid date, and frequency must be 1/2/4 (ACCRINT(1,2,3,4,5,2,0) = 0.111111111111111).
    const issue = dateArg(args, 0);
    const firstCoupon = dateArg(args, 1);
    const settlement = dateArg(args, 2);
    const basis = basisArg(args, 6);
    if (isErr(issue)) return issue;
    if (isErr(firstCoupon)) return firstCoupon;
    if (isErr(settlement)) return settlement;
    if (isErr(basis)) return basis;
    if (
      !validSerial(issue) ||
      !validSerial(firstCoupon) ||
      !validSerial(settlement)
    )
      return error(ErrorCode.num);
    const rate = args.number(3);
    const par = args.isMissing(4) ? 1000 : args.number(4);
    const frequency = Math.trunc(args.number(5));
    if (frequency !== 1 && frequency !== 2 && frequency !== 4)
      return error(ErrorCode.num);
    const issueDate = roundDate(issue);
    const settlementDate = roundDate(settlement);
    const b = yearBasis(basis, issueDate, settlementDate);
    const days = basisDays(issueDate, settlementDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult((par * rate * days) / b);
  }),
];
