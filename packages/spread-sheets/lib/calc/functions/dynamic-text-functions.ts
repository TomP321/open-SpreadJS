import { define, type DefinedFunction } from './common.ts';
import { gate } from './dynamic-coercion.ts';
import { error, ErrorCode, ScalarValue, CalcArray } from '../values.ts';

export const DYNAMIC_TEXT_FUNCTIONS: DefinedFunction[] = [
  define('TEXTSPLIT', 2, 6, (args, ctx) => {
    const blocked = gate(ctx);
    if (blocked) return blocked;
    const text = args.text(0);
    const colDelimiter = args.isMissing(1) ? '' : args.text(1);
    const rowDelimiter = args.isMissing(2) ? '' : args.text(2);
    const ignoreEmpty = args.isMissing(3) ? false : args.boolean(3);
    const pad = args.isMissing(5) ? error(ErrorCode.na) : args.scalar(5);
    const rows = rowDelimiter ? text.split(rowDelimiter) : [text];
    const matrix: ScalarValue[][] = [];
    let width = 0;
    for (const line of rows) {
      const cells = colDelimiter ? line.split(colDelimiter) : [line];
      const filtered = ignoreEmpty
        ? cells.filter((cell) => cell !== '')
        : cells;
      width = Math.max(width, filtered.length);
      matrix.push(filtered);
    }
    for (const line of matrix) while (line.length < width) line.push(pad);
    return new CalcArray(matrix);
  }),
];
