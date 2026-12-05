import type { Worksheet } from '../worksheet.ts';
import { axisPlacement } from '../rendering-geometry.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function _outlineGutters(sheet: Worksheet): {
  row: number;
  col: number;
} {
  const rowMax = sheet.rowOutlines.getMaxLevel();
  const colMax = sheet.columnOutlines.getMaxLevel();
  return {
    row: rowMax < 0 ? 0 : 21 + 17 * (rowMax + 1),
    col: colMax < 0 ? 0 : 21 + 17 * (colMax + 1),
  };
}

export function getCellRect(sheet: Worksheet, row: number, col: number) {
  // TASK 158 black-box parity: the trial computes the rectangle from the CURRENT layout
  // (headers, frozen bands, scroll offset, hidden items, spans) scaled by the sheet zoom,
  // independent of the last painted frame, and answers with an all-undefined rectangle
  // when the cell has no laid-out position (out of range, scrolled past or off viewport).
  // The public rectangle type promises numbers, but unlaid-out cells return undefined in every field.
  const emptyCoordinate = undefined as unknown as number;
  const empty = {
    x: emptyCoordinate,
    y: emptyCoordinate,
    width: emptyCoordinate,
    height: emptyCoordinate,
  };
  const rows = sheet._rowLayout(VIEW),
    cols = sheet._columnLayout(VIEW);
  // TASK 158: the trial answers the layout of the PAINTED (active) sheet only — a
  // rectangle for an inactive sheet comes back all-undefined (`.probe/t158/probe-fresh.js`).
  if (sheet.parent && sheet.parent.getActiveSheet() !== sheet) return empty;
  if (!(row >= 0 && col >= 0 && row < rows.count && col < cols.count))
    return empty;
  const zoom = sheet.zoom();
  const span = sheet.getSpan(row, col);
  const r0 = span ? span.row : row,
    c0 = span ? span.col : col;
  const nr = span ? span.rowCount : 1,
    nc = span ? span.colCount : 1;
  const size = {
    width: cols.sum(c0, nc) * zoom,
    height: rows.sum(r0, nr) * zoom,
  };
  const view =
    sheet.parent?.getActiveSheet() === sheet ? sheet._view() : undefined;
  // Make the geometry cache synchronous when it lags behind the model (pending rAF relayout).
  if (
    view &&
    (view.layoutDirty || view.currentSheet !== sheet || view.zoom !== zoom)
  )
    view.layout();
  if (!view) {
    // Not the painted sheet (or never painted): the trial answers from plain layout
    // space — headers plus prefix sums, its own per-sheet scroll not observable here.
    const gutter = sheet._outlineGutters();
    return {
      x: (sheet.cols.prefixSum(c0) + 40 + gutter.row) * zoom,
      y: (sheet.rows.prefixSum(r0) + 20 + gutter.col) * zoom,
      ...size,
    };
  }
  const zr = view.zoom || 1;
  const originX =
    ((view.headerWidth - view.rowGutter) / zr) * zoom + view.rowGutter;
  const originY =
    ((view.headerHeight - view.colGutter) / zr) * zoom + view.colGutter;
  const px = axisPlacement(
    cols,
    originX,
    view.viewWidth,
    view.scrollX,
    zoom,
    sheet.frozenColumnCount(),
    sheet.frozenTrailingColumnCount(),
    c0,
  );
  const py = axisPlacement(
    rows,
    originY,
    view.viewHeight,
    view.scrollY,
    zoom,
    sheet.frozenRowCount(),
    sheet.frozenTrailingRowCount(),
    r0,
  );
  if (!px || !py) return empty;
  return { x: px.position, y: py.position, ...size };
}
