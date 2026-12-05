import { define, type DefinedFunction } from './common.ts';
import {
  collectValues,
  numericOrError,
  optional,
} from './financial-arguments.ts';
import { error, ErrorCode } from '../values.ts';
import { irr, xnpv, xirr } from './financial-cashflows.ts';

export const FINANCIAL_CASHFLOW_FUNCTIONS: DefinedFunction[] = [
  define('NPV', 2, 255, (args, ctx) => {
    const rate = args.number(0);
    const values: number[] = [];
    for (let index = 1; index < args.count; index++)
      values.push(...collectValues(args, ctx, index));
    let sum = 0;
    for (let index = 0; index < values.length; index++)
      sum += values[index]! / Math.pow(1 + rate, index + 1);
    return numericOrError(sum);
  }),
  define('IRR', 1, 2, (args, ctx) => {
    const values = collectValues(args, ctx, 0);
    if (
      !values.some((value) => value > 0) ||
      !values.some((value) => value < 0)
    )
      return error(ErrorCode.num);
    return numericOrError(irr(values, optional(args, 1, 0.1)));
  }),
  define('XNPV', 3, 3, (args, ctx) => {
    const rate = args.number(0);
    const values = collectValues(args, ctx, 1);
    const dates = collectValues(args, ctx, 2).map((value) => Math.floor(value));
    if (values.length !== dates.length) return error(ErrorCode.num);
    return numericOrError(xnpv(rate, values, dates));
  }),
  define('XIRR', 2, 3, (args, ctx) => {
    const values = collectValues(args, ctx, 0);
    const dates = collectValues(args, ctx, 1).map((value) => Math.floor(value));
    // TASK 124 (measured): an empty or single value answers #N/A (XIRR(1,2,3), XIRR({"a"},{"b"})),
    // several values without a sign change answer #NUM! (XIRR({1,2,3},{1,2,3})).
    if (values.length <= 1) return error(ErrorCode.na);
    if (values.length !== dates.length) return error(ErrorCode.num);
    if (
      !values.some((value) => value > 0) ||
      !values.some((value) => value < 0)
    )
      return error(ErrorCode.num);
    return numericOrError(xirr(values, dates));
  }),
];
