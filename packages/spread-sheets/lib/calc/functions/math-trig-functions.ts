import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';

export const PI = Math.PI;

export const MATH_TRIG_FUNCTIONS: DefinedFunction[] = [
  define('PI', 0, 0, () => PI),
  define('SIN', 1, 1, (args) => numeric(Math.sin(args.number(0)))),
  define('COS', 1, 1, (args) => numeric(Math.cos(args.number(0)))),
  define('TAN', 1, 1, (args) => numeric(Math.tan(args.number(0)))),
  define('ASIN', 1, 1, (args) => {
    const value = args.number(0);
    if (value < -1 || value > 1) return error(ErrorCode.num);
    return numeric(Math.asin(value));
  }),
  define('ACOS', 1, 1, (args) => {
    const value = args.number(0);
    if (value < -1 || value > 1) return error(ErrorCode.num);
    return numeric(Math.acos(value));
  }),
  define('ATAN', 1, 1, (args) => numeric(Math.atan(args.number(0)))),
  define('ATAN2', 2, 2, (args) => {
    const x = args.number(0);
    const y = args.number(1);
    if (x === 0 && y === 0) return error(ErrorCode.div0);
    return numeric(Math.atan2(y, x));
  }),
  define('SINH', 1, 1, (args) => numeric(Math.sinh(args.number(0)))),
  define('COSH', 1, 1, (args) => numeric(Math.cosh(args.number(0)))),
  define('TANH', 1, 1, (args) => numeric(Math.tanh(args.number(0)))),
  define('ASINH', 1, 1, (args) => numeric(Math.asinh(args.number(0)))),
  define('ACOSH', 1, 1, (args) => {
    const value = args.number(0);
    if (value < 1) return error(ErrorCode.num);
    return numeric(Math.acosh(value));
  }),
  define('ATANH', 1, 1, (args) => {
    const value = args.number(0);
    if (value <= -1 || value >= 1) return error(ErrorCode.num);
    return numeric(Math.atanh(value));
  }),
  define('COT', 1, 1, (args) => {
    const value = args.number(0);
    if (value === 0) return error(ErrorCode.div0);
    return numeric(1 / Math.tan(value));
  }),
  define('COTH', 1, 1, (args) => {
    const value = args.number(0);
    if (value === 0) return error(ErrorCode.div0);
    return numeric(1 / Math.tanh(value));
  }),
  define('SEC', 1, 1, (args) => numeric(1 / Math.cos(args.number(0)))),
  define('SECH', 1, 1, (args) => numeric(1 / Math.cosh(args.number(0)))),
  define('CSC', 1, 1, (args) => {
    const value = args.number(0);
    if (value === 0) return error(ErrorCode.div0);
    return numeric(1 / Math.sin(value));
  }),
  define('CSCH', 1, 1, (args) => {
    const value = args.number(0);
    if (value === 0) return error(ErrorCode.div0);
    return numeric(1 / Math.sinh(value));
  }),
  define('DEGREES', 1, 1, (args) => numeric((args.number(0) * 180) / PI)),
  define('RADIANS', 1, 1, (args) => numeric((args.number(0) * PI) / 180)),
];
