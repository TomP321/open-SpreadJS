import type { Worksheet } from '../worksheet.ts';
import { a1Cell } from './range.ts';
import { outOfBounds } from '../sheet-common.ts';
import { columnLabel } from '../rendering-geometry.ts';
import { getPath } from '../features/binding.ts';
import { boundValue } from './column-binding.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea, ValueType } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function _fastValue(
  sheet: Worksheet,
  row: number,
  col: number,
): unknown {
  if (sheet.hasBoundValues || sheet.tables._hasAny())
    return sheet.getValue(row, col);
  return sheet.viewCellStore
    ? (sheet.viewCellStore.getValue(row, col) ?? null)
    : null;
}

export function _getValue(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
  valueType = ValueType.normal,
): unknown {
  [row, col] = a1Cell(sheet, row, col, undefined);
  if (outOfBounds(sheet, row, col, area)) return null; // TASK 134 `B.getval_oob`
  if (valueType !== ValueType.normal) return null; // TASK 134 probe `get_bad_4th`: the trial answers null for a value type it has no data for
  if (area === SheetArea.rowHeader) {
    // TASK 132 (trial `t132-q5` / `t132-q16`): an empty row-header cell answers its
    // row number as a value — but only in column 0; every other cell answers null.
    // A real empty-string cell stays empty (trial `storedEmpty`).
    const stored = sheet.areas.get(area)?.cells.peek(row, col)?.value;
    if (stored === undefined || stored === null)
      return col === 0 ? row + 1 : null;
  }
  if (area === SheetArea.colHeader && row === 0) {
    // TASK 132 (trial `t132-b4b` / `t132-q11` / `t132-q11b` / `t132-q12` / `t132-q16`):
    // the header row answers a VALUE: a sheet-bound column's display name (virtual,
    // held even beyond the sheet's column count), otherwise the column letter —
    // unsetting the cell does not suppress it; only a stored cell (even '') wins.
    // A table's header labels live in the DATA area; the header area keeps letters.
    const stored = sheet.areas
      .get(SheetArea.colHeader)
      ?.cells.peek(0, col)?.value;
    if (stored === undefined || stored === null) {
      if (Array.isArray(sheet.source)) {
        const binding = sheet.boundColumns.get(col);
        if (binding) return binding.displayName ?? binding.name;
      }
      return columnLabel(Math.max(0, col));
    }
  }
  if (area === VIEW) {
    if (sheet.hasBoundValues && sheet.cellSource) {
      const path = sheet.getBindingPath(row, col);
      if (path) return sheet.cellSource.getValue(path) ?? null;
    }
    // TASK 132 (trial `t132-q3`): a stored object source answers its cell binding paths.
    if (sheet.hasBoundValues && sheet.objectSource && !sheet.cellSource) {
      const path = sheet.getBindingPath(row, col);
      if (path) return getPath(sheet.objectSource, path) ?? null;
    }
    // Table cells resolve through the table even on a sheet without an array data
    // source: the trial keeps headers virtual for every table (`t132-unbound`).
    const tableValue = sheet.tables._hasAny()
      ? sheet.tables.find(row, col)?._bindingValue(row, col)
      : undefined;
    if (tableValue) return tableValue.value ?? null;
    if (sheet.hasBoundValues) {
      // TASK 132 (trial `t132-b4b`): a bound column beyond the sheet's column count
      // reads as null — bound values are virtual and gated by the column count.
      const column =
        col < sheet.getColumnCount() ? sheet.boundColumns.get(col) : undefined;
      if (sheet.source && row < sheet.source.length && column)
        return boundValue(sheet, row, column);
    }
  }
  if (
    area === VIEW &&
    (sheet._dataRangesActive || sheet.extraJSON.dataRanges)
  ) {
    const shadow = sheet.dataRanges._valueAt(row, col);
    if (shadow.found) return shadow.value ?? null;
  }
  // TASK 134 (probes `get_bad_area`, `get_neg_area`): an unknown `area` crashes the trial
  // exactly like its own missing area record lookup.
  return sheet.area(area).cells.getValue(row, col) ?? null;
}
