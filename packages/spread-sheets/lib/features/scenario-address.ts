import { parseReference } from './formula-color.ts';

export function guid(): string {
  const hex = '0123456789ABCDEF';
  const part = (n: number) =>
    Array.from({ length: n }, () => hex[(Math.random() * 16) | 0]).join('');
  return `{${part(8)}-${part(4)}-4${part(3)}-${hex[8 + ((Math.random() * 4) | 0)]}${part(3)}-${part(12)}}`;
}

/** A1-style ref used by scenarios (single cell, no sheet prefix). */
export function scenarioRef(row: number, col: number): string {
  let colName = '';
  let c = col;
  do {
    colName = String.fromCharCode(65 + (c % 26)) + colName;
    c = Math.floor(c / 26) - 1;
  } while (c >= 0);
  return `${colName}${row + 1}`;
}

export function parseScenarioRef(
  ref: string,
): { row: number; col: number } | undefined {
  const parsed = parseReference(ref);
  return parsed && parsed.row1 === parsed.row2 && parsed.col1 === parsed.col2
    ? { row: parsed.row1, col: parsed.col1 }
    : undefined;
}
