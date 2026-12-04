import { define, type DefinedFunction } from './common.ts';
import { dateArg, basisArg, isErr, validSerial, roundDate, numericResult } from './financial-bond-arguments.ts';
import { error, ErrorCode } from '../values.ts';
import { basisDays, yearBasis } from './financial-bond-calendar.ts';

export const FINANCIAL_AMORTIZATION_FUNCTIONS: DefinedFunction[] = [
  define('AMORLINC', 6, 7, (args) => {
    const cost = args.number(0);
    const purchased = dateArg(args, 1);
    const firstPeriod = dateArg(args, 2);
    const basis = basisArg(args, 6);
    if (isErr(purchased)) return purchased;
    if (isErr(firstPeriod)) return firstPeriod;
    if (isErr(basis)) return basis;
    if (!validSerial(purchased) || !validSerial(firstPeriod)) return error(ErrorCode.num);
    const salvage = args.number(3);
    const period = Math.trunc(args.number(4));
    const rate = args.number(5);
    if (rate <= 0 || cost <= 0) return error(ErrorCode.num);
    if (firstPeriod <= purchased) return error(ErrorCode.num);
    const purchasedDate = roundDate(purchased);
    const firstPeriodDate = roundDate(firstPeriod);
    const fullPeriodDays = basisDays(purchasedDate, firstPeriodDate, basis);
    const fullPeriodYears = fullPeriodDays / yearBasis(basis, purchasedDate, firstPeriodDate);
    const firstDepreciation = cost * rate * fullPeriodYears;
    let depreciation: number;
    if (period === 0) depreciation = firstDepreciation;
    else {
      depreciation = cost * rate;
      const totalSoFar = firstDepreciation + (period - 1) * cost * rate;
      const remaining = cost - salvage - totalSoFar;
      if (remaining < depreciation) depreciation = Math.max(0, remaining);
    }
    return numericResult(depreciation);
  }),
  define('AMORDEGRC', 6, 7, (args) => {
    const cost = args.number(0);
    const purchased = dateArg(args, 1);
    const firstPeriod = dateArg(args, 2);
    const basis = basisArg(args, 6);
    if (isErr(purchased)) return purchased;
    if (isErr(firstPeriod)) return firstPeriod;
    if (isErr(basis)) return basis;
    if (!validSerial(purchased) || !validSerial(firstPeriod)) return error(ErrorCode.num);
    const salvage = args.number(3);
    const period = Math.trunc(args.number(4));
    const rate = args.number(5);
    // TASK 124 (measured): the trial answers #NUM! unless 1/rate is a whole useful-life
    // (rate 0.1/0.5/1 are accepted; 0.9/1.5/6 answer #NUM!).
    if (rate <= 0) return error(ErrorCode.num);
    const life = 1 / rate;
    const wholeLife = Math.round(life);
    if (wholeLife < 1 || Math.abs(life - wholeLife) > 1e-9) return error(ErrorCode.num);
    if (firstPeriod <= purchased) return error(ErrorCode.num);
    const coefficient = wholeLife < 4 ? 1 : wholeLife < 5 ? 1.5 : wholeLife < 6 ? 2 : wholeLife < 11 ? 2.5 : wholeLife < 16 ? 3 : wholeLife < 21 ? 3.5 : 4;
    const rateApplied = rate * coefficient;
    const purchasedDate = roundDate(purchased);
    const firstPeriodDate = roundDate(firstPeriod);
    const fullPeriodDays = basisDays(purchasedDate, firstPeriodDate, basis);
    let value = cost;
    let depreciation = value * rateApplied * (fullPeriodDays / yearBasis(basis, purchasedDate, firstPeriodDate));
    if (period === 0) return numericResult(depreciation);
    value -= depreciation;
    for (let current = 1; current <= period; current++) {
      depreciation = Math.min(value * rateApplied, value - salvage);
      if (depreciation < 0) depreciation = 0;
      value -= depreciation;
    }
    return numericResult(depreciation);
  }),
];
