import { CalcError, error, ErrorCode, dateToSerial } from '../values.ts';
import {
  roundDate,
  dateArg,
  basisArg,
  isErr,
  validSerial,
} from './financial-bond-arguments.ts';
import { addMonths } from './financial-bond-calendar.ts';
import { days360 } from './date-intervals.ts';
import { Args } from '../evaluate.ts';

interface CouponSchedule {
  previous: Date;
  next: Date;
  periods: number;
  daysInPeriod: number;
  daysFromPrevious: number;
  daysToNext: number;
}

export function couponSchedule(
  settlementSerial: number,
  maturitySerial: number,
  frequency: number,
  basis = 0,
): CouponSchedule | CalcError {
  if (frequency !== 1 && frequency !== 2 && frequency !== 4)
    return error(ErrorCode.num);
  const settlement = roundDate(settlementSerial);
  const maturity = roundDate(maturitySerial);
  if (settlement >= maturity) return error(ErrorCode.num);
  const months = 12 / frequency;
  let next = new Date(maturity);
  let periods = 0;
  let previous = new Date(addMonths(next, -months));
  while (previous > settlement) {
    next = previous;
    periods++;
    previous = addMonths(next, -months);
  }
  periods++;
  const thirty360 = basis === 0 || basis === 4;
  const daysInPeriod = thirty360
    ? 360 / frequency
    : dateToSerial(next) - dateToSerial(previous);
  const daysFromPrevious = thirty360
    ? days360(previous, settlement, basis === 4)
    : dateToSerial(settlement) - dateToSerial(previous);
  const daysToNext = daysInPeriod - daysFromPrevious;
  return {
    previous,
    next,
    periods,
    daysInPeriod,
    daysFromPrevious,
    daysToNext,
  };
}

// COUP*: (settlement, maturity, frequency, [basis]) with the trial's scalar/basis rules.
export function coupSchedule(args: Args): CouponSchedule | CalcError {
  const settlement = dateArg(args, 0);
  const maturity = dateArg(args, 1);
  const basis = basisArg(args, 3);
  if (isErr(settlement)) return settlement;
  if (isErr(maturity)) return maturity;
  if (isErr(basis)) return basis;
  if (!validSerial(settlement) || !validSerial(maturity))
    return error(ErrorCode.num);
  return couponSchedule(
    settlement,
    maturity,
    Math.trunc(args.number(2)),
    basis,
  );
}
