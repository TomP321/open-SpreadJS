import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import type { DirtyCell } from '../sheet-common.ts';

export function clearPendingChanges(
  sheet: Worksheet,
  info: {
    row?: number;
    col?: number;
    rowCount?: number;
    colCount?: number;
    clearType?: number;
  } = {},
): void {
  // TASK 132 (trial `t132-cpc`, ClearPendingChangeType dirty=1/insert=2/delete=4):
  // the mask selects which pending-change lists are cleared; default is dirty only,
  // a no-argument call clears everything.
  const mask =
    info.clearType ??
    (info.row === undefined &&
    info.col === undefined &&
    info.rowCount === undefined &&
    info.colCount === undefined
      ? 7
      : 1);
  const range = new Range(
    info.row ?? 0,
    info.col ?? 0,
    info.rowCount ?? sheet.rows.count,
    info.colCount ?? sheet.cols.count,
  );
  if (mask & 1) {
    for (const [r, c] of sheet.dirty.entries())
      if (range.contains(r, c)) sheet.dirty.set(r, c, undefined);
    if (
      info.row === undefined &&
      info.col === undefined &&
      info.rowCount === undefined &&
      info.colCount === undefined
    )
      sheet.boundOriginals.clear();
  }
  if (mask & 2)
    sheet.insertedRows.remove(range.row, Math.max(1, range.rowCount));
  if (mask & 4) {
    sheet.deletedRows.remove(range.row, Math.max(1, range.rowCount));
    for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++)
      sheet.deletedItems.delete(r);
  }
}

export function markDirty(
  sheet: Worksheet,
  row: number,
  col: number,
  oldValue: unknown,
  newValue: unknown,
): void {
  if (sheet.dirtyDepth) return;
  sheet.dirty.record(row, col, oldValue, newValue);
}

export function isDirty(sheet: Worksheet): boolean {
  return sheet.dirty.size > 0;
}

export function hasPendingChanges(sheet: Worksheet): boolean {
  return sheet.isDirty();
}

export function getDirtyCells(
  sheet: Worksheet,
  row = 0,
  col = 0,
  rowCount = sheet.rows.count,
  colCount = sheet.cols.count,
): DirtyCell[] {
  const range = new Range(row, col, rowCount, colCount);
  return [...sheet.dirty.entries()]
    .filter(([r, c]) => range.contains(r, c))
    .map(([, , v]) => ({ ...v }));
}

export function suspendDirty(sheet: Worksheet): void {
  sheet.dirtyDepth++;
}

export function resumeDirty(sheet: Worksheet): void {
  sheet.dirtyDepth = Math.max(0, sheet.dirtyDepth - 1);
}

export function isDirtySuspended(sheet: Worksheet): boolean {
  return sheet.dirtyDepth > 0;
}
