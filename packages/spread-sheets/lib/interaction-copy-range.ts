import type { Worksheet } from './worksheet.ts';
import { Range } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';

export function copyRange(
  this: InteractionState,
  s: Worksheet,
  selected: Range,
): {
  range: Range;
  wholeRow: boolean;
  wholeCol: boolean;
  headerOptions: number;
} {
  const used = s._usedRange();
  // TASK 136 (battery keys ui-header-full-row/ui-header-full-col, `.probe/t136/batt3-official.json`):
  // a whole-row/whole-column selection copies the ENTIRE row/column; `options.copyPasteHeaderOptions`
  // decides whether the row/column header text is prepended (default allHeaders=3).
  const wbOptions = this.workbookOptions();
  // This legacy option is read from the open workbook options record without coercion.
  const headerOptions =
    (wbOptions.copyPasteHeaderOptions as number | undefined) ?? 3;
  const wholeRow = selected.row >= 0 && selected.col === -1;
  const wholeCol = selected.row === -1 && selected.col >= 0;
  let range;
  if (wholeRow)
    range = new Range(selected.row, 0, selected.rowCount, s.getColumnCount());
  else if (wholeCol)
    range = new Range(0, selected.col, s.getRowCount(), selected.colCount);
  else
    range = selected.normalized(
      selected.row < 0 ? used.row + 1 : s.getRowCount(),
      selected.col < 0 ? used.col + 1 : s.getColumnCount(),
    );
  // TASK 136 (battery key ui-style-matrix, `.probe/t136/batt3-official.json`): a selection that
  // cuts a merged cell in half copies its FULL extent (3x3 selection over span (1,2,2,2) copies
  // a 3x4 block — text/html carry the fourth column).
  if (!wholeRow && !wholeCol) {
    let maxRow = range.row + range.rowCount - 1,
      maxCol = range.col + range.colCount - 1;
    for (const sp of s.area().spans)
      if (range.intersect(sp.row, sp.col, sp.rowCount, sp.colCount)) {
        maxRow = Math.max(maxRow, sp.row + sp.rowCount - 1);
        maxCol = Math.max(maxCol, sp.col + sp.colCount - 1);
      }
    maxRow = Math.min(maxRow, s.getRowCount() - 1);
    maxCol = Math.min(maxCol, s.getColumnCount() - 1);
    if (
      maxRow > range.row + range.rowCount - 1 ||
      maxCol > range.col + range.colCount - 1
    )
      range = new Range(
        range.row,
        range.col,
        maxRow - range.row + 1,
        maxCol - range.col + 1,
      );
  }
  return { range, wholeRow, wholeCol, headerOptions };
}
