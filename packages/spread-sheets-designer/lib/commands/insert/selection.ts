import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { SelectionRange, Worksheet } from '../../core-internals.ts';

export const activeSheet = (d: Designer): Worksheet =>
  d.getWorkbook().getActiveSheet();
export const activeRanges = (sheet: Worksheet): SelectionRange[] => {
  const ranges = sheet.getSelections();
  if (ranges.length) return ranges;
  const row = sheet.getActiveRowIndex(),
    col = sheet.getActiveColumnIndex();
  return [{ row, col, rowCount: 1, colCount: 1 }];
};
