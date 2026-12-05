import { Args, EvalContext } from '../evaluate.ts';
import { Value, ReferenceValue, error, ErrorCode } from '../values.ts';
import { referenceFromArea } from './lookup-reference.ts';
import { matrixOf } from './lookup-compare.ts';

export function indexFunction(args: Args, ctx: EvalContext): Value {
  const raw = args.value(0);
  let row: number;
  let col: number;
  if (raw instanceof ReferenceValue) {
    if (raw.areas.length !== 1) return error(ErrorCode.ref);
    const area = raw.areas[0]!;
    const rowCount = area.r2 - area.r1 + 1;
    const colCount = area.c2 - area.c1 + 1;
    row = args.isMissing(1) ? 0 : Math.trunc(args.number(1));
    const twoDimensional = rowCount > 1 && colCount > 1;
    col = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
    if (!twoDimensional) {
      // Single row/column ranges use the second argument as the offset.
      if (args.isMissing(2)) {
        col = row;
        row = 1;
      }
    } else if (args.isMissing(2)) {
      return error(ErrorCode.ref);
    }
    if (args.count > 3 && Math.trunc(args.number(3)) !== 1)
      return error(ErrorCode.ref);
    if (row < 0 || col < 0) return error(ErrorCode.value);
    if (row === 0 && col === 0) return error(ErrorCode.value);
    if (row > rowCount || col > colCount) return error(ErrorCode.ref);
    if (row === 0) {
      return referenceFromArea({
        sheet: area.sheet,
        r1: area.r1,
        c1: area.c1 + col - 1,
        r2: area.r2,
        c2: area.c1 + col - 1,
      });
    }
    if (col === 0) {
      return referenceFromArea({
        sheet: area.sheet,
        r1: area.r1 + row - 1,
        c1: area.c1,
        r2: area.r1 + row - 1,
        c2: area.c2,
      });
    }
    return referenceFromArea({
      sheet: area.sheet,
      r1: area.r1 + row - 1,
      c1: area.c1 + col - 1,
      r2: area.r1 + row - 1,
      c2: area.c1 + col - 1,
    });
  }
  const table = matrixOf(args, ctx, 0);
  row = args.isMissing(1) ? 0 : Math.trunc(args.number(1));
  col = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
  if (row < 0 || col < 0) return error(ErrorCode.value);
  if (row === 0 && col === 0) return error(ErrorCode.value);
  // TASK 124 (measured): row/col beyond the sheet grid answer #VALUE! (INDEX(0,-1,1e10,0.5)).
  if (row > 1048576 || col > 16384) return error(ErrorCode.value);
  if (args.count > 3 && Math.trunc(args.number(3)) !== 1)
    return error(ErrorCode.ref);
  if (row > table.rowCount || col > table.colCount) return error(ErrorCode.ref);
  if (row === 0) return table.at(0, col - 1);
  if (col === 0)
    return table.rowCount === 1 ? table.at(0, row - 1) : error(ErrorCode.ref);
  return table.at(row - 1, col - 1);
}
