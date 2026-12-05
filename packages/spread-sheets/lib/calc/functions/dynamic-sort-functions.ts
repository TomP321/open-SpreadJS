import { CalcArray, ScalarValue } from '../values.ts';
import { lookupCompare } from './lookup.ts';
import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';

function sortArray(
  array: CalcArray,
  index: number,
  order: number,
  byColumn: boolean,
): CalcArray {
  const rows = array.rowCount;
  const cols = array.colCount;
  if (byColumn) {
    const columns = Array.from({ length: cols }, (_, col) =>
      Array.from({ length: rows }, (_, row) => array.at(row, col)),
    );
    columns.sort((a, b) => {
      const left = a[Math.min(index, rows) - 1] ?? null;
      const right = b[Math.min(index, rows) - 1] ?? null;
      return lookupCompare(left, right) * (order < 0 ? -1 : 1);
    });
    const result: ScalarValue[][] = Array.from({ length: rows }, () => []);
    for (let col = 0; col < cols; col++)
      for (let row = 0; row < rows; row++)
        result[row]!.push(columns[col]![row]!);
    return new CalcArray(result);
  }
  const lines: ScalarValue[][] = [];
  for (let row = 0; row < rows; row++) {
    const line: ScalarValue[] = [];
    for (let col = 0; col < cols; col++) line.push(array.at(row, col));
    lines.push(line);
  }
  lines.sort((a, b) => {
    const left = a[Math.min(index, cols) - 1] ?? null;
    const right = b[Math.min(index, cols) - 1] ?? null;
    return lookupCompare(left, right) * (order < 0 ? -1 : 1);
  });
  return new CalcArray(lines);
}

export const DYNAMIC_SORT_FUNCTIONS: DefinedFunction[] = [
  define('SORT', 1, 4, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const index = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    const order = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
    const byColumn = args.isMissing(3) ? false : args.boolean(3);
    return sortArray(array, index, order, byColumn);
  }),
  define('SORTBY', 2, 253, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const lines: ScalarValue[][] = [];
    for (let row = 0; row < array.rowCount; row++) {
      const line: ScalarValue[] = [];
      for (let col = 0; col < array.colCount; col++)
        line.push(array.at(row, col));
      lines.push(line);
    }
    const keys: { values: ScalarValue[]; order: number }[] = [];
    for (let index = 1; index < args.count; index += 2) {
      const by = arrayOf(args, ctx, index);
      const values: ScalarValue[] = [];
      for (let row = 0; row < by.rowCount; row++) values.push(by.at(row, 0));
      keys.push({
        values,
        order: args.isMissing(index + 1)
          ? 1
          : Math.trunc(args.number(index + 1)),
      });
    }
    lines.sort((a, b) => {
      const rowA = lines.indexOf(a);
      const rowB = lines.indexOf(b);
      for (const key of keys) {
        const comparison = lookupCompare(
          key.values[rowA] ?? null,
          key.values[rowB] ?? null,
        );
        if (comparison) return comparison * (key.order < 0 ? -1 : 1);
      }
      return 0;
    });
    return new CalcArray(lines);
  }),
];
