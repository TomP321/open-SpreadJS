import { CalcError, error, ErrorCode } from '../values.ts';
import { couponSchedule } from './financial-coupon-schedule.ts';
import { isErr } from './financial-bond-arguments.ts';

export function priceValue(
  settlementSerial: number,
  maturitySerial: number,
  rate: number,
  yieldRate: number,
  redemption: number,
  frequency: number,
  basis: number,
): number | CalcError {
  const schedule = couponSchedule(
    settlementSerial,
    maturitySerial,
    frequency,
    basis,
  );
  if (isErr(schedule)) return schedule;
  const { periods, daysFromPrevious, daysInPeriod, daysToNext } = schedule;
  const basisDaysInPeriod = daysInPeriod;
  const accruedDays = daysFromPrevious;
  const periodsToNext = daysToNext / basisDaysInPeriod;
  const coupon = (100 * rate) / frequency;
  const discount = 1 + yieldRate / frequency;
  let price = redemption / Math.pow(discount, periods - 1 + periodsToNext);
  for (let period = 1; period <= periods; period++)
    price += coupon / Math.pow(discount, period - 1 + periodsToNext);
  price -= (coupon * accruedDays) / basisDaysInPeriod;
  return price;
}

export function yieldValue(
  settlementSerial: number,
  maturitySerial: number,
  rate: number,
  price: number,
  redemption: number,
  frequency: number,
  basis: number,
): number {
  let low = -0.99;
  let high = 4;
  for (let iteration = 0; iteration < 200; iteration++) {
    const mid = (low + high) / 2;
    const computed = priceValue(
      settlementSerial,
      maturitySerial,
      rate,
      mid,
      redemption,
      frequency,
      basis,
    );
    if (isErr(computed)) return NaN;
    if (computed > price) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export function durationValue(
  settlementSerial: number,
  maturitySerial: number,
  couponRate: number,
  yieldRate: number,
  frequency: number,
  basis: number,
): number | CalcError {
  const schedule = couponSchedule(
    settlementSerial,
    maturitySerial,
    frequency,
    basis,
  );
  if (isErr(schedule)) return schedule;
  const { periods, daysToNext, daysInPeriod } = schedule;
  const periodsToNext = daysToNext / daysInPeriod;
  const coupon = (100 * couponRate) / frequency;
  const discount = 1 + yieldRate / frequency;
  let weighted = 0;
  let total = 0;
  for (let period = 1; period <= periods; period++) {
    const cashFlow = coupon + (period === periods ? 100 : 0);
    const pv = cashFlow / Math.pow(discount, period - 1 + periodsToNext);
    weighted += (period - 1 + periodsToNext) * pv;
    total += pv;
  }
  if (total === 0) return error(ErrorCode.num);
  return weighted / total / frequency;
}
