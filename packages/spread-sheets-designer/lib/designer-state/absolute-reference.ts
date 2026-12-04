import type { Worksheet } from "../core-internals.ts";

/** The trial's `Sheet!$C$4:$D$5` absolute reference for the current selection (single cell when the
 *  selection is a row/column/whole-sheet band). */
export function absoluteNameReference(sheet: Worksheet): string {
  const R = sheet.getRowCount(), C = sheet.getColumnCount();
  const sel = sheet.getSelections()[0] ?? { row: sheet.getActiveRowIndex(), col: sheet.getActiveColumnIndex(), rowCount: 1, colCount: 1 };
  let row = sel.row, rowCount = sel.rowCount, col = sel.col, colCount = sel.colCount;
  if (row < 0 || col < 0 || rowCount < 1 || colCount < 1) { row = sheet.getActiveRowIndex(); col = sheet.getActiveColumnIndex(); rowCount = 1; colCount = 1; }
  const colLetter = (index: number): string => { let out = ''; for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out; return out; };
  const q = /^[A-Za-z_][A-Za-z0-9_.]*$/.test(sheet.name()) ? sheet.name() : `'${sheet.name()}'`;
  const a1 = `${q}!$${colLetter(col)}$${Math.min(row + 1, R)}`;
  // The second corner does not repeat the sheet name: `Data!$E$4:$F$5`, not `Data!$E$4:Data!$F$5`.
  const b1 = `$${colLetter(Math.min(col + colCount - 1, C - 1))}$${Math.min(row + rowCount, R)}`;
  return a1 === `${q}!${b1}` ? a1 : `${a1}:${b1}`;
}
