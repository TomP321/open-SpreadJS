import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

export function _sameRanges(
  a: { row: number; col: number; rowCount: number; colCount: number }[],
  b: { row: number; col: number; rowCount: number; colCount: number }[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every((r, i) => {
    const o = b[i];
    return (
      r.row === o.row &&
      r.col === o.col &&
      r.rowCount === o.rowCount &&
      r.colCount === o.colCount
    );
  });
}

/**
 * TASK 134 battery 6 (probe `SelectionChangedForPresenceInternal` group): the trial's selection
 * bookkeeping announces every programmatic selection recomputation through the runtime-internal
 * `SelectionChangedForPresenceInternal`: one event when the selection stays identical (span
 * renormalization, `batt6.addSpan`), a clear-then-set pair when it changes (`batt6.setSelection`,
 * `batt6.setDataSource`).
 */
export function announceSelectionPresence(
  sheet: Worksheet,
  oldSelections: Range[],
  newSelections: Range[],
): void {
  const fire = (oldRange: Range[], newRange: Range[]): void =>
    sheet._emit('SelectionChangedForPresenceInternal', {
      sheet: sheet,
      sheetName: sheet.sheetName,
      oldSelections: oldRange,
      newSelections: newRange,
    });
  if (_sameRanges(oldSelections, newSelections)) {
    fire(oldSelections, newSelections);
    return;
  }
  fire(oldSelections, []);
  fire([], newSelections);
}
