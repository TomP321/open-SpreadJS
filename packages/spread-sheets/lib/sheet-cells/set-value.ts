import type { Worksheet } from '../worksheet.ts';
import { a1Cell } from './range.ts';
import { outOfBounds } from '../sheet-common.ts';
import { captureBoundOriginal } from '../sheet-state.ts';
import { setPath } from '../features/binding.ts';
import { markDirty } from './dirty.ts';
import { changed } from './cell-events.ts';
import { queueCalc } from './calc-queue.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function _setValue(
  sheet: Worksheet,
  row: number,
  col: number,
  value: unknown,
  area = VIEW,
  ignoreRecalc = false,
): void {
  [row, col, value] = a1Cell(sheet, row, col, value);
  // TASK 155 (`battery-u.invalid_values`): an Invalid Date has no OADate serial, so the trial
  // stores the same `/OADate(NaN)/` marker its formula engine produces for DATE() overflow and
  // answers it as TEXT from getValue/getText, whatever the formatter says. A valid Date is kept
  // as a Date (both sides return D:2024-1-2 for `new Date(2024,0,2)`).
  if (value instanceof Date && Number.isNaN(value.getTime()))
    value = '/OADate(NaN)/';
  if (outOfBounds(sheet, row, col, area)) return; // TASK 134 `B.setval_oob`: the trial drops out-of-sheet writes
  if (
    area === VIEW &&
    sheet._dataRangesActive &&
    sheet.dataRanges._blocksWrite(row, col)
  ) {
    // The trial drops direct model writes that land inside a data range and
    // re-reads the provider on the next access (probe f40dr1b-map).
    sheet.dataRanges._invalidate(row, col);
    return;
  }
  const scenarioCapture =
    area === VIEW &&
    sheet.parent?._scenariosCapturing === true &&
    sheet._scenarioCaptureStart(row, col);
  const data = sheet.area(area);
  // TASK 132 (trial `t132-g4`): bound cell values live in the data source, not in
  // the cell store — the trial's toJSON of a bound (even edited) sheet stays empty.
  let boundKind: false | 'table' | 'sheet' | 'header' = false;
  let boundHeader:
    | { _setHeaderColumn(index: number, value: unknown): void; col: number }
    | undefined;
  if (area === VIEW && !sheet.cellSource) {
    const table = sheet.tables._hasAny()
      ? sheet.tables.find(row, col)
      : undefined;
    const headerColumn = table?.headerColumnAt(row, col);
    if (headerColumn) {
      boundKind = 'header';
      boundHeader = table ?? undefined;
    } else if (
      sheet.hasBoundValues &&
      table &&
      table._isBoundDataCell(row, col)
    )
      boundKind = 'table';
    else if (
      sheet.hasBoundValues &&
      sheet.source &&
      row < sheet.source.length &&
      col < sheet.getColumnCount() &&
      sheet.boundColumns.has(col)
    )
      boundKind = 'sheet';
  }
  const oldValue = boundKind
    ? (sheet.getValue(row, col) ?? null)
    : (data.cells.getValue(row, col) ?? null);
  if (area === VIEW) sheet.calcEngine?.cellWriting?.(sheet, row, col);
  const cell = data.cells.peek(row, col),
    oldFormula = cell?.formula;
  if (boundKind === false) data.cells.setValue(row, col, value);
  else if (boundKind === 'header') {
    // The trial keeps the header cell in the store (it survives table removal —
    // probe `t101-remove`) *and* renames the column (probe `t132-afterWrite`).
    data.cells.setValue(row, col, value);
    boundHeader?._setHeaderColumn(col - boundHeader.col, value);
    sheet._tablesChanged();
  }
  if (area === VIEW && sheet.hasBoundValues) {
    if (boundKind === 'sheet') {
      captureBoundOriginal(sheet, row);
      setPath(sheet.source![row], sheet.boundColumns.get(col)!.name, value);
    }
    if (sheet.cellSource && sheet.getBindingPath(row, col))
      sheet.cellSource.setValue(sheet.getBindingPath(row, col), value);
    // TASK 132 (trial `t132-q3`): cell binding paths on a stored object source write
    // through the object itself.
    else if (sheet.objectSource && sheet.getBindingPath(row, col))
      setPath(sheet.objectSource, sheet.getBindingPath(row, col)!, value);
    if (sheet.tables._hasAny())
      sheet.tables.find(row, col)?._setBindingValue(row, col, value);
  }
  if (cell) sheet.prune(row, col, area);
  if (!Object.is(oldValue, value ?? null) || oldFormula !== undefined) {
    if (area === VIEW) markDirty(sheet, row, col, oldValue, value ?? null);
    // TASK 134 battery 6 (`batt6b.setValue`): the trial reports the write (CellChanged)
    // first and the dependent recalculation (RangeChanged) after it.
    changed(sheet, row, col, area, 'value', oldValue, value ?? null);
    if (!ignoreRecalc && area === VIEW && sheet.calcEngine)
      queueCalc(sheet, { kind: 'value', row, col, value });
  }
  if (scenarioCapture) sheet._scenarioCaptureEnd(row, col);
}
