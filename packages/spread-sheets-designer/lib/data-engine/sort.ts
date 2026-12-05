import type { GC } from '@mescius/spread-sheets';
import type { SortLevel, SortData, Bounds } from './types.ts';
import type { Worksheet } from '../core-internals.ts';
import { internals } from '../core-internals.ts';
import { columnLabels } from './region.ts';

/* ------------------------------------------------------------------ sort -- */

/**
 * One level's sortRange info object. The trial's combo wording maps onto the
 * public sort-info shapes: values use IValueSortInfo, the color rows use
 * ICellColorSortInfo/IFontColorSortInfo (order 'top' = "On Top").
 */
export type LevelSortInfo =
  | GC.Spread.Sheets.IValueSortInfo
  | GC.Spread.Sheets.ICellColorSortInfo
  | GC.Spread.Sheets.IFontColorSortInfo;

export function levelSortInfo(level: SortLevel): LevelSortInfo {
  const index = Number(level.column);
  if (level.sortOn === 'Cell Color' || level.sortOn === 'Font Color') {
    const color = level.color ?? '';
    const order = level.order === 'On Bottom' ? 'bottom' : 'top';
    return level.sortOn === 'Cell Color'
      ? { index, backColor: color, order }
      : { index, fontColor: color, order };
  }
  return { index, ascending: level.order !== 'Z to A' };
}

/**
 * Sort infos in list order, one per dialog level.
 */
export function sortInfosFor(data: SortData): LevelSortInfo[] {
  const byRows = data.byRows !== false;
  const keyCount = byRows ? data.region.colCount : data.region.rowCount;
  const levels = (data.levels ?? []).filter(
    (level) => level && level.column >= 0 && level.column < keyCount,
  );
  return levels.map(levelSortInfo);
}

export function applySortToSheet(sheet: Worksheet, data: SortData): void {
  const byRows = data.byRows !== false;
  const skip = data.hasHeaders ? 1 : 0;
  const infos = sortInfosFor(data);
  if (!infos.length) return;
  // "Sort top to bottom" reorders rows around a column, "left to right"
  // reorders columns around a row; the header line never moves.
  const row = data.region.row + (byRows ? skip : 0);
  const col = data.region.col + (byRows ? 0 : skip);
  const rowCount = data.region.rowCount - (byRows ? skip : 0);
  const colCount = data.region.colCount - (byRows ? 0 : skip);
  if (byRows ? rowCount < 2 : colCount < 2) return;
  // The dialog levels name a column (or row) of the region; sortRange takes SHEET indexes.
  const base = byRows ? col : row;
  const sheetInfos = infos.map((info) => ({
    ...info,
    index: base + info.index,
  }));
  sheet.sortRange(row, col, rowCount, colCount, byRows, sheetInfos);
  /* TASK 149 (ex/sort-by-q1-az/sort-by-q2-za/sort-sorton-cellcolor-ok, official): the trial records
   * the SORTED range in `sortState` but keeps the condition column/row indexes ABSOLUTE (sheet
   * coordinates), and an unchosen color serializes as null. */
  const stateConditions = sheetInfos.map((info) => {
    const clone: Record<string, unknown> = { ...info };
    if (clone.backColor === '') clone.backColor = null;
    if (clone.fontColor === '') clone.fontColor = null;
    return clone;
  });
  internals(sheet).sortStateValue = {
    row,
    col,
    rowCount,
    colCount,
    byRow: byRows,
    sortConditions: stateConditions,
  };
}

/**
 * Labels of the "Sort by" list: the column headers (or ColumnA…) when sorting
 * top to bottom, the sheet's row numbers when sorting left to right — the
 * orientation decides which line the trial lets you sort by.
 */
export function sortKeyLabels(
  sheet: Worksheet,
  region: Bounds,
  hasHeaders: boolean,
  byRows: boolean,
): string[] {
  if (byRows) return columnLabels(sheet, region, hasHeaders);
  const first = region.row + (hasHeaders ? 1 : 0);
  return Array.from(
    { length: region.rowCount - (hasHeaders ? 1 : 0) },
    (_, index) => `Row${first + index + 1}`,
  );
}
