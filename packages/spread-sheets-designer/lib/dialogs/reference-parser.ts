import type { Bounds } from '../data-engine.ts';

/** `$B$2`, `B2`, `B2:E5`, an optional `Sheet1!` / `'My Sheet'!` prefix. */
const REFERENCE =
  /^(?:(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!)?\$?([A-Za-z]{1,3})\$?([1-9]\d{0,6})(?::\$?([A-Za-z]{1,3})\$?([1-9]\d{0,6}))?$/;

/**
 * TASK 147: a token that is a syntactically valid defined-NAME (like `MyName`). The name box does
 * not alert for these even when the name is not defined — the trial leaves the typed text in the
 * box (measured on `?side=official` nameBox.typedNameRaw: no dialog, box keeps "MyName").
 */
export function isDefinedNameToken(text: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_.]*$/.test(text.trim());
}

export const MAX_COLUMNS = 16384,
  MAX_ROWS = 1048576;

export function columnIndexOf(label: string): number {
  let col = 0;
  for (const ch of label.toUpperCase()) col = col * 26 + ch.charCodeAt(0) - 64;
  return col - 1;
}

/** `{ row, col, rowCount, colCount }` of a reference string, or `null` when it does not parse. */
export function parseReference(text: string): Bounds | null {
  const match = REFERENCE.exec(text.trim().replace(/^=/, ''));
  if (!match) return null;
  const left = columnIndexOf(match[3]!),
    top = Number(match[4]) - 1;
  const right = match[5] ? columnIndexOf(match[5]) : left;
  const bottom = match[6] ? Number(match[6]) - 1 : top;
  // TASK 159 (name box probe `.probe/f159/nb8.json`): columns past XFD / rows past 1048576 are no cell reference.
  if (Math.max(left, right) >= MAX_COLUMNS || Math.max(top, bottom) >= MAX_ROWS)
    return null;
  return {
    row: Math.min(top, bottom),
    col: Math.min(left, right),
    rowCount: Math.abs(bottom - top) + 1,
    colCount: Math.abs(right - left) + 1,
  };
}
