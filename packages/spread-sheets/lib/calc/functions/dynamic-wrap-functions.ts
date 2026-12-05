import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { error, ErrorCode, ScalarValue, CalcArray } from '../values.ts';

export const DYNAMIC_WRAP_FUNCTIONS: DefinedFunction[] = [
  define('WRAPROWS', 2, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const count = Math.trunc(args.number(1));
    if (count < 1) return error(ErrorCode.num);
    const values: ScalarValue[] = [];
    for (let row = 0; row < array.rowCount; row++)
      for (let col = 0; col < array.colCount; col++)
        values.push(array.at(row, col));
    const pad = args.isMissing(2) ? error(ErrorCode.na) : args.scalar(2);
    const rows: ScalarValue[][] = [];
    for (let index = 0; index < values.length; index += count) {
      const line: ScalarValue[] = [];
      for (let offset = 0; offset < count; offset++)
        line.push(values[index + offset] ?? pad);
      rows.push(line);
    }
    return new CalcArray(rows);
  }),
  define('WRAPCOLS', 2, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const count = Math.trunc(args.number(1));
    if (count < 1) return error(ErrorCode.num);
    const values: ScalarValue[] = [];
    for (let col = 0; col < array.colCount; col++)
      for (let row = 0; row < array.rowCount; row++)
        values.push(array.at(row, col));
    const pad = args.isMissing(2) ? error(ErrorCode.na) : args.scalar(2);
    const columns: ScalarValue[][] = [];
    for (let index = 0; index < values.length; index += count) {
      const column: ScalarValue[] = [];
      for (let offset = 0; offset < count; offset++)
        column.push(values[index + offset] ?? pad);
      columns.push(column);
    }
    const rows: ScalarValue[][] = Array.from({ length: count }, () => []);
    for (const column of columns)
      for (let row = 0; row < count; row++) rows[row]!.push(column[row]!);
    return new CalcArray(rows);
  }),
];
