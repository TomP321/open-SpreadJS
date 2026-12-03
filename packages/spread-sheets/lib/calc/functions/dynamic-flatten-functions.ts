import { define, type DefinedFunction } from './common.ts';
import { gate, arrayOf } from './dynamic-coercion.ts';
import { ScalarValue, isError, CalcArray } from '../values.ts';

export const DYNAMIC_FLATTEN_FUNCTIONS: DefinedFunction[] = [
  define('TOCOL', 1, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const ignore = args.isMissing(1) ? 0 : Math.trunc(args.number(1));
    const byColumn = args.isMissing(2) ? false : args.boolean(2);
    const values: ScalarValue[] = [];
    const push = (value: ScalarValue) => {
      if (ignore === 1 && value === null) return;
      if (ignore === 2 && isError(value)) return;
      if (ignore === 3 && (value === null || isError(value))) return;
      values.push(value);
    };
    if (byColumn) {
      for (let col = 0; col < array.colCount; col++)
        for (let row = 0; row < array.rowCount; row++) push(array.at(row, col));
    } else {
      for (let row = 0; row < array.rowCount; row++)
        for (let col = 0; col < array.colCount; col++) push(array.at(row, col));
    }
    return new CalcArray(values.map((value) => [value]));
  }),
  define('TOROW', 1, 3, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const array = arrayOf(args, ctx, 0);
    const ignore = args.isMissing(1) ? 0 : Math.trunc(args.number(1));
    const byColumn = args.isMissing(2) ? false : args.boolean(2);
    const values: ScalarValue[] = [];
    const push = (value: ScalarValue) => {
      if (ignore === 1 && value === null) return;
      if (ignore === 2 && isError(value)) return;
      if (ignore === 3 && (value === null || isError(value))) return;
      values.push(value);
    };
    if (byColumn) {
      for (let col = 0; col < array.colCount; col++)
        for (let row = 0; row < array.rowCount; row++) push(array.at(row, col));
    } else {
      for (let row = 0; row < array.rowCount; row++)
        for (let col = 0; col < array.colCount; col++) push(array.at(row, col));
    }
    return new CalcArray([values]);
  }),
];
