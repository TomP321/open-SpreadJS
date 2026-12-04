import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { isLambda, error, ErrorCode, Value, ScalarValue, isError, CalcArray } from '../values.ts';
import { mapLambda } from './dynamic-map-functions.ts';

export const DYNAMIC_FOLD_FUNCTIONS: DefinedFunction[] = [
  define(
    'REDUCE',
    3,
    3,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const initial = args.value(0);
      const array = arrayOf(args, ctx, 1);
      const lambda = args.value(2);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      let accumulator: Value = initial;
      for (let row = 0; row < array.rowCount; row++)
        for (let col = 0; col < array.colCount; col++)
          accumulator = mapLambda(args, ctx, lambda, [accumulator, array.at(row, col)]);
      return accumulator;
    },
    { lazy: true },
  ),
  define(
    'SCAN',
    3,
    3,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const initial = args.value(0);
      const array = arrayOf(args, ctx, 1);
      const lambda = args.value(2);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      let accumulator: Value = initial;
      const result: ScalarValue[][] = [];
      for (let row = 0; row < array.rowCount; row++) {
        const line: ScalarValue[] = [];
        for (let col = 0; col < array.colCount; col++) {
          accumulator = mapLambda(args, ctx, lambda, [accumulator, array.at(row, col)]);
          line.push(isError(accumulator) ? accumulator : (accumulator as ScalarValue));
        }
        result.push(line);
      }
      return new CalcArray(result);
    },
    { lazy: true },
  ),
];
