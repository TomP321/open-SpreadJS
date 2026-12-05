import { GC } from './generated/enums.ts';
import type { Worksheet } from './worksheet.ts';

/** Selection ranges, falling back to nothing when there is no selection. */
export function selectionRects(
  sheet: Worksheet,
): [number, number, number, number][] {
  return sheet
    .getSelections()
    .map((r) => [r.row, r.col, r.rowCount, r.colCount]);
}

/** Expands the `-1` whole-row/column/whole-sheet sentinels of selection ranges to concrete bounds. */
export function expandRects(
  sheet: Worksheet,
  rects: [number, number, number, number][],
): [number, number, number, number][] {
  return rects.map(([row, col, rowCount, colCount]) => {
    const startRow = Math.max(0, row),
      startCol = Math.max(0, col);
    return [
      startRow,
      startCol,
      rowCount < 0 ? sheet.getRowCount() - startRow : rowCount,
      colCount < 0 ? sheet.getColumnCount() - startCol : colCount,
    ];
  });
}

/**
 * Visits every existing cell inside a rectangle. Selection sentinels (`-1`
 * row/col means the whole row/column band, `-1` count means "to the end") are
 * expanded, and only cells that actually exist are visited, so a Delete over
 * the select-all range on a million-row sheet stays sparse.
 */
export function forEachCell(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  visit: (r: number, c: number) => void,
): void {
  const startRow = Math.max(0, row),
    startCol = Math.max(0, col);
  const lastRow =
    rowCount < 0
      ? sheet.getRowCount()
      : Math.min(row + rowCount, sheet.getRowCount());
  const lastCol =
    colCount < 0
      ? sheet.getColumnCount()
      : Math.min(col + colCount, sheet.getColumnCount());
  if (lastRow <= startRow || lastCol <= startCol) return;
  const area = sheet.areas.get(GC.Spread.Sheets.SheetArea.viewport);
  if (!area) return;
  const hits: [number, number][] = [];
  for (const [r, c] of area.cells.entries())
    if (r >= startRow && r < lastRow && c >= startCol && c < lastCol)
      hits.push([r, c]);
  for (const [r, c] of hits) visit(r, c);
}

export function clearCell(
  sheet: Worksheet,
  row: number,
  col: number,
  values = true,
  styles = false,
): void {
  if (values) {
    sheet.setFormula(row, col, null);
    sheet.setValue(row, col, null);
  }
  if (styles) sheet.setStyle(row, col, null);
}

export function sameRect(
  fromRow: number,
  fromColumn: number,
  toRow: number,
  toColumn: number,
  rowCount: number,
  colCount: number,
): boolean {
  return (
    fromRow === toRow && fromColumn === toColumn && rowCount > 0 && colCount > 0
  );
}
