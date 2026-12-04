import { define, type DefinedFunction } from './common.ts';
import { dateFromParts, dateArg, serialArg } from './date-arguments.ts';
import { isError } from '../values.ts';

export const DATE_COMPONENT_FUNCTIONS: DefinedFunction[] = [
  define('DATE', 3, 3, (args) => dateFromParts(args)),
  define('YEAR', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getFullYear();
  }),
  define('MONTH', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getMonth() + 1;
  }),
  define('DAY', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getDate();
  }),
  define('HOUR', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const fraction = serial - Math.floor(serial);
    return Math.floor(fraction * 24 + 1e-9);
  }),
  define('MINUTE', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const total = Math.round((serial - Math.floor(serial)) * 86400 * 1e6) / 1e6;
    return Math.floor((total % 3600) / 60);
  }),
  define('SECOND', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const total = (serial - Math.floor(serial)) * 86400;
    return Math.floor(total % 60);
  }),
];
