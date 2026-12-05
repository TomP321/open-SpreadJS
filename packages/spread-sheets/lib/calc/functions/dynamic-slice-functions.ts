import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf, truthy } from './dynamic-coercion.ts';
import {
  error,
  ErrorCode,
  ScalarValue,
  isError,
  CalcArray,
} from '../values.ts';

export const DYNAMIC_SLICE_FUNCTIONS: DefinedFunction[] = [
  define('FILTER', 2, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const include = arrayOf(args, ctx, 1);
    const empty = () =>
      args.isMissing(2) ? error(ErrorCode.calc) : args.value(2);
    const rows: ScalarValue[][] = [];
    if (include.colCount === 1) {
      for (let row = 0; row < array.rowCount; row++) {
        const flag = include.at(row, 0);
        if (isError(flag)) return flag;
        if (truthy(flag)) {
          const line: ScalarValue[] = [];
          for (let col = 0; col < array.colCount; col++)
            line.push(array.at(row, col));
          rows.push(line);
        }
      }
    } else {
      for (let col = 0; col < array.colCount; col++) {
        const flag = include.at(0, col);
        if (isError(flag)) return flag;
        if (!truthy(flag)) continue;
      }
      const selectedColumns: number[] = [];
      for (let col = 0; col < array.colCount; col++) {
        const flag = include.at(0, col);
        if (isError(flag)) return flag;
        if (truthy(flag)) selectedColumns.push(col);
      }
      for (let row = 0; row < array.rowCount; row++) {
        const line: ScalarValue[] = [];
        for (const col of selectedColumns) line.push(array.at(row, col));
        rows.push(line);
      }
    }
    if (!rows.length) return empty();
    return new CalcArray(rows);
  }),
  define('TAKE', 2, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const rows = Math.trunc(args.number(1));
    const cols = args.isMissing(2)
      ? array.colCount
      : Math.trunc(args.number(2));
    const takeRows =
      rows >= 0
        ? Math.min(rows, array.rowCount)
        : Math.min(-rows, array.rowCount);
    const takeCols =
      cols >= 0
        ? Math.min(cols, array.colCount)
        : Math.min(-cols, array.colCount);
    if (!takeRows || !takeCols) return error(ErrorCode.calc);
    const rowStart = rows >= 0 ? 0 : array.rowCount - takeRows;
    const colStart = cols >= 0 ? 0 : array.colCount - takeCols;
    const result: ScalarValue[][] = [];
    for (let row = 0; row < takeRows; row++) {
      const line: ScalarValue[] = [];
      for (let col = 0; col < takeCols; col++)
        line.push(array.at(rowStart + row, colStart + col));
      result.push(line);
    }
    void cols;
    return new CalcArray(result);
  }),
  define('DROP', 2, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const rows = Math.trunc(args.number(1));
    const cols = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
    const dropRows = Math.min(Math.abs(rows), array.rowCount);
    const dropCols = Math.min(Math.abs(cols), array.colCount);
    const rowStart = rows >= 0 ? dropRows : 0;
    const rowEnd = rows >= 0 ? array.rowCount : array.rowCount - dropRows;
    const colStart = cols >= 0 ? dropCols : 0;
    const colEnd = cols >= 0 ? array.colCount : array.colCount - dropCols;
    if (rowStart >= rowEnd || colStart >= colEnd) return error(ErrorCode.calc);
    const result: ScalarValue[][] = [];
    for (let row = rowStart; row < rowEnd; row++) {
      const line: ScalarValue[] = [];
      for (let col = colStart; col < colEnd; col++)
        line.push(array.at(row, col));
      result.push(line);
    }
    return new CalcArray(result);
  }),
];
