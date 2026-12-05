import { Range } from '../primitives.ts';

/** A selected merged cell occupies its full displayed rectangle. */
export function selectionBounds(selection: Range, spans: Range[]): Range {
  let result = selection;
  let changed = true;
  while (changed) {
    changed = false;
    for (const span of spans) {
      if (
        span.row >= result.row + result.rowCount ||
        result.row >= span.row + span.rowCount ||
        span.col >= result.col + result.colCount ||
        result.col >= span.col + span.colCount
      )
        continue;
      const row = Math.min(result.row, span.row),
        col = Math.min(result.col, span.col);
      const rows =
        Math.max(result.row + result.rowCount, span.row + span.rowCount) - row;
      const cols =
        Math.max(result.col + result.colCount, span.col + span.colCount) - col;
      if (
        row !== result.row ||
        col !== result.col ||
        rows !== result.rowCount ||
        cols !== result.colCount
      ) {
        result = new Range(row, col, rows, cols);
        changed = true;
      }
    }
  }
  return result;
}
