import type { Worksheet } from '../worksheet.ts';
import { coordinate, count, _worksheetDataChanged } from '../sheet-common.ts';
import { Range } from '../primitives.ts';
import { _expandSelectionToSpans } from '../sheet-selection.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function addSpan(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  area = VIEW,
): void {
  coordinate(row);
  coordinate(col);
  count(rowCount);
  count(colCount);
  if (!rowCount || !colCount) return;
  // TASK 134 (`span_oob2`, `B.addspan_past`): the trial CLAMPS the span to the sheet's
  // row/column count when storing it (addSpan(9,6,3,4) on a 10x8 sheet answers 1x2).
  rowCount = Math.min(rowCount, sheet.getRowCount(area) - row);
  colCount = Math.min(colCount, sheet.getColumnCount(area) - col);
  if (rowCount < 1 || colCount < 1) return;
  const span = new Range(row, col, rowCount, colCount),
    spans = sheet.area(area).spans;
  // Trial (TASK 117 probe): re-adding the EXACT span that already exists is a
  // silent no-op; only a genuinely overlapping span is rejected.
  if (
    spans.some(
      (s) =>
        s.row === row &&
        s.col === col &&
        s.rowCount === rowCount &&
        s.colCount === colCount,
    )
  )
    return;
  if (spans.some((s) => s.intersect(row, col, rowCount, colCount)))
    throw new Error('Overlapping spans');
  spans.push(span);
  // TASK 134 battery 6 (`batt6.addSpan`, probe `span_add`): the trial announces a span change
  // as two `WorksheetDataChanged` events — first the clear of the covered area, then the add
  // with the new range.
  _worksheetDataChanged(sheet, 'span', { isClear: true, sheet });
  _worksheetDataChanged(sheet, 'span', { isAdd: true, range: span, sheet });
  // TASK 56 (`t56-sel` probe): the trial re-normalizes stored selections when a span is added
  // (default A1 selection + span at A1 => getSelections reports the whole span).
  sheet.selections = _expandSelectionToSpans(sheet, sheet.selections);
  sheet.batch.invalidate(true);
}

export function removeSpan(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): void {
  const data = sheet.area(area);
  const had = data.spans.some((span) => span.row === row && span.col === col);
  data.spans = data.spans.filter(
    (span) => span.row !== row || span.col !== col,
  );
  if (had) _worksheetDataChanged(sheet, 'span', { isClear: true }); // TASK 134 `batt6.removeSpan`, probe `span_remove`
  sheet.batch.invalidate(true);
}
