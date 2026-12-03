import { Args, EvalContext } from '../evaluate.ts';
import { LambdaValue, Value, isLambda, error, ErrorCode, CalcArray, ScalarValue, isError, isArray } from '../values.ts';
import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';

export function mapLambda(
  args: Args,
  ctx: EvalContext,
  lambda: LambdaValue,
  values: Value[],
): Value {
  try {
    return args.evaluatorRef().invokeLambdaValues(lambda, values, ctx);
  } catch (thrown) {
    if (thrown instanceof Error) {
      const value = (thrown as { value?: Value }).value;
      if (value !== undefined) return value;
    }
    throw thrown;
  }
}

export const DYNAMIC_MAP_FUNCTIONS: DefinedFunction[] = [
  define('ISOMITTED', 1, 1, (args) => args.isMissing(0)),
  define(
    'MAP',
    2,
    255,
    (args, ctx) => {
      const blocked = gate(ctx);
      if (blocked) return blocked;
      const lambda = args.value(args.count - 1);
      if (!isLambda(lambda)) return error(ErrorCode.value);
      const arrays: CalcArray[] = [];
      for (let index = 0; index < args.count - 1; index++) arrays.push(arrayOf(args, ctx, index));
      const rows = Math.max(...arrays.map((array) => array.rowCount));
      const cols = Math.max(...arrays.map((array) => array.colCount));
      const result: ScalarValue[][] = [];
      for (let row = 0; row < rows; row++) {
        const line: ScalarValue[] = [];
        for (let col = 0; col < cols; col++) {
          const values: Value[] = arrays.map((array) => array.at(row, col));
          const value = mapLambda(args, ctx, lambda, values);
          line.push(isError(value) ? value : isArray(value) ? value.at(0, 0) : (value as ScalarValue));
        }
        result.push(line);
      }
      return new CalcArray(result);
    },
    { lazy: true },
  ),
];
