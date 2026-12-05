import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  isError,
  ReferenceValue,
  error,
  ErrorCode,
  CalcArray,
} from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

function referenceStart(
  args: Args,
  ctx: EvalContext,
  axis: 'row' | 'col',
): Value {
  if (args.isMissing(0)) return axis === 'row' ? ctx.row + 1 : ctx.col + 1;
  const value = args.value(0);
  if (isError(value)) return value;
  if (!(value instanceof ReferenceValue)) return error(ErrorCode.value);
  const area = value.areas[0]!;
  return axis === 'row' ? area.r1 + 1 : area.c1 + 1;
}

function referenceSize(
  args: Args,
  ctx: EvalContext,
  axis: 'rows' | 'cols',
): Value {
  const value = args.value(0);
  if (isError(value)) return value;
  if (value instanceof ReferenceValue) {
    const area = value.areas[0]!;
    return axis === 'rows' ? area.r2 - area.r1 + 1 : area.c2 - area.c1 + 1;
  }
  if (value instanceof CalcArray)
    return axis === 'rows' ? value.rowCount : value.colCount;
  return 1;
}

export const LOGICAL_REFERENCE_FUNCTIONS: DefinedFunction[] = [
  define('ROW', 0, 1, (args, ctx) => referenceStart(args, ctx, 'row')),
  define('COLUMN', 0, 1, (args, ctx) => referenceStart(args, ctx, 'col')),
  define('ROWS', 1, 1, (args, ctx) => referenceSize(args, ctx, 'rows')),
  define('COLUMNS', 1, 1, (args, ctx) => referenceSize(args, ctx, 'cols')),
  define('SHEET', 0, 1, (args, ctx) => {
    if (args.isMissing(0)) return ctx.host.workbookIndex(ctx.sheet);
    const value = args.value(0);
    if (isError(value)) return value;
    let sheet = ctx.sheet;
    if (value instanceof ReferenceValue && value.areas.length)
      sheet = value.areas[0]!.sheet;
    else if (typeof value === 'string') {
      const found = ctx.host.sheetFromName(value);
      // TASK 124 (measured): SHEET("foo") with an unknown name answers #N/A.
      if (!found) return error(ErrorCode.na);
      sheet = found;
    } else if (
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value === null
    ) {
      // TASK 124 (measured): SHEET(1) -> #VALUE! (only references/names are accepted).
      return error(ErrorCode.value);
    }
    return ctx.host.workbookIndex(sheet);
  }),
  define('SHEETS', 0, 1, (args, ctx) => {
    if (args.isMissing(0)) return ctx.host.sheetCount();
    const value = args.value(0);
    if (value instanceof ReferenceValue) return 1;
    if (typeof value === 'string') {
      const found = ctx.host.sheetFromName(value);
      // TASK 124 (measured): SHEETS("foo") -> #VALUE! for an unknown name.
      return found ? ctx.host.sheetCount() : error(ErrorCode.value);
    }
    // TASK 124 (measured): SHEETS(1) / SHEETS(0) -> #N/A (numbers are not valid arguments).
    if (
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value === null ||
      isError(value)
    )
      return error(ErrorCode.na);
    return ctx.host.sheetCount();
  }),
];
