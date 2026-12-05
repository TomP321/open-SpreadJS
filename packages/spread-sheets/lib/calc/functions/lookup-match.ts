import { Args, EvalContext } from '../evaluate.ts';
import { Value, isError, error, ErrorCode, ScalarValue } from '../values.ts';
import {
  matrixOf,
  exactMatch,
  approximateIndex,
  lookupCompare,
} from './lookup-compare.ts';

export function matchFunction(args: Args, ctx: EvalContext): Value {
  const lookup = args.scalar(0);
  if (isError(lookup)) return lookup;
  const table = matrixOf(args, ctx, 1);
  if (table.rowCount > 1 && table.colCount > 1) return error(ErrorCode.na);
  const values: ScalarValue[] = [];
  if (table.rowCount === 1)
    for (let col = 0; col < table.colCount; col++)
      values.push(table.at(0, col));
  else
    for (let row = 0; row < table.rowCount; row++)
      values.push(table.at(row, 0));
  const matchType = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
  // TASK 124 (measured): a match type outside -1/0/1 answers #N/A (MATCH(0,-1,1e10) and
  // MATCH(1,2,3) -> #N/A); approximate modes reject text operands (MATCH("foo","bar") -> #VALUE!).
  if (matchType !== -1 && matchType !== 0 && matchType !== 1)
    return error(ErrorCode.na);
  if (matchType === 0) {
    for (let index = 0; index < values.length; index++) {
      if (exactMatch(values[index]!, lookup, true)) return index + 1;
    }
    return error(ErrorCode.na);
  }
  if (matchType > 0) {
    if (typeof lookup === 'string' || typeof lookup === 'boolean')
      return error(ErrorCode.value);
    for (const value of values)
      if (typeof value === 'string' || typeof value === 'boolean')
        return error(ErrorCode.value);
    const found = approximateIndex(values, lookup, 'ascending');
    return found < 0 ? error(ErrorCode.na) : found + 1;
  }
  for (let index = 1; index < values.length; index++) {
    if (lookupCompare(values[index - 1]!, values[index]!) < 0)
      return error(ErrorCode.na);
  }
  const found = approximateIndex(values, lookup, 'descending');
  return found < 0 ? error(ErrorCode.na) : found + 1;
}
