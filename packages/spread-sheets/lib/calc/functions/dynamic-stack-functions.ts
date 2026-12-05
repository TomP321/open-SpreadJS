import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { ScalarValue, CalcArray, error, ErrorCode } from '../values.ts';

export const DYNAMIC_STACK_FUNCTIONS: DefinedFunction[] = [
  define('VSTACK', 1, 253, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const rows: ScalarValue[][] = [];
    let width = 0;
    const arrays: CalcArray[] = [];
    for (let index = 0; index < args.count; index++) {
      const array = arrayOf(args, ctx, index);
      arrays.push(array);
      width = Math.max(width, array.colCount);
    }
    for (const array of arrays)
      for (let row = 0; row < array.rowCount; row++) {
        const line: ScalarValue[] = [];
        for (let col = 0; col < width; col++)
          line.push(
            col < array.colCount ? array.at(row, col) : error(ErrorCode.na),
          );
        rows.push(line);
      }
    return new CalcArray(rows);
  }),
  define('HSTACK', 1, 253, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const arrays: CalcArray[] = [];
    let height = 0;
    for (let index = 0; index < args.count; index++) {
      const array = arrayOf(args, ctx, index);
      arrays.push(array);
      height = Math.max(height, array.rowCount);
    }
    const rows: ScalarValue[][] = Array.from({ length: height }, () => []);
    for (const array of arrays)
      for (let row = 0; row < height; row++)
        for (let col = 0; col < array.colCount; col++)
          rows[row]!.push(
            row < array.rowCount ? array.at(row, col) : error(ErrorCode.na),
          );
    return new CalcArray(rows);
  }),
];
