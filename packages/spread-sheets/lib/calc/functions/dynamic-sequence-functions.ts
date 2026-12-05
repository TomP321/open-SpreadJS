import { define, type DefinedFunction } from './common.ts';
import { gate } from './dynamic-coercion.ts';
import {
  error,
  ErrorCode,
  ScalarValue,
  normalizeNumber,
  CalcArray,
} from '../values.ts';

export const DYNAMIC_SEQUENCE_FUNCTIONS: DefinedFunction[] = [
  define('SEQUENCE', 1, 4, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const rows = Math.trunc(args.number(0));
    const cols = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    const start = args.isMissing(2) ? 1 : args.number(2);
    const step = args.isMissing(3) ? 1 : args.number(3);
    if (rows < 1 || cols < 1) return error(ErrorCode.value);
    if (rows * cols > 1_048_576) return error(ErrorCode.num);
    const result: ScalarValue[][] = [];
    let value = start;
    for (let row = 0; row < rows; row++) {
      const line: ScalarValue[] = [];
      for (let col = 0; col < cols; col++) {
        line.push(normalizeNumber(value));
        value += step;
      }
      result.push(line);
    }
    return new CalcArray(result);
  }),
];
