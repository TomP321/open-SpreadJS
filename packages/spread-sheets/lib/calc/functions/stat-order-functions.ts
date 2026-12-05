import {
  define,
  numbers,
  NUMBER_MODES,
  type DefinedFunction,
} from './common.ts';
import { error, ErrorCode, normalizeNumber } from '../values.ts';
import { modeNumbers, rankArgs, percentile } from './stat-order.ts';

export const STAT_ORDER_FUNCTIONS: DefinedFunction[] = [
  define('MEDIAN', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.median).sort(
      (a, b) => a - b,
    );
    if (!values.length) return error(ErrorCode.num);
    const middle = Math.floor(values.length / 2);
    return values.length % 2
      ? values[middle]!
      : normalizeNumber((values[middle - 1]! + values[middle]!) / 2);
  }),
  define('MODE', 1, 255, (args, ctx) =>
    modeNumbers(numbers(args, ctx, NUMBER_MODES.median), false),
  ),
  define('MODE.SNGL', 1, 255, (args, ctx) =>
    modeNumbers(numbers(args, ctx, NUMBER_MODES.median), false),
  ),
  define('MODE.MULT', 1, 255, (args, ctx) =>
    modeNumbers(numbers(args, ctx, NUMBER_MODES.modemult), true),
  ),
  define('LARGE', 2, 2, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.large, 0, 1).sort(
      (a, b) => b - a,
    );
    const k = Math.trunc(args.number(1));
    if (k < 1 || k > values.length) return error(ErrorCode.num);
    return values[k - 1]!;
  }),
  define('SMALL', 2, 2, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.large, 0, 1).sort(
      (a, b) => a - b,
    );
    const k = Math.trunc(args.number(1));
    if (k < 1 || k > values.length) return error(ErrorCode.num);
    return values[k - 1]!;
  }),
  define('RANK', 2, 3, (args, ctx) => rankArgs(args, ctx, false)),
  define('RANK.EQ', 2, 3, (args, ctx) => rankArgs(args, ctx, false)),
  define('RANK.AVG', 2, 3, (args, ctx) => rankArgs(args, ctx, true)),
  define('PERCENTILE', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.median, 0, 1),
      args.number(1),
      false,
    ),
  ),
  define('PERCENTILE.INC', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.median, 0, 1),
      args.number(1),
      false,
    ),
  ),
  define('PERCENTILE.EXC', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.median, 0, 1),
      args.number(1),
      true,
    ),
  ),
  define('QUARTILE', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.median, 0, 1),
      args.number(1) / 4,
      false,
    ),
  ),
  define('QUARTILE.INC', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.median, 0, 1),
      args.number(1) / 4,
      false,
    ),
  ),
  // TASK 124 (measured): the trial's QUARTILE.EXC ignores text/booleans inside references
  // (QUARTILE.EXC(B1:C3,1) -> #NUM! with only {4, 0} counted), unlike PERCENTILE.EXC.
  define('QUARTILE.EXC', 2, 2, (args, ctx) =>
    percentile(
      numbers(args, ctx, NUMBER_MODES.quartile, 0, 1),
      args.number(1) / 4,
      true,
    ),
  ),
];
