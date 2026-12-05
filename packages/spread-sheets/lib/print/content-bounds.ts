import type { Worksheet } from '../worksheet.ts';
import { canvasFont } from '../primitives.ts';
import { measureContext } from '../sheet-layout.ts';
import { printCellHasContent, printTextAlign } from './cell-content.ts';

/**
 * Rows/columns actually printed. The reference takes the union of cell
 * values/formulas, cells that only carry a style, spans, and the rectangles
 * of pictures and shapes (TASK 117 probes a/f/i/v), ignores content lying
 * beyond the sheet's current row/column count (probe s) and answers a
 * completely empty sheet with no pages at all (probe m). Comments,
 * row/column styles and DOM floating objects do not count (probes p/q/x).
 */
export function contentBounds(
  sheet: Worksheet,
): { row1: number; col1: number; row2: number; col2: number } | null {
  const rows = sheet._rowLayout(),
    cols = sheet._columnLayout();
  let row2 = -1,
    col2 = -1;
  const put = (r: number, c: number): void => {
    if (r >= 0 && r < rows.count && r > row2) row2 = r;
    if (c >= 0 && c < cols.count && c > col2) col2 = c;
  };
  for (const [r, c, cell] of sheet.area().cells.entries())
    if (cell.value != null || cell.formula || cell.style) put(r, c);
  // Bound sheets hold their rows in a data view, not in the cell store;
  // their `_usedRange()` override answers the view extent. A plain sheet's
  // `_usedRange()` always answers at least (0,0), which must not be taken
  // as content (probe m: an empty sheet prints no pages).
  // Bound-sheet subclasses optionally expose this hook; Worksheet itself does not.
  if (
    typeof (sheet as Worksheet & { getDataView?: unknown }).getDataView ===
    'function'
  ) {
    const bound = sheet._usedRange();
    put(bound.row, bound.col);
  }
  for (const span of sheet.area().spans)
    put(span.row + span.rowCount - 1, span.col + span.colCount - 1);
  const lastTouched = (
    layout: { indexAtOffset(o: number): number; count: number },
    end: number,
  ): number =>
    Math.max(
      0,
      Math.min(layout.indexAtOffset(Math.max(0, end) - 0.5), layout.count - 1),
    );
  for (const pic of sheet.pictures.all())
    put(
      lastTouched(rows, Number(pic.y()) + Number(pic.height())),
      lastTouched(cols, Number(pic.x()) + Number(pic.width())),
    );
  for (const shape of sheet.shapes?.all() ?? [])
    put(
      lastTouched(rows, Number(shape.y()) + Number(shape.height())),
      lastTouched(cols, Number(shape.x()) + Number(shape.width())),
    );
  if (row2 < 0 || col2 < 0) return null;
  // Overflow spill (TASK 117 probe `v2-official-inv.pdf`: the sheet's data
  // ends at column H, but the long `TOTALE …` text spills into the empty
  // columns I–J and the reference answers an extra column band that carries
  // the overflow tail). Left/general-text and centred text spill right when
  // every cell between them and the spill end is empty; a value blocks the
  // spill at its left edge. Requires text measurement, so it silently
  // stays off in non-browser environments (unit tests cover the geometry
  // without spill via the print area).
  try {
    const ctx = measureContext(sheet);
    for (const [r, c, cell] of sheet.area().cells.entries()) {
      if (r < 0 || c < 0 || r > row2 || c > col2) continue;
      const style = sheet.getActualStyle(r, c);
      if (!style || style.wordWrap) continue;
      const text = sheet.getText(r, c);
      if (!text) continue;
      const align = printTextAlign(style, cell.value);
      if (align === 'right') continue;
      ctx.font = canvasFont(style);
      const natural = cols.prefixSum(c) + cols.getSize(c);
      let edge = Math.max(
        natural,
        cols.prefixSum(c) + 2 + ctx.measureText(text).width + 2,
      );
      if (align === 'center') {
        // Centred text spills both ways; only the right edge widens col2.
        edge = Math.max(
          edge,
          cols.prefixSum(c) +
            cols.getSize(c) / 2 +
            ctx.measureText(text).width / 2 +
            2,
        );
      }
      for (let k = c + 1; k < cols.count && cols.prefixSum(k) < edge; k++)
        if (printCellHasContent(sheet, r, k)) {
          edge = cols.prefixSum(k);
          break;
        }
      const last = Math.min(
        cols.indexAtOffset(Math.max(0, edge - 0.5)),
        cols.count - 1,
      );
      if (last > col2) col2 = last;
    }
  } catch {
    /* no canvas: keep the un-spilled range */
  }
  return { row1: 0, col1: 0, row2, col2 };
}
