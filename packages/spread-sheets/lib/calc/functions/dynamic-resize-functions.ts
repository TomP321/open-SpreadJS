import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { error, ErrorCode, ScalarValue, CalcArray } from '../values.ts';

export const DYNAMIC_RESIZE_FUNCTIONS: DefinedFunction[] = [
  define('EXPAND', 2, 4, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const rows = Math.trunc(args.number(1));
    const cols = args.isMissing(2)
      ? array.colCount
      : Math.trunc(args.number(2));
    if (rows < array.rowCount || cols < array.colCount)
      return error(ErrorCode.value);
    const pad = args.isMissing(3) ? error(ErrorCode.na) : args.scalar(3);
    const result: ScalarValue[][] = [];
    for (let row = 0; row < rows; row++) {
      const line: ScalarValue[] = [];
      for (let col = 0; col < cols; col++)
        line.push(
          row < array.rowCount && col < array.colCount
            ? array.at(row, col)
            : pad,
        );
      result.push(line);
    }
    return new CalcArray(result);
  }),
  define('CHOOSECOLS', 2, 253, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const indices: number[] = [];
    for (let index = 1; index < args.count; index++) {
      const value = Math.trunc(args.number(index));
      if (value === 0) return error(ErrorCode.value);
      indices.push(value > 0 ? value - 1 : array.colCount + value);
    }
    const result: ScalarValue[][] = Array.from(
      { length: array.rowCount },
      () => [],
    );
    for (const col of indices) {
      if (col < 0 || col >= array.colCount) return error(ErrorCode.value);
      for (let row = 0; row < array.rowCount; row++)
        result[row]!.push(array.at(row, col));
    }
    return new CalcArray(result);
  }),
  define('CHOOSEROWS', 2, 253, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const result: ScalarValue[][] = [];
    for (let index = 1; index < args.count; index++) {
      const value = Math.trunc(args.number(index));
      if (value === 0) return error(ErrorCode.value);
      const row = value > 0 ? value - 1 : array.rowCount + value;
      if (row < 0 || row >= array.rowCount) return error(ErrorCode.value);
      const line: ScalarValue[] = [];
      for (let col = 0; col < array.colCount; col++)
        line.push(array.at(row, col));
      result.push(line);
    }
    return new CalcArray(result);
  }),
];
