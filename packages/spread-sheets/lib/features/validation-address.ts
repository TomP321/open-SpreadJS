import { Range } from '../primitives.ts';
import { columnLabel } from '../calc/parser.ts';

export function rangeToAddress(range: Range): string {
  const start =
    range.row < 0 ? '' : `${columnLabel(range.col)}${range.row + 1}`;
  if (range.rowCount <= 1 && range.colCount <= 1) return start;
  const end = `${columnLabel(range.col + range.colCount - 1)}${range.row + range.rowCount}`;
  return `${start}:${end}`;
}
export function addressToRange(address: string): Range {
  const text = String(address ?? '').replace(/\$/g, '');
  const [start, end = start] = text.split(':');
  const parse = (part?: string): [number, number] => {
    const match = /^([A-Za-z]+)(\d+)$/.exec(part ?? '');
    if (!match) return [0, 0];
    let col = 0;
    for (const ch of match[1]!.toUpperCase())
      col = col * 26 + ch.charCodeAt(0) - 64;
    return [Number(match[2]) - 1, col - 1];
  };
  const [r1, c1] = parse(start);
  const [r2, c2] = parse(end);
  return new Range(
    Math.min(r1, r2),
    Math.min(c1, c2),
    Math.abs(r2 - r1) + 1,
    Math.abs(c2 - c1) + 1,
  );
}
