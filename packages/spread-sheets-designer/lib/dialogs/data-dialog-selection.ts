import type { DesignerApi as Designer } from '../designer-api.ts';
import { type Bounds, currentRegion } from '../data-engine.ts';
import type { Worksheet } from '../core-internals.ts';

export function boundsFromSelection(designer: Designer): Bounds {
  const sheet = designer.getWorkbook().getActiveSheet();
  const range = sheet.getSelections()[0] ?? {
    row: sheet.getActiveRowIndex(),
    col: sheet.getActiveColumnIndex(),
    rowCount: 1,
    colCount: 1,
  };
  return {
    row: Math.max(0, range.row),
    col: Math.max(0, range.col),
    rowCount:
      range.rowCount < 0
        ? sheet.getRowCount() - range.row
        : Math.max(1, range.rowCount),
    colCount:
      range.colCount < 0
        ? sheet.getColumnCount() - range.col
        : Math.max(1, range.colCount),
  };
}

/** The trial expands a lone cell to its current region; larger selections stay as they are. */
export function effectiveDataRange(
  sheet: Worksheet,
  selection: Bounds,
): Bounds {
  return selection.rowCount === 1 && selection.colCount === 1
    ? currentRegion(sheet, selection)
    : selection;
}
