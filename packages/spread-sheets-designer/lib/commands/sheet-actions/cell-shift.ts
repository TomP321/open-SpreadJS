import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { StorageType, Workbook } from '../../core-internals.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function insertRows(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const row = Math.max(0, range.row);
    sheet.addRows(row, Math.max(1, range.rowCount));
  }
}
export function insertColumns(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    sheet.addColumns(Math.max(0, range.col), Math.max(1, range.colCount));
}
export function deleteRows(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of [...activeRanges(sheet)].reverse())
    sheet.deleteRows(Math.max(0, range.row), Math.max(1, range.rowCount));
}
export function deleteColumns(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of [...activeRanges(sheet)].reverse())
    sheet.deleteColumns(Math.max(0, range.col), Math.max(1, range.colCount));
}

/**
 * Insert cells (shift down/right): trial semantics — only the selection's column/row band moves,
 * formula references pointing into the moved cells follow (see `_shiftRowsInColumns`).
 */
export function shiftCells(d: Designer, down: boolean): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rc = Math.max(1, range.rowCount),
      cc = Math.max(1, range.colCount);
    if (down) internals(sheet)._shiftRowsInColumns(r, rc, c, c + cc - 1, false);
    else internals(sheet)._shiftColumnsInRows(c, cc, r, r + rc - 1, false);
  }
}

/** Delete → Shift cells up/left: pull the surrounding band cells into the cleared range. */
export function collapseCells(d: Designer, up: boolean): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rc = Math.max(1, range.rowCount),
      cc = Math.max(1, range.colCount);
    if (up) internals(sheet)._shiftRowsInColumns(r, rc, c, c + cc - 1, true);
    else internals(sheet)._shiftColumnsInRows(c, cc, r, r + rc - 1, true);
  }
}

/** Insert Copied/Cut Cells...: make room at the anchor, then paste the clipboard range into it. */
export function pasteShift(d: Designer, direction: string, cut: boolean): void {
  const sheet = activeSheet(d);
  const source = internals(sheet)._clipboardSource?.();
  if (!source) return;
  const wb: Workbook = d.getWorkbook();
  const from =
    wb.sheets.find((item) => item.name() === source.sheetName) ?? sheet;
  const range = activeRanges(sheet)[0] ?? {
    row: sheet.getActiveRowIndex(),
    col: sheet.getActiveColumnIndex(),
    rowCount: 1,
    colCount: 1,
  };
  const r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  // Trial: the shift covers the copied rectangle's column/row band only and references pointing
  // into the moved cells follow the move (unlike full-row `addRows` this keeps other columns).
  if (direction === 'right')
    internals(sheet)._shiftColumnsInRows(
      c,
      source.colCount,
      r,
      r + source.rowCount - 1,
      false,
    );
  else
    internals(sheet)._shiftRowsInColumns(
      r,
      source.rowCount,
      c,
      c + source.colCount - 1,
      false,
    );
  // GC.Spread.Sheets.CopyToOptions.all — Insert Copied Cells pastes content and formatting.
  sheet.copyTo(
    source.row,
    source.col,
    r,
    c,
    source.rowCount,
    source.colCount,
    65535,
  );
  // The clear mask combines flags rather than naming a single StorageType member.
  if (cut && from === sheet)
    from.clear(
      source.row,
      source.col,
      source.rowCount,
      source.colCount,
      3,
      15 as StorageType,
    );
  internals(sheet)._clipboardClear?.();
}
