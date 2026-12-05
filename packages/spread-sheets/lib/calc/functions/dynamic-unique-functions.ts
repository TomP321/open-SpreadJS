import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { ScalarValue, CalcArray } from '../values.ts';

export const DYNAMIC_UNIQUE_FUNCTIONS: DefinedFunction[] = [
  define('UNIQUE', 1, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const byColumn = args.isMissing(1) ? false : args.boolean(1);
    const exactlyOnce = args.isMissing(2) ? false : args.boolean(2);
    if (byColumn) {
      const columns: ScalarValue[][] = [];
      for (let col = 0; col < array.colCount; col++)
        columns.push(
          Array.from({ length: array.rowCount }, (_, row) =>
            array.at(row, col),
          ),
        );
      const counts = new Map<string, number>();
      for (const column of columns) {
        const key = JSON.stringify(column);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      const selected = columns.filter((column) => {
        const count = counts.get(JSON.stringify(column))!;
        return exactlyOnce ? count === 1 : true;
      });
      const unique: ScalarValue[][] = selected;
      const seen = new Set<string>();
      const result: ScalarValue[][] = [];
      for (const column of unique) {
        const key = JSON.stringify(column);
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(column);
      }
      const rows: ScalarValue[][] = Array.from(
        { length: array.rowCount },
        () => [],
      );
      for (const column of result)
        for (let row = 0; row < array.rowCount; row++)
          rows[row]!.push(column[row]!);
      return new CalcArray(rows);
    }
    const rows: ScalarValue[][] = [];
    for (let row = 0; row < array.rowCount; row++) {
      const line: ScalarValue[] = [];
      for (let col = 0; col < array.colCount; col++)
        line.push(array.at(row, col));
      rows.push(line);
    }
    const counts = new Map<string, number>();
    for (const line of rows) {
      const key = JSON.stringify(line);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const seen = new Set<string>();
    const result: ScalarValue[][] = [];
    for (const line of rows) {
      const key = JSON.stringify(line);
      if (seen.has(key)) continue;
      seen.add(key);
      if (exactlyOnce && counts.get(key) !== 1) continue;
      result.push(line);
    }
    return new CalcArray(result);
  }),
];
