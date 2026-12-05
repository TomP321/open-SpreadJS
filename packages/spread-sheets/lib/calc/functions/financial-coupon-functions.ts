import { define, type DefinedFunction } from './common.ts';
import { coupSchedule } from './financial-coupon-schedule.ts';
import { isErr } from './financial-bond-arguments.ts';
import { dateToSerial } from '../values.ts';

export const FINANCIAL_COUPON_FUNCTIONS: DefinedFunction[] = [
  define('COUPPCD', 3, 4, (args) => {
    const schedule = coupSchedule(args);
    return isErr(schedule)
      ? schedule
      : Math.round(dateToSerial(schedule.previous));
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
];
