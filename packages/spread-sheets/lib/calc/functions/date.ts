/** Date and time functions (reference component 1899-12-30 serial epoch). */
import { type DefinedFunction } from './common.ts';
import { DATE_COMPONENT_FUNCTIONS } from './date-components.ts';
import { DATE_CALENDAR_FUNCTIONS } from './date-calendar-functions.ts';
import { DATE_SERIAL_FUNCTIONS } from './date-serial-functions.ts';
import { DATE_INTERVAL_FUNCTIONS } from './date-interval-functions.ts';
import { DATE_WORKDAY_FUNCTIONS } from './date-workday-functions.ts';
import { DATE_CURRENT_FUNCTIONS } from './date-current.ts';

export const DATE_FUNCTIONS: DefinedFunction[] = [
  ...DATE_COMPONENT_FUNCTIONS,
  ...DATE_CALENDAR_FUNCTIONS,
  ...DATE_SERIAL_FUNCTIONS,
  ...DATE_INTERVAL_FUNCTIONS,
  ...DATE_WORKDAY_FUNCTIONS,
  ...DATE_CURRENT_FUNCTIONS,
];

export { toDateValue } from './date-arguments.ts';
export { dateFromParts } from './date-arguments.ts';
export { days360 } from './date-intervals.ts';
export { yearFrac } from './date-intervals.ts';
export { addMonths } from './date-calendar.ts';
export { daySerial } from './date-arguments.ts';
export { DAY } from './date-arguments.ts';
export type { CalcError } from '../values.ts';
