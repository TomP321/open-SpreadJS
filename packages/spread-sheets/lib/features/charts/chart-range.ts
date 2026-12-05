import { parseRanges } from './refs.ts';

export function unionRange(
  formulas: unknown[],
): { row: number; col: number; rowCount: number; colCount: number } | null {
  const rects = formulas.flatMap((f) => parseRanges(f));
  if (!rects.length) return null;
  const top = Math.min(...rects.map((r) => r.row));
  const left = Math.min(...rects.map((r) => r.col));
  const bottom = Math.max(...rects.map((r) => r.row + r.rowCount - 1));
  const right = Math.max(...rects.map((r) => r.col + r.colCount - 1));
  return {
    row: top,
    col: left,
    rowCount: bottom - top + 1,
    colCount: right - left + 1,
  };
}

export function colLetters(index: number): string {
  let value = index + 1;
  let out = '';
  while (value > 0) {
    const mod = (value - 1) % 26;
    out = String.fromCharCode(65 + mod) + out;
    value = Math.floor((value - 1) / 26);
  }
  return out;
}
