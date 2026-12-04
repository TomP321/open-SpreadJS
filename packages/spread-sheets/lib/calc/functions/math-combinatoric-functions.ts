import { define, numeric, type DefinedFunction } from './common.ts';
import { factorial, combinations } from './math-integer.ts';
import { error, ErrorCode } from '../values.ts';

export const MATH_COMBINATORIC_FUNCTIONS: DefinedFunction[] = [
  define('FACT', 1, 1, (args) => factorial(args.number(0))),
  define('FACTDOUBLE', 1, 1, (args) => {
    let value = Math.trunc(args.number(0));
    if (value < -1) return error(ErrorCode.num);
    let result = 1;
    for (; value > 1; value -= 2) result *= value;
    return numeric(result);
  }),
  define('COMBIN', 2, 2, (args) => {
    const n = Math.trunc(args.number(0));
    const k = Math.trunc(args.number(1));
    if (n < 0 || k < 0 || k > n) return error(ErrorCode.num);
    return numeric(combinations(n, k));
  }),
  define('COMBINA', 2, 2, (args) => {
    const n = Math.trunc(args.number(0));
    const k = Math.trunc(args.number(1));
    if (n < 0 || k < 0) return error(ErrorCode.num);
    if (n === 0 && k === 0) return 1;
    return numeric(combinations(n + k - 1, k));
  }),
  define('PERMUT', 2, 2, (args) => {
    const n = Math.trunc(args.number(0));
    const k = Math.trunc(args.number(1));
    if (n < 0 || k < 0 || k > n) return error(ErrorCode.num);
    let result = 1;
    for (let index = 0; index < k; index++) result *= n - index;
    return numeric(result);
  }),
  define('PERMUTATIONA', 2, 2, (args) => {
    const n = Math.trunc(args.number(0));
    const k = Math.trunc(args.number(1));
    if (n < 0 || k < 0) return error(ErrorCode.num);
    return numeric(Math.pow(n, k));
  }),
];
