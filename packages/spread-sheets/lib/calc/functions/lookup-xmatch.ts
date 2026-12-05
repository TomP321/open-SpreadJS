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
import { matrixOf, exactMatch, approximateIndex } from './lookup-compare.ts';
import { wildcardToRegExp } from './common.ts';

export function xmatchFunction(args: Args, ctx: EvalContext): Value {
  const lookup = args.scalar(0);
  if (isError(lookup)) return lookup;
  // TASK 124 (measured): a 2-D lookup_array answers #VALUE! (XMATCH(1,B1:C3) -> #VALUE!).
  const rawArray = args.value(1);
  if (
    (rawArray instanceof ReferenceValue &&
      rawArray.areas.some((a) => a.r2 > a.r1 && a.c2 > a.c1)) ||
    (rawArray instanceof CalcArray &&
      rawArray.rowCount > 1 &&
      rawArray.colCount > 1)
  )
    return error(ErrorCode.value);
  const table = matrixOf(args, ctx, 1);
  const values: ScalarValue[] = [];
  if (table.rowCount === 1)
    for (let col = 0; col < table.colCount; col++)
      values.push(table.at(0, col));
  else
    for (let row = 0; row < table.rowCount; row++)
      values.push(table.at(row, 0));
  const matchMode = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
  // TASK 124 (measured): an invalid match mode answers #N/A (XMATCH(1,2,3) -> #N/A).
  if (matchMode !== -1 && matchMode !== 0 && matchMode !== 1 && matchMode !== 2)
    return error(ErrorCode.na);
  const searchMode = args.isMissing(3) ? 1 : Math.trunc(args.number(3));
  let index = -1;
  switch (matchMode) {
    case 0: {
      if (searchMode === -1) {
        for (let position = values.length - 1; position >= 0; position--)
          if (exactMatch(values[position]!, lookup, false)) {
            index = position;
            break;
          }
      } else {
        for (let position = 0; position < values.length; position++)
          if (exactMatch(values[position]!, lookup, false)) {
            index = position;
            break;
          }
      }
      break;
    }
    case 2: {
      for (let position = 0; position < values.length; position++) {
        const candidate = values[position]!;
        if (
          typeof candidate === 'string' &&
          typeof lookup === 'string' &&
          wildcardToRegExp(lookup).test(candidate)
        ) {
          index = position;
          break;
        }
      }
      break;
    }
    case -1:
      index = approximateIndex(values, lookup, 'next-smaller');
      break;
    default:
      index = approximateIndex(values, lookup, 'next-larger');
  }
  return index < 0 ? error(ErrorCode.na) : index + 1;
}
