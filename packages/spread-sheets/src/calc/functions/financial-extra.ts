/** Additional financial functions: coupons, bonds, discount instruments. */
import { Args } from '../evaluate.js';
import {
  CalcArray,
  CalcError,
  ErrorCode,
  ReferenceValue,
  Value,
  dateToSerial,
  error,
  normalizeNumber,
  parseNumberText,
  serialToDate,
} from '../values.js';
import { type DefinedFunction, define } from './common.js';
import { days360 } from './date.js';

// TASK 124 (measured on the trial): every date argument of the bond/discount
// functions is a strict scalar — a multi-cell range answers #VALUE!, text that is
// not a number answers #VALUE!, an empty cell answers #VALUE!, an error value is
// propagated, TRUE/FALSE coerce to 1/0, numeric text coerces.
function dateArg(args: Args, index: number): number | CalcError {
  let value = args.value(index);
  // A single-cell reference reads through (its error value propagates, measured);
  // only non-intersecting / multi-cell references answer #VALUE!.
  if (value instanceof ReferenceValue) {
    const areas = value.areas;
    if (areas.length === 1 && areas[0]!.r1 === areas[0]!.r2 && areas[0]!.c1 === areas[0]!.c2) {
      value = args.environment().host.getCellValue(areas[0]!.sheet, areas[0]!.r1, areas[0]!.c1) as Value;
    } else return error(ErrorCode.value);
  }
  if (value instanceof CalcError) return value;
  if (isReferenceLike(value)) return error(ErrorCode.value);
  if (value === null || (value as unknown) === undefined) return error(ErrorCode.value);
  if (typeof value === 'number') return Number.isFinite(value) ? value : error(ErrorCode.num);
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') {
    const parsed = parseNumberText(value);
    return parsed !== undefined ? parsed : error(ErrorCode.value);
  }
  return error(ErrorCode.value);
}

function isReferenceLike(value: unknown): boolean {
  return value instanceof ReferenceValue || value instanceof CalcArray || Array.isArray(value);
}

// TASK 124 (measured): basis must be an integer 0..4, otherwise #NUM!.
function basisArg(args: Args, index: number): number | CalcError {
  if (args.isMissing(index)) return 0;
  const basis = Math.trunc(args.number(index));
  if (basis < 0 || basis > 4) return error(ErrorCode.num);
  return basis;
}

// Serials far outside the supported calendar (Excel max 2958465) are invalid dates.
function validSerial(serial: number): boolean {
  return Number.isFinite(serial) && serial >= -695755 && serial <= 2958465;
}

function roundDate(serial: number): Date {
  return serialToDate(Math.round(serial));
}

function addMonths(date: Date, months: number): Date {
  const targetMonth = date.getMonth() + months;
  const year = date.getFullYear() + Math.floor(targetMonth / 12);
  const month = ((targetMonth % 12) + 12) % 12;
  const day = Math.min(date.getDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
  return new Date(year, month, day);
}


function basisDays(start: Date, end: Date, basis: number): number {
  if (basis === 0) return days360(start, end, false);
  if (basis === 4) return days360(start, end, true);
  return Math.round(dateToSerial(end) - dateToSerial(start));
}

function yearBasis(basis: number, start: Date, end: Date): number {
  if (basis === 2) return 360;
  if (basis === 3) return 365;
  if (basis === 1) {
    const years = end.getFullYear() - start.getFullYear();
    if (years <= 0) return (end.getFullYear() % 4 === 0 ? 366 : 365);
    let total = 0;
    for (let year = start.getFullYear(); year <= end.getFullYear(); year++)
      total += (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 366 : 365;
    return total / (years + 1);
  }
  return 360;
}

interface CouponSchedule {
  previous: Date;
  next: Date;
  periods: number;
  daysInPeriod: number;
  daysFromPrevious: number;
  daysToNext: number;
}

function couponSchedule(
  settlementSerial: number,
  maturitySerial: number,
  frequency: number,
  basis = 0,
): CouponSchedule | CalcError {
  if (frequency !== 1 && frequency !== 2 && frequency !== 4) return error(ErrorCode.num);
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
  const daysInPeriod = thirty360 ? 360 / frequency : dateToSerial(next) - dateToSerial(previous);
  const daysFromPrevious = thirty360
    ? days360(previous, settlement, basis === 4)
    : dateToSerial(settlement) - dateToSerial(previous);
  const daysToNext = daysInPeriod - daysFromPrevious;
  return { previous, next, periods, daysInPeriod, daysFromPrevious, daysToNext };
}

function priceValue(
  settlementSerial: number,
  maturitySerial: number,
  rate: number,
  yieldRate: number,
  redemption: number,
  frequency: number,
  basis: number,
): number | CalcError {
  const schedule = couponSchedule(settlementSerial, maturitySerial, frequency, basis);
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

function isErr(value: unknown): value is CalcError {
  return typeof value === 'object' && value !== null && 'error' in (value as object);
}

// COUP*: (settlement, maturity, frequency, [basis]) with the trial's scalar/basis rules.
function coupSchedule(args: Args): CouponSchedule | CalcError {
  const settlement = dateArg(args, 0);
  const maturity = dateArg(args, 1);
  const basis = basisArg(args, 3);
  if (isErr(settlement)) return settlement;
  if (isErr(maturity)) return maturity;
  if (isErr(basis)) return basis;
  if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
  return couponSchedule(settlement, maturity, Math.trunc(args.number(2)), basis);
}
function yieldValue(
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
    const computed = priceValue(settlementSerial, maturitySerial, rate, mid, redemption, frequency, basis);
    if (isErr(computed)) return NaN;
    if (computed > price) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function durationValue(
  settlementSerial: number,
  maturitySerial: number,
  couponRate: number,
  yieldRate: number,
  frequency: number,
  basis: number,
): number | CalcError {
  const schedule = couponSchedule(settlementSerial, maturitySerial, frequency, basis);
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

function odds(
  args: Args,
  mode: 'price' | 'yield',
): Value {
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
  if (!validSerial(settlement) || !validSerial(maturity) || !validSerial(issue) || !validSerial(firstCoupon)) return error(ErrorCode.num);
  const rate = args.number(4);
  if (mode === 'price') {
    const yieldRate = args.number(5);
    const redemption = args.number(6);
    const frequency = Math.trunc(args.number(7));
    const value = priceValue(settlement, maturity, rate, yieldRate, redemption, frequency, basis);
    return isErr(value) ? value : numericResult(value);
  }
  const price = args.number(5);
  const redemption = args.number(6);
  const frequency = Math.trunc(args.number(7));
  const value = yieldValue(settlement, maturity, rate, price, redemption, frequency, basis);
  void issue;
  void firstCoupon;
  return numericResult(value);
}

function numericResult(value: number): number | CalcError {
  if (!Number.isFinite(value) || Number.isNaN(value)) return error(ErrorCode.num);
  return normalizeNumber(value);
}

export const FINANCIAL_EXTRA_FUNCTIONS: DefinedFunction[] = [
  define('COUPPCD', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : Math.round(dateToSerial(schedule.previous));
  }),
  define('COUPNCD', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : Math.round(dateToSerial(schedule.next));
  }),
  define('COUPNUM', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : schedule.periods;
  }),
  define('COUPDAYS', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : Math.round(schedule.daysInPeriod);
  }),
  define('COUPDAYBS', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : Math.round(schedule.daysFromPrevious);
  }),
  define('COUPDAYSNC', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule) ? schedule : Math.round(schedule.daysToNext);
  }),
  define('PRICE', 6, 7, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 6);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
  define('DISC', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const price = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0 || price <= 0 || redemption <= 0) return error(ErrorCode.num);
    return numericResult(((redemption - price) / redemption) * (yearBasis(basis, settlementDate, maturityDate) / days));
  }),
  define('INTRATE', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const investment = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult(((redemption - investment) / investment) * (yearBasis(basis, settlementDate, maturityDate) / days));
  }),
  define('RECEIVED', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const investment = args.number(2);
    const discount = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    const denominator = 1 - (discount * days) / yearBasis(basis, settlementDate, maturityDate);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const discount = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult(redemption - (discount * redemption * days) / yearBasis(basis, settlementDate, maturityDate));
  }),
  define('YIELDDISC', 4, 5, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const price = args.number(2);
    const redemption = args.number(3);
    const days = basisDays(settlementDate, maturityDate, basis);
    if (days <= 0 || price <= 0) return error(ErrorCode.num);
    return numericResult(((redemption - price) / price) * (yearBasis(basis, settlementDate, maturityDate) / days));
  }),
  define('PRICEMAT', 5, 6, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    const issue = dateArg(args, 2);
    const basis = basisArg(args, 5);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (isErr(issue)) return issue;
    if (isErr(basis)) return basis;
    if (!validSerial(settlement) || !validSerial(maturity) || !validSerial(issue)) return error(ErrorCode.num);
    const settlementDate = roundDate(settlement);
    const maturityDate = roundDate(maturity);
    const issueDate = roundDate(issue);
    const rate = args.number(3);
    const yieldRate = args.number(4);
    // TASK 124 (measured): the trial answers #NUM! when issue is not before settlement
    // or settlement is not before maturity.
    const daysIssueToSettlement = basisDays(issueDate, settlementDate, basis);
    const daysIssueToMaturity = basisDays(issueDate, maturityDate, basis);
    const daysSettlementToMaturity = basisDays(settlementDate, maturityDate, basis);
    if (daysIssueToSettlement < 0 || daysSettlementToMaturity <= 0 || daysIssueToMaturity < 0) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity) || !validSerial(issue)) return error(ErrorCode.num);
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
      ((100 + (rate * 100 * dim) / b) / (price + (rate * 100 * a) / b) - 1) * (b / dsm);
    return numericResult(value);
  }),
  define('TBILLPRICE', 3, 3, (args) => {
    const settlement = dateArg(args, 0);
    const maturity = dateArg(args, 1);
    if (isErr(settlement)) return settlement;
    if (isErr(maturity)) return maturity;
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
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
    if (!validSerial(settlement) || !validSerial(maturity)) return error(ErrorCode.num);
    const discount = args.number(2);
    const days = maturity - settlement;
    if (days <= 0 || days > 365) return error(ErrorCode.num);
    const denominator = 360 - discount * days;
    if (denominator <= 0) return error(ErrorCode.num);
    return numericResult((365 * discount) / denominator);
  }),
  define('ACCRINTM', 3, 5, (args) => {
    const issue = dateArg(args, 0);
    const settlement = dateArg(args, 1);
    const basis = basisArg(args, 4);
    if (isErr(issue)) return issue;
    if (isErr(settlement)) return settlement;
    if (isErr(basis)) return basis;
    if (!validSerial(issue) || !validSerial(settlement)) return error(ErrorCode.num);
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
    if (!validSerial(issue) || !validSerial(firstCoupon) || !validSerial(settlement)) return error(ErrorCode.num);
    const rate = args.number(3);
    const par = args.isMissing(4) ? 1000 : args.number(4);
    const frequency = Math.trunc(args.number(5));
    if (frequency !== 1 && frequency !== 2 && frequency !== 4) return error(ErrorCode.num);
    const issueDate = roundDate(issue);
    const settlementDate = roundDate(settlement);
    const b = yearBasis(basis, issueDate, settlementDate);
    const days = basisDays(issueDate, settlementDate, basis);
    if (days <= 0) return error(ErrorCode.num);
    return numericResult((par * rate * days) / b);
  }),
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
  define('ODDFPRICE', 8, 9, (args) => odds(args, 'price')),
  define('ODDFYIELD', 8, 9, (args) => odds(args, 'yield')),
  define('ODDLPRICE', 7, 8, (args) => odds(args, 'price')),
  define('ODDLYIELD', 7, 8, (args) => odds(args, 'yield')),
];

export { priceValue, yieldValue, couponSchedule, numericResult };
