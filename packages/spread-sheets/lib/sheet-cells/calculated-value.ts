import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function _setCalculatedValue(
  sheet: Worksheet,
  row: number,
  col: number,
  value: unknown,
  area = VIEW,
): void {
  const data =
    area === VIEW && sheet.viewAreaCache
      ? sheet.viewAreaCache
      : sheet.area(area);
  // A computed value replaces the stored cell value, so in the plain
  // (unbound, no data-range overlay) case the store already holds exactly
  // what `getValue` would return; reading it directly skips the full public
  // read path per recalculated cell.
  const direct =
    area === VIEW &&
    !sheet.hasBoundValues &&
    !sheet._dataRangesActive &&
    !sheet.extraJSON.dataRanges;
  const oldValue = direct
    ? (data.cells.getValue(row, col) ?? null)
    : sheet.getValue(row, col, area);
  let target = data.cells.get(row, col);
  if (!target) data.cells.set(row, col, (target = {}));
  target.value = value;
  if (area === VIEW) sheet.dirty.update(row, col, value);
  if (!Object.is(oldValue, value)) {
    sheet.parent?._renderer()?.invalidateCell(row, col);
    // TASK 134 battery 6 (`batt6.setFormula`, `batt6b.setArray`): recalculated cells announce
    // themselves on the trial as `RangeChanged` with `evaluateFormula` (action 6), grouped
    // per column run and flushed with the calculation batch — not as `ValueChanged`.
    if (
      area === VIEW &&
      (sheet._hasAnyListener(Events.RangeChanged) ||
        sheet.parent?._hasEvent(Events.RangeChanged))
    )
      (sheet._calcRangeChanges ??= []).push({ row, col });
    sheet.batch.invalidate();
  }
}
