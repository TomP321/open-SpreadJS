import { Range } from '../primitives.ts';
export function sparklineRange(input: Range | string): {
  range: Range;
  sheetName: string | null;
} {
  if (typeof input !== 'string')
    return {
      range: new Range(input.row, input.col, input.rowCount, input.colCount),
      sheetName: null,
    };
  const match =
    /^(?:(?:'((?:[^']|'')+)'|([^!]+))!)?\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/i.exec(
      input,
    );
  if (!match) throw new Error('Invalid sparkline data reference');
  const col = (letters: string) =>
    [...letters.toUpperCase()].reduce(
      (n, c) => n * 26 + c.charCodeAt(0) - 64,
      0,
    ) - 1;
  const r1 = Number(match[4]) - 1,
    c1 = col(match[3]),
    r2 = Number(match[6] ?? match[4]) - 1,
    c2 = col(match[5] ?? match[3]);
  return {
    range: new Range(
      Math.min(r1, r2),
      Math.min(c1, c2),
      Math.abs(r2 - r1) + 1,
      Math.abs(c2 - c1) + 1,
    ),
    sheetName: (match[1] ?? match[2])?.replaceAll("''", "'") ?? null,
  };
}
