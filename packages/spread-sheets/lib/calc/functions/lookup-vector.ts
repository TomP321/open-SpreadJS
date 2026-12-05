import { Args, EvalContext } from '../evaluate.ts';
import { Value, isError, ScalarValue, error, ErrorCode } from '../values.ts';
import { matrixOf, approximateIndex } from './lookup-compare.ts';

export function lookupVector(args: Args, ctx: EvalContext): Value {
  const lookup = args.scalar(0);
  if (isError(lookup)) return lookup;
  const vector = matrixOf(args, ctx, 1);
  const values: ScalarValue[] = [];
  if (vector.rowCount === 1)
    for (let col = 0; col < vector.colCount; col++)
      values.push(vector.at(0, col));
  else
    for (let row = 0; row < vector.rowCount; row++)
      values.push(vector.at(row, 0));
  const found = approximateIndex(values, lookup, 'ascending');
  if (found < 0) return error(ErrorCode.na);
  if (args.count < 3) return values[found]!;
  const result = matrixOf(args, ctx, 2);
  if (result.rowCount === 1 && result.colCount > 1) return result.at(0, found);
  if (result.colCount === 1 && result.rowCount > 1) return result.at(found, 0);
  return result.at(0, found);
}
