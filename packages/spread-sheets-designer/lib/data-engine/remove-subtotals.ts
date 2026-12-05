import type { Worksheet } from '../core-internals.ts';
import type { Bounds } from './types.ts';

export function removeSubtotalRows(sheet: Worksheet, bounds?: Bounds): number {
  // The trial scans the selected range only: subtotal rows outside it stay.
  const area = bounds ?? {
    row: 0,
    col: 0,
    rowCount: Math.min(sheet.getRowCount(), 2000),
    colCount: Math.min(sheet.getColumnCount(), 64),
  };
  const from = Math.max(0, area.row);
  const to = Math.min(sheet.getRowCount(), area.row + area.rowCount);
  const right = Math.min(sheet.getColumnCount(), area.col + area.colCount);
  const doomed: number[] = [];
  for (let r = from; r < to; r++) {
    let isSubtotal = false;
    for (let c = area.col; c < right; c++) {
      const formula = sheet.getFormula(r, c);
      if (
        typeof formula === 'string' &&
        /^=?SUBTOTAL\(/i.test(formula.trim())
      ) {
        isSubtotal = true;
        break;
      }
    }
    if (isSubtotal) doomed.push(r);
  }
  // deleteRows (the trial's API name) shifts outlines, styles and formulas.
  for (let i = doomed.length - 1; i >= 0; i--) sheet.deleteRows(doomed[i]!, 1);
  if (doomed.length) {
    sheet.rowOutlines.ungroup();
    for (
      let r = from;
      r < Math.min(sheet.getRowCount(), to + doomed.length);
      r++
    )
      sheet.setRowPageBreak(r, false);
  }
  return doomed.length;
}
