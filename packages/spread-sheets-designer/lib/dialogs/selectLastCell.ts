import type { Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';

export function selectLastCell(sheet: Worksheet): SheetSelectionResult | null {
  let lastRow = -1,
    lastCol = -1;
  for (let r = 0; r < sheet.getRowCount(); r++) {
    for (let c = 0; c < sheet.getColumnCount(); c++) {
      if (sheet.getValue(r, c) != null || sheet.getFormula(r, c)) {
        lastRow = Math.max(lastRow, r);
        lastCol = Math.max(lastCol, c);
      }
    }
  }
  if (lastRow < 0) return null;
  return {
    ranges: [{ row: lastRow, col: lastCol, rowCount: 1, colCount: 1 }],
    active: { row: lastRow, col: lastCol },
  };
}
