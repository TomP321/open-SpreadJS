import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, ScalarValue, CalcArray } from '../values.ts';

export const MATH_RANDOM_FUNCTIONS: DefinedFunction[] = [
  define('RAND', 0, 0, () => Math.random(), { volatile: true }),
  define(
    'RANDBETWEEN',
    2,
    2,
    (args) => {
      const low = Math.ceil(args.number(0));
      const high = Math.floor(args.number(1));
      if (low > high) return error(ErrorCode.num);
      return Math.floor(Math.random() * (high - low + 1)) + low;
    },
    { volatile: true },
  ),
  define(
    'RANDARRAY',
    0,
    5,
    (args, ctx) => {
      /* TASK 124 (measured): the trial gates RANDARRAY behind the dynamic-array option like the
       * other spill functions (`=RANDARRAY()` -> #NAME? with the option off). */
      if (!ctx.arrayMode && !ctx.host.allowDynamicArray())
        return error(ErrorCode.name);
      const rows = args.isMissing(0) ? 1 : Math.trunc(args.number(0));
      const cols = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
      const min = args.isMissing(2) ? 0 : args.number(2);
      const max = args.isMissing(3) ? 1 : args.number(3);
      const whole = args.isMissing(4) ? false : args.boolean(4);
      if (rows < 1 || cols < 1) return error(ErrorCode.value);
      if (min > max) return error(ErrorCode.value);
      const matrix: ScalarValue[][] = [];
      for (let r = 0; r < rows; r++) {
        const row: ScalarValue[] = [];
        for (let c = 0; c < cols; c++) {
          const value = min + Math.random() * (max - min);
          row.push(whole ? Math.floor(value) : value);
        }
        matrix.push(row);
      }
      return new CalcArray(matrix);
    },
    { volatile: true },
  ),
];
