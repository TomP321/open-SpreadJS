import type { Worksheet } from '../worksheet.ts';
import type { RowChangeInfo, DeletedRowInfo } from './types.ts';
import { boundView } from './bound-data.ts';

/** True while the row is a pending insert (the trial keeps such rows out of the dirty list). */
function isInsertedRow(sheet: Worksheet, row: number): boolean {
  return sheet.insertedRows.values.includes(row);
}

/**
 * Snapshot the row's bound view the first time it changes in the pending batch —
 * `getDirtyRows()[i].originalItem` (trial `t132-s4`: nested sub-objects stay live
 * references, the flat binding keys keep the values from before the edit).
 */
export function captureBoundOriginal(sheet: Worksheet, row: number): void {
  if (
    sheet.dirtyDepth ||
    !Array.isArray(sheet.source) ||
    !sheet.boundColumns.size
  )
    return;
  if (sheet.boundOriginals.has(row)) return;
  sheet.boundOriginals.set(row, boundView(sheet, row));
}

/** `getDirtyRows`: one entry per row that holds dirty cells, ascending. */
export function getDirtyRows(sheet: Worksheet): RowChangeInfo[] {
  const rows = new Set<number>();
  for (const [row] of sheet.dirty.entries())
    if (!isInsertedRow(sheet, row)) rows.add(row);
  const bound = Array.isArray(sheet.source) && sheet.boundColumns.size > 0;
  return [...rows]
    .sort((a, b) => a - b)
    .map((row) =>
      bound
        ? {
            row,
            item: boundView(sheet, row),
            originalItem:
              sheet.boundOriginals.get(row) ?? boundView(sheet, row),
          }
        : { row, item: null },
    );
}

/** `getInsertRows`: rows added since the last `clearPendingChanges`. */
export function getInsertRows(sheet: Worksheet): RowChangeInfo[] {
  const bound = Array.isArray(sheet.source) && sheet.boundColumns.size > 0;
  return sheet.insertedRows.values.map((row) => ({
    row,
    item: bound ? boundView(sheet, row) : null,
  }));
}

/** `getDeletedRows`: rows removed since the last `clearPendingChanges`. */
export function getDeletedRows(sheet: Worksheet): DeletedRowInfo[] {
  return sheet.deletedRows.values.map((row) => ({
    row,
    originalItem: sheet.deletedItems.get(row) ?? null,
  }));
}

/** Structural row change bookkeeping, called by `sheet-shifts.ts`. */
export function noteRowChange(
  sheet: Worksheet,
  index: number,
  count: number,
  removed: boolean,
): void {
  const shiftKeys = (map: Map<number, unknown>) => {
    const end = index + count;
    const next = new Map<number, unknown>();
    for (const [key, value] of map) {
      if (removed) {
        if (key >= index && key < end) continue;
        next.set(key >= end ? key - count : key, value);
      } else {
        next.set(key >= index ? key + count : key, value);
      }
    }
    map.clear();
    for (const [key, value] of next) map.set(key, value);
  };
  if (removed) {
    sheet.insertedRows.remove(index, count);
    sheet.deletedRows.add(index, count);
  } else {
    sheet.insertedRows.add(index, count);
    sheet.deletedRows.remove(index, count);
  }
  shiftKeys(sheet.boundOriginals);
}
