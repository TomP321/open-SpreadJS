import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import { PI } from './math-trig-functions.ts';
import { excelPower } from '../evaluate.ts';

export const MATH_SCALAR_FUNCTIONS: DefinedFunction[] = [
  define('ABS', 1, 1, (args) => Math.abs(args.number(0))),
  define('SIGN', 1, 1, (args) => Math.sign(args.number(0))),
  define('SQRT', 1, 1, (args) => {
    const value = args.number(0);
    if (value < 0) return error(ErrorCode.num);
    return numeric(Math.sqrt(value));
  }),
  define('SQRTPI', 1, 1, (args) => {
    const value = args.number(0);
    if (value < 0) return error(ErrorCode.num);
    return numeric(Math.sqrt(value * PI));
  }),
  define('POWER', 2, 2, (args) => {
    const result = excelPower(args.number(0), args.number(1));
    return isError(result) ? result : numeric(result);
  }),
  define('EXP', 1, 1, (args) => numeric(Math.exp(args.number(0)))),
  define('LN', 1, 1, (args) => {
    const value = args.number(0);
    if (value <= 0) return error(ErrorCode.num);
    return numeric(Math.log(value));
  }),
  define('LOG', 1, 2, (args) => {
    const value = args.number(0);
    const base = args.isMissing(1) ? 10 : args.number(1);
    if (value <= 0 || base <= 0) return error(ErrorCode.num);
    if (base === 1) return error(ErrorCode.div0);
    return numeric(Math.log(value) / Math.log(base));
  }),
  define('LOG10', 1, 1, (args) => {
    const value = args.number(0);
    if (value <= 0) return error(ErrorCode.num);
    return numeric(Math.log10(value));
  }),
];
