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

export function xlookupFunction(args: Args, ctx: EvalContext): Value {
  const lookup = args.scalar(0);
  if (isError(lookup)) return lookup;
  // TASK 124 (measured): XLOOKUP requires reference/array operands (XLOOKUP(1,2,3) -> #VALUE!).
  for (const index of [1, 2]) {
    const value = args.value(index);
    if (!(value instanceof ReferenceValue) && !(value instanceof CalcArray))
      return error(ErrorCode.value);
  }
  const lookupArray = matrixOf(args, ctx, 1);
  const returnArray = matrixOf(args, ctx, 2);
  const matchMode = args.isMissing(4) ? 0 : Math.trunc(args.number(4));
  const searchMode = args.isMissing(5) ? 1 : Math.trunc(args.number(5));
  const lookupValues: ScalarValue[] = [];
  const singleRow = lookupArray.rowCount === 1;
  if (singleRow)
    for (let col = 0; col < lookupArray.colCount; col++)
      lookupValues.push(lookupArray.at(0, col));
  else
    for (let row = 0; row < lookupArray.rowCount; row++)
      lookupValues.push(lookupArray.at(row, 0));
  let index = -1;
  switch (matchMode) {
    case 0: {
      if (searchMode === -1) {
        for (let position = lookupValues.length - 1; position >= 0; position--)
          if (exactMatch(lookupValues[position]!, lookup, false)) {
            index = position;
            break;
          }
      } else {
        for (let position = 0; position < lookupValues.length; position++)
          if (exactMatch(lookupValues[position]!, lookup, false)) {
            index = position;
            break;
          }
      }
      break;
    }
    case 2: {
      for (let position = 0; position < lookupValues.length; position++) {
        const candidate = lookupValues[position]!;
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
      index = approximateIndex(lookupValues, lookup, 'next-smaller');
      break;
    case 1:
      index = approximateIndex(lookupValues, lookup, 'next-larger');
      // approximateIndex picks the smallest >= lookup; that is "next larger".
      break;
  }
  if (index < 0) {
    if (!args.isMissing(3)) return args.value(3);
    return error(ErrorCode.na);
  }
  if (singleRow && returnArray.rowCount > 1) {
    const values: ScalarValue[][] = [];
    for (let row = 0; row < returnArray.rowCount; row++)
      values.push([returnArray.at(row, index)]);
    return new CalcArray(values);
  }
  if (!singleRow && returnArray.colCount > 1) {
    const values: ScalarValue[][] = [];
    const row: ScalarValue[] = [];
    for (let col = 0; col < returnArray.colCount; col++)
      row.push(returnArray.at(index, col));
    values.push(row);
    return new CalcArray(values);
  }
  if (singleRow) return returnArray.at(0, index);
  return returnArray.at(index, 0);
}
