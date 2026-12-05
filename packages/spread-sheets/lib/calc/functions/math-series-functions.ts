import {
  define,
  numeric,
  numbers,
  NUMBER_MODES,
  forMath,
  type DefinedFunction,
} from './common.ts';
import { isError, parseNumberText, ErrorCode, error } from '../values.ts';
import { raiseError, raise } from '../evaluate.ts';
import { has2DReference } from './math-reference.ts';
import { factorial } from './math-integer.ts';

export const MATH_SERIES_FUNCTIONS: DefinedFunction[] = [
  define('SERIESSUM', 4, 4, (args, _ctx) => {
    const x = args.number(0);
    const n = args.number(1);
    const m = args.number(2);
    const coefficients = args
      .array(3)
      .array.flat()
      .map((value) => {
        if (isError(value)) raiseError(value);
        if (value === null) return 0;
        if (typeof value === 'number') return value;
        if (typeof value === 'boolean') return value ? 1 : 0;
        const parsed =
          typeof value === 'string' ? parseNumberText(value) : undefined;
        if (parsed === undefined) raise(ErrorCode.value);
        return parsed;
      });
    let sum = 0;
    for (let index = 0; index < coefficients.length; index++) {
      const term = coefficients[index]! * Math.pow(x, n + index * m);
      if (!Number.isFinite(term)) return error(ErrorCode.num); // measured: SERIESSUM(0,-1,1e10,0.5) -> #NUM!
      sum += term;
    }
    return numeric(sum);
  }),
  define('MULTINOMIAL', 1, 255, (args, ctx) => {
    // TASK 124 (measured): MULTINOMIAL rejects two-dimensional references (MULTINOMIAL(B1:C3,1,2) -> #VALUE!).
    if (has2DReference(args)) return error(ErrorCode.value);
    const values = numbers(args, ctx, NUMBER_MODES.sumsq);
    if (values.some((value) => value < 0)) return error(ErrorCode.num);
    const total = values.reduce((sum, value) => sum + Math.trunc(value), 0);
    let denominator = 1;
    for (const value of values)
      denominator *= forMath(factorial(Math.trunc(value)));
    return numeric(forMath(factorial(total)) / denominator);
  }),
];
