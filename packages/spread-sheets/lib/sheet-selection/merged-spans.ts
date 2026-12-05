import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

/**
 * TASK 56 (probe `.probe/api-sweep-probe.mjs t56-sel`): the trial normalizes stored selections over
 * merged spans — a stored selection that intersects a span expands to cover it completely
 * (getSelections reports the expanded range). Whole-row/column selections (negative extent) and the
 * cleared selection are left untouched; import-restored selections bypass `updateSelections` and are
 * NOT expanded, exactly like the trial's imported state.
 */
export function _expandSelectionToSpans(
  sheet: Worksheet,
  selections: Range[],
): Range[] {
  const spans = sheet.area().spans;
  if (!spans.length) return selections;
  return selections.map((sel) => {
    if (sel.row < 0 || sel.col < 0 || sel.rowCount < 0 || sel.colCount < 0)
      return sel;
    let { row, col, rowCount, colCount } = sel;
    for (let stable = false; !stable;) {
      stable = true;
      for (const span of spans) {
        if (!span.intersect(row, col, rowCount, colCount)) continue;
        const top = Math.min(row, span.row),
          left = Math.min(col, span.col);
        const bottom = Math.max(row + rowCount, span.row + span.rowCount),
          right = Math.max(col + colCount, span.col + span.colCount);
        if (
          top !== row ||
          left !== col ||
          bottom !== row + rowCount ||
          right !== col + colCount
        ) {
          row = top;
          col = left;
          rowCount = bottom - top;
          colCount = right - left;
          stable = false;
        }
      }
    }
    return row === sel.row &&
      col === sel.col &&
      rowCount === sel.rowCount &&
      colCount === sel.colCount
      ? sel
      : new Range(row, col, rowCount, colCount);
  });
}
