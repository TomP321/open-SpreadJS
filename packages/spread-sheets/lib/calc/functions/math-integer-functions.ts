import { define, numbers, numeric, type DefinedFunction } from './common.ts';
import { has2DReference } from './math-reference.ts';
import { error, ErrorCode } from '../values.ts';
import { gcd } from './math-integer.ts';
import { roundParity } from './math-rounding.ts';

export const MATH_INTEGER_FUNCTIONS: DefinedFunction[] = [
  define('GCD', 1, 255, (args, ctx) => {
    // TASK 124 (measured): GCD rejects two-dimensional references (GCD(B1:C3,1,2) -> #VALUE!).
    if (has2DReference(args)) return error(ErrorCode.value);
    const values = numbers(args, ctx, {
      refText: 'coerce',
      refBool: 'ignore',
      directText: 'coerce',
      directBool: 'ignore',
    });
    if (values.some((value) => value < 0)) return error(ErrorCode.num);
    let result = 0;
    for (const value of values) result = gcd(result, Math.trunc(value));
    return result;
  }),
  define('LCM', 1, 255, (args, ctx) => {
    // TASK 124 (measured): a zero argument wins before the negativity check
    // (LCM(0,-1,10000000000,0.5) -> 0).
    const values = numbers(args, ctx, {
      refText: 'coerce',
      refBool: 'ignore',
      directText: 'coerce',
      directBool: 'ignore',
    });
    if (values.some((value) => Math.trunc(value) === 0)) return 0;
    if (values.some((value) => value < 0)) return error(ErrorCode.num);
    let result = 1;
    for (const value of values) {
      const next = Math.trunc(value);
      if (!next) return 0;
      result = Math.abs((result * next) / gcd(result, next));
    }
    return numeric(result);
  }),
  define('QUOTIENT', 2, 2, (args) =>
    Math.trunc(args.number(0) / args.number(1)),
  ),
  define('EVEN', 1, 1, (args) => roundParity(args.number(0), true)),
  define('ODD', 1, 1, (args) => roundParity(args.number(0), false)),
];
