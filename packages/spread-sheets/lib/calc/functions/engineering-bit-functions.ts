import { Args } from '../evaluate.ts';
import { Value, error, ErrorCode } from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

function bitOp(args: Args, operation: (a: number, b: number) => number): Value {
  // TASK 124 (measured): the trial's BIT* family takes 0..2 arguments; missing arguments are 0.
  const a = Math.trunc(args.isMissing(0) ? 0 : args.number(0));
  const b = Math.trunc(args.isMissing(1) ? 0 : args.number(1));
  if (a < 0 || b < 0 || a > 0xffffffff || b > 0xffffffff)
    return error(ErrorCode.num);
  return operation(a, b) >>> 0;
}

export const ENGINEERING_BIT_FUNCTIONS: DefinedFunction[] = [
  define('BITAND', 0, 2, (args) => bitOp(args, (a, b) => a & b)),
  define('BITOR', 0, 2, (args) => bitOp(args, (a, b) => a | b)),
  define('BITXOR', 0, 2, (args) => bitOp(args, (a, b) => a ^ b)),
  define('BITLSHIFT', 0, 2, (args) => {
    const value = Math.trunc(args.isMissing(0) ? 0 : args.number(0));
    const shift = Math.trunc(args.isMissing(1) ? 0 : args.number(1));
    if (value < 0 || value > 0xffffffff || shift < -53 || shift > 53)
      return error(ErrorCode.num);
    return shift >= 0
      ? (value * 2 ** shift) % 2 ** 48
      : Math.floor(value / 2 ** -shift);
  }),
  define('BITRSHIFT', 0, 2, (args) => {
    const value = Math.trunc(args.isMissing(0) ? 0 : args.number(0));
    const shift = Math.trunc(args.isMissing(1) ? 0 : args.number(1));
    if (value < 0 || value > 0xffffffff || shift < -53 || shift > 53)
      return error(ErrorCode.num);
    return shift >= 0 ? Math.floor(value / 2 ** shift) : value * 2 ** -shift;
  }),
];
