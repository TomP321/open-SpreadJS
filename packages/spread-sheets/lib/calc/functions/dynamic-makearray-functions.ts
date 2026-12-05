import { define, type DefinedFunction } from './common.ts';
import { gate } from './dynamic-coercion.ts';
import {
  isLambda,
  error,
  ErrorCode,
  Value,
  isError,
  isArray,
  CalcArray,
} from '../values.ts';
import { mapLambda } from './dynamic-map-functions.ts';

export const DYNAMIC_MAKEARRAY_FUNCTIONS: DefinedFunction[] = [
  define(
    'MAKEARRAY',
    3,
    3,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const rows = Math.trunc(args.number(0));
      const cols = Math.trunc(args.number(1));
      const lambda = args.value(2);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      if (rows < 1 || cols < 1) return error(ErrorCode.value);
      const result: Value[][] = [];
      for (let row = 0; row < rows; row++) {
        const line: Value[] = [];
        for (let col = 0; col < cols; col++) {
          const value = mapLambda(args, ctx, lambda, [row + 1, col + 1]);
          if (isError(value)) line.push(value);
          else if (isArray(value)) line.push(value.at(0, 0));
          else line.push(value);
        }
        result.push(line);
      }
      return new CalcArray(result);
    },
    { lazy: true },
  ),
];
