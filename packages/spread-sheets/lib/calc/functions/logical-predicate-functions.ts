import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError, ReferenceValue } from '../values.ts';
import { scalarOf } from './logical-scalar.ts';

export const LOGICAL_PREDICATE_FUNCTIONS: DefinedFunction[] = [
  define('NA', 0, 0, () => error(ErrorCode.na)),
  define('ISBLANK', 1, 1, (args, _ctx) => args.scalar(0) === null),
  define('ISERR', 1, 1, (args, _ctx) => {
    const value = args.scalar(0);
    return isError(value) && value.error !== ErrorCode.na;
  }),
  define('ISERROR', 1, 1, (args, _ctx) => isError(args.scalar(0))),
  define('ISNA', 1, 1, (args, _ctx) => {
    const value = args.scalar(0);
    return isError(value) && value.error === ErrorCode.na;
  }),
  define(
    'ISNUMBER',
    1,
    1,
    (args, ctx) => typeof scalarOf(ctx, args.value(0)) === 'number',
  ),
  define(
    'ISTEXT',
    1,
    1,
    (args, ctx) => typeof scalarOf(ctx, args.value(0)) === 'string',
  ),
  define(
    'ISNONTEXT',
    1,
    1,
    (args, ctx) => typeof scalarOf(ctx, args.value(0)) !== 'string',
  ),
  define(
    'ISLOGICAL',
    1,
    1,
    (args, ctx) => typeof scalarOf(ctx, args.value(0)) === 'boolean',
  ),
  define('ISEVEN', 1, 1, (args) => {
    const value = args.number(0);
    return Math.trunc(value) % 2 === 0;
  }),
  define('ISODD', 1, 1, (args) => {
    const value = args.number(0);
    return Math.abs(Math.trunc(value) % 2) === 1;
  }),
  define('ISREF', 1, 1, (args) => args.value(0) instanceof ReferenceValue),
  define('ISFORMULA', 1, 1, (args, ctx) => {
    // TASK 124 (measured): ISFORMULA requires a reference (ISFORMULA(1) -> #VALUE!);
    // a range tests its top-left cell.
    const value = args.value(0);
    if (!(value instanceof ReferenceValue) || !value.areas.length)
      return error(ErrorCode.value);
    const area = value.areas[0]!;
    return ctx.host.hasFormula(area.sheet, area.r1, area.c1);
  }),
];
