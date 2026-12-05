import { Range } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';
import { Events } from '../events.ts';
import type { SortRangeOptions } from './sort-types.ts';
import { sortOrder } from './sort-order.ts';
import { sortSource } from './sort-source.ts';
import { permuteSortedCells } from './sort-permute.ts';

/**
 * Sorts a rectangle of cells in the data model. Cell values, styles, tags,
 * validators and hyperlinks move with their cell; formulas move too and their
 * relative references shift by the same delta (19.2.5 trial probe, TASK 78).
 * Whole-row/column sizes are unchanged. The operation reports one batched
 * RangeChanged (action `sort`) instead of per-cell change events.
 */
export function sortRange(
  sheet: Worksheet,
  row: number,
  column: number,
  rowCount: number,
  columnCount: number,
  byRows: boolean,
  sortInfo: SortRangeOptions['sortInfo'],
  sortOption?: { sortByValue?: boolean; sortByColor?: boolean },
): boolean {
  const range = new Range(row, column, rowCount, columnCount).normalized(
    sheet.getRowCount(),
    sheet.getColumnCount(),
  );
  if (range.rowCount <= 0 || range.colCount <= 0 || !sortInfo?.length)
    return false;
  // TASK 132 (trial `t132-d3`): `sortRange` on a data-bound TABLE's range is a no-op
  // (the trial reports success but reorders nothing).
  const hitTable = sheet.tables._hasAny()
    ? sheet.tables.find(range.row, range.col)
    : undefined;
  if (hitTable && hitTable.boundRecords()) return true;
  // byRows=true reorders rows using the values of the columns named by
  // sortInfo.index; byRows=false reorders columns using the rows.
  const count = byRows ? range.rowCount : range.colCount;
  const order = sortOrder(sheet, range, byRows, sortInfo, count);
  sortSource(sheet, range, byRows, order);
  const changedCells = permuteSortedCells(sheet, range, byRows, count, order);
  void sortOption;
  sheet._emit(Events.RangeChanged, {
    sheet,
    sheetName: sheet.name(),
    row: range.row,
    col: range.col,
    rowCount: range.rowCount,
    colCount: range.colCount,
    changedCells,
    action: GC.Spread.Sheets.RangeChangedAction.sort,
    isUndo: false,
  });
  return true;
}
