import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { isLambda, error, ErrorCode, ScalarValue, CalcArray, isError, isArray } from '../values.ts';
import { mapLambda } from './dynamic-map-functions.ts';

export const DYNAMIC_AXIS_FUNCTIONS: DefinedFunction[] = [
  define(
    'BYROW',
    1,
    2,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const array = arrayOf(args, ctx, 0);
      const lambda = args.value(1);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      const result: ScalarValue[][] = [];
      for (let row = 0; row < array.rowCount; row++) {
        const line: ScalarValue[] = [];
        for (let col = 0; col < array.colCount; col++) line.push(array.at(row, col));
        const value = mapLambda(args, ctx, lambda, [new CalcArray([line])]);
        result.push([isError(value) ? value : isArray(value) ? value.at(0, 0) : (value as ScalarValue)]);
      }
      return new CalcArray(result);
    },
    { lazy: true },
  ),
  define(
    'BYCOL',
    1,
    2,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const array = arrayOf(args, ctx, 0);
      const lambda = args.value(1);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      const line: ScalarValue[] = [];
      for (let col = 0; col < array.colCount; col++) {
        const column: ScalarValue[] = [];
        for (let row = 0; row < array.rowCount; row++) column.push(array.at(row, col));
        const value = mapLambda(args, ctx, lambda, [new CalcArray(column.map((item) => [item]))]);
        line.push(isError(value) ? value : isArray(value) ? value.at(0, 0) : (value as ScalarValue));
      }
      return new CalcArray([line]);
    },
    { lazy: true },
  ),
];
