import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { numericOrError, optional } from './financial-arguments.ts';
import {
  ddbDepreciation,
  dbDepreciation,
  vdbDepreciation,
} from './financial-depreciation.ts';

export const FINANCIAL_DEPRECIATION_FUNCTIONS: DefinedFunction[] = [
  define('SLN', 3, 3, (args) => {
    const life = args.number(2);
    if (life === 0) return error(ErrorCode.div0);
    return numericOrError((args.number(0) - args.number(1)) / life);
  }),
  define('SYD', 4, 4, (args) => {
    const cost = args.number(0);
    const salvage = args.number(1);
    const life = args.number(2);
    const period = Math.trunc(args.number(3));
    // TASK 124 (measured): life must be > 0 and period an integer 1..life.
    if (life <= 0) return error(ErrorCode.num);
    if (period < 1 || period > life) return error(ErrorCode.num);
    return numericOrError(
      ((cost - salvage) * (life - period + 1) * 2) / (life * (life + 1)),
    );
  }),
  define('DDB', 4, 5, (args) => {
    const cost = args.number(0);
    const salvage = args.number(1);
    const life = args.number(2);
    const period = Math.trunc(args.number(3));
    const factor = optional(args, 4, 2);
    // TASK 124 (measured): life > 0, period 1..life, factor > 0, otherwise #NUM!.
    if (life <= 0) return error(ErrorCode.num);
    if (period < 1 || period > life) return error(ErrorCode.num);
    if (factor <= 0) return error(ErrorCode.num);
    return numericOrError(ddbDepreciation(cost, salvage, life, period, factor));
  }),
  define('DB', 4, 5, (args) => {
    const cost = args.number(0);
    const salvage = args.number(1);
    const life = args.number(2);
    const period = Math.trunc(args.number(3));
    const month = args.isMissing(4) ? 12 : Math.trunc(args.number(4));
    // TASK 124 (measured): life > 0, month 1..12, period 1..life (+1 when month < 12);
    // cost 0 answers 0.
    if (life <= 0) return error(ErrorCode.num);
    if (month < 1 || month > 12) return error(ErrorCode.num);
    if (period < 1 || period > life + (month < 12 ? 1 : 0))
      return error(ErrorCode.num);
    if (cost === 0) return 0;
    return numericOrError(dbDepreciation(cost, salvage, life, period, month));
  }),
  define('VDB', 5, 7, (args) => {
    const cost = args.number(0);
    const salvage = args.number(1);
    const life = args.number(2);
    const start = args.number(3);
    const end = args.number(4);
    // TASK 124 (measured): start >= 0, start <= end <= life; start or end beyond life answer #NUM!;
    // negative cost/salvage answer #NUM! (VDB(0,-1,10000000000,0.5,1) -> #NUM!).
    if (
      cost < 0 ||
      salvage < 0 ||
      life <= 0 ||
      start < 0 ||
      end < start ||
      end > life ||
      start > life
    )
      return error(ErrorCode.num);
    return numericOrError(
      vdbDepreciation(
        cost,
        salvage,
        life,
        start,
        end,
        optional(args, 5, 2),
        args.isMissing(6) ? false : args.boolean(6),
      ),
    );
  }),
];
