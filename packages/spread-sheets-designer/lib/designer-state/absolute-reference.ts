import type { Worksheet } from '../core-internals.ts';

/** The trial's `Sheet!$C$4:$D$5` absolute reference for the current selection (single cell when the
 *  selection is a row/column/whole-sheet band). */
export function absoluteNameReference(sheet: Worksheet): string {
  const sheetRowCount = sheet.getRowCount(),
    sheetColumnCount = sheet.getColumnCount();
  const selection = sheet.getSelections()[0] ?? {
    row: sheet.getActiveRowIndex(),
    col: sheet.getActiveColumnIndex(),
    rowCount: 1,
    colCount: 1,
  };
  let row = selection.row,
    rowCount = selection.rowCount,
    col = selection.col,
    colCount = selection.colCount;
  if (row < 0 || col < 0 || rowCount < 1 || colCount < 1) {
    row = sheet.getActiveRowIndex();
    col = sheet.getActiveColumnIndex();
    rowCount = 1;
    colCount = 1;
  }
  const colLetter = (index: number): string => {
    let out = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
      out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    return out;
  };
  const qualifiedSheetName: string = /^[A-Za-z_][A-Za-z0-9_.]*$/.test(
    sheet.name(),
  )
    ? sheet.name()
    : `'${sheet.name()}'`;
  const a1 = `${qualifiedSheetName}!$${colLetter(col)}$${Math.min(row + 1, sheetRowCount)}`;
  // The second corner does not repeat the sheet name: `Data!$E$4:$F$5`, not `Data!$E$4:Data!$F$5`.
  const b1 = `$${colLetter(Math.min(col + colCount - 1, sheetColumnCount - 1))}$${Math.min(row + rowCount, sheetRowCount)}`;
  return a1 === `${qualifiedSheetName}!${b1}` ? a1 : `${a1}:${b1}`;
}
