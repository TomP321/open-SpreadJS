import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  isError,
  ReferenceValue,
  CalcArray,
  error,
  ErrorCode,
  ScalarValue,
} from '../values.ts';
import { matrixOf, approximateIndex, exactMatch } from './lookup-compare.ts';

export function hlookupValue(args: Args, ctx: EvalContext): Value {
  const lookup = args.scalar(0);
  if (isError(lookup)) return lookup;
  // TASK 124 (measured): table_array must be a reference or array (HLOOKUP(1,2,3) -> #VALUE!).
  const rawTable = args.value(1);
  if (!(rawTable instanceof ReferenceValue) && !(rawTable instanceof CalcArray))
    return error(ErrorCode.value);
  const table = matrixOf(args, ctx, 1);
  const rowCount = table.rowCount;
  const colCount = table.colCount;
  if (!rowCount || !colCount) return error(ErrorCode.na);
  const rowIndexValue = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
  if (rowIndexValue < 1) return error(ErrorCode.value);
  const approximate = args.isMissing(3) ? true : args.boolean(3);
  const firstRow: ScalarValue[] = [];
  for (let col = 0; col < colCount; col++) firstRow.push(table.at(0, col));
  let found = -1;
  if (approximate) found = approximateIndex(firstRow, lookup, 'ascending');
  else {
    for (let col = 0; col < colCount; col++) {
      if (exactMatch(firstRow[col]!, lookup, true)) {
        found = col;
        break;
      }
    }
  }
  if (found < 0) return error(ErrorCode.na);
  if (rowIndexValue > rowCount) return error(ErrorCode.ref);
  return table.at(rowIndexValue - 1, found);
}
