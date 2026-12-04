import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeSheet, topCell } from '../base.ts';

export function autoSum(d: Designer, fn: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  let targetRow = row; const targetCol = col;
  const empty = sheet.getValue(row, col) == null || sheet.getValue(row, col) === '';
  if (!empty) {
    // Excel-like: put the result below a contiguous numeric range in this column.
    let r = row;
    while (r >= 0 && (typeof sheet.getValue(r, col) === 'number' || sheet.getFormula(r, col))) r--;
    targetRow = row + 1;
    const f = fn === 'sum' ? `=SUM(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`
      : fn === 'average' ? `=AVERAGE(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`
      : fn === 'count' ? `=COUNT(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`
      : fn === 'max' ? `=MAX(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`
      : `=MIN(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`;
    sheet.setFormula(targetRow, targetCol, f);
    sheet.setSelection(targetRow, targetCol, 1, 1);
    return;
  }
  let r = row - 1, count = 0;
  while (r >= 0 && typeof sheet.getValue(r, col) === 'number') { r--; count++; }
  if (count) {
    const start = r + 1;
    const f = fn === 'sum' ? `=SUM(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`
      : fn === 'average' ? `=AVERAGE(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`
      : fn === 'count' ? `=COUNT(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`
      : fn === 'max' ? `=MAX(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`
      : `=MIN(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`;
    sheet.setFormula(row, col, f);
  }
}

export function colLetter(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
