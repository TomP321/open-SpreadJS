import type { PrintInfo } from '../core-internals.ts';

export function addressFrom(
  pi: PrintInfo,
  which: 'row' | 'column',
  start: number,
  end: number,
): string {
  if (start < 0 || end < 0)
    return start === -1 && end === -3 ? '$1:$1048576' : '';
  if (which === 'row') return `$${start + 1}:$${end + 1}`;
  const letters = (index: number): string => {
    let out = '',
      n = index;
    for (; n >= 0; n = Math.floor(n / 26) - 1)
      out = String.fromCharCode(65 + (n % 26)) + out;
    return out;
  };
  return `$${letters(start)}:$${letters(end)}`;
}

/** Parse `$B$2:$D$4` (optionally sheet-qualified or without `$`) to indices. */
export function parseRangeAddress(
  text: string,
): { row1: number; col1: number; row2: number; col2: number } | null {
  const rest = String(text ?? '')
    .trim()
    .replace(/^[^!]*!/, '');
  if (!rest) return null;
  const match =
    /^\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?$/.exec(rest);
  if (!match) return null;
  const colIndex = (letters: string): number => {
    let index = 0;
    for (const char of letters.toUpperCase())
      index = index * 26 + char.charCodeAt(0) - 64;
    return index - 1;
  };
  const col1 = colIndex(match[1]);
  const row1 = Number(match[2]) - 1;
  const col2 = match[3] ? colIndex(match[3]) : col1;
  const row2 = match[4] ? Number(match[4]) - 1 : row1;
  if (col1 < 0 || row1 < 0 || col2 < col1 || row2 < row1) return null;
  return { row1, col1, row2, col2 };
}

/** Fix the print-area field to the plain `$B$2:$D$4` shape. */
export function printAreaText(pi: PrintInfo): string {
  const row1 = pi.rowStart(),
    row2 = pi.rowEnd(),
    col1 = pi.columnStart(),
    col2 = pi.columnEnd();
  if (row1 < 0 || col1 < 0) return '';
  const letters = (index: number): string => {
    let out = '',
      n = index;
    for (; n >= 0; n = Math.floor(n / 26) - 1)
      out = String.fromCharCode(65 + (n % 26)) + out;
    return out;
  };
  return `$${letters(col1)}$${row1 + 1}:$${letters(col2)}$${row2 + 1}`;
}
