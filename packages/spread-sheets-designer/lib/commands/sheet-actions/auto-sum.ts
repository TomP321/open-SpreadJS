import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeSheet, topCell } from '../base.ts';

function autoSumFunctionName(command: string): string {
  switch (command) {
    case 'sum':
      return 'SUM';
    case 'average':
      return 'AVERAGE';
    case 'count':
      return 'COUNT';
    case 'max':
      return 'MAX';
    default:
      return 'MIN';
  }
}

export function autoSum(d: Designer, fn: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  let targetRow = row;
  const targetCol = col;
  const empty =
    sheet.getValue(row, col) == null || sheet.getValue(row, col) === '';
  if (!empty) {
    // Excel-like: put the result below a contiguous numeric range in this column.
    let r = row;
    while (
      r >= 0 &&
      (typeof sheet.getValue(r, col) === 'number' || sheet.getFormula(r, col))
    )
      r--;
    targetRow = row + 1;
    const formula = `=${autoSumFunctionName(fn)}(${colLetter(col)}${r + 2}:${colLetter(col)}${row + 1})`;
    sheet.setFormula(targetRow, targetCol, formula);
    sheet.setSelection(targetRow, targetCol, 1, 1);
    return;
  }
  let r = row - 1,
    count = 0;
  while (r >= 0 && typeof sheet.getValue(r, col) === 'number') {
    r--;
    count++;
  }
  if (count) {
    const start = r + 1;
    const formula = `=${autoSumFunctionName(fn)}(${colLetter(col)}${start + 1}:${colLetter(col)}${row})`;
    sheet.setFormula(row, col, formula);
  }
}

export function colLetter(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
