import type { Worksheet } from '../worksheet.ts';
import { coordinate, count } from '../sheet-common.ts';
import { _intersectsArray } from './array-intersection.ts';
import { Events } from '../events.ts';
import { shiftAreaStorage } from './shift-storage.ts';
import { noteRowChange } from '../sheet-state.ts';
import { shiftSheetReferences } from './references.ts';
import { VIEW } from './enums.ts';

export function shiftAxis(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  area: number,
  remove: boolean,
  emit = true,
  trackChanges = true,
): void {
  coordinate(index);
  count(amount);
  const layout =
      axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
    old = layout.count;
  if (index > old || (remove && index + amount > old))
    throw new RangeError('Invalid structural change');
  if (!amount) return;
  // TASK 134 probe `p.arraydelete2`: the trial refuses to cut a range that intersects a
  // dynamic-array formula (anchor or spill) — the operation stays a silent no-op and only
  // an `InvalidOperation` event with this exact message is reported.
  if (remove && area === VIEW && _intersectsArray(sheet, axis, index, amount)) {
    sheet._emit(Events.InvalidOperation, {
      message: 'Cannot change part of an array.',
    });
    return;
  }
  // Array-spill outputs are derived values; drop them before the shift so the
  // anchors re-spill instead of colliding with their own moved output.
  if (area === VIEW) sheet.calcEngine?.clearSpills?.(sheet);
  const property = `${remove ? 'delete' : 'add'}${axis === 'row' ? 'Rows' : 'Columns'}`;
  if (emit) {
    const changing = sheet.axisInfo(
      axis,
      index,
      area,
      property,
      old,
      amount,
      amount,
      true,
    );
    sheet._emit(
      axis === 'row' ? Events.RowChanging : Events.ColumnChanging,
      changing,
    );
    if (changing.cancel) return;
    // TASK 134 battery 6 (`batt6.addRows`/`deleteRows`/`addColumns`/`deleteColumns`) and probe
    // `ThreadedCommentChangedInternal`: every row/column shift also announces the trial's
    // internal threaded-comment re-position pass (args: `sheet` and `sheetName` only).
    sheet._emit(Events.ThreadedCommentChangedInternal, {
      sheet: sheet,
      sheetName: sheet.sheetName,
    });
  }
  shiftAreaStorage(sheet, axis, index, amount, remove, layout);
  if (layout === (axis === 'row' ? sheet.rows : sheet.cols)) {
    sheet.dirty.shift(axis, index, amount, remove);
    if (axis === 'row' && area === VIEW && trackChanges) {
      // TASK 132 (trial `t132-c1/c3`): a data-bound sheet splices the source array
      // with the row operation — inserting adds an empty record, deleting removes
      // the records, and `getDeletedRows` keeps reporting the removed live items.
      let removedRecords: Record<string, unknown>[] | undefined;
      if (Array.isArray(sheet.source)) {
        if (remove) removedRecords = sheet.source.splice(index, amount);
        else if (index <= sheet.source.length)
          sheet.source.splice(
            index,
            0,
            ...Array.from({ length: amount }, () => ({})),
          );
      }
      noteRowChange(sheet, index, amount, remove);
      if (removedRecords)
        removedRecords.forEach((item, i) =>
          sheet.deletedItems.set(index + i, item),
        );
    }
    sheet.comments._shift(axis, index, amount, remove);
    sheet.threadedComments._shift(axis, index, amount, remove);
    if (axis === 'row') sheet.rowOutlines._shift(index, amount, remove);
    else sheet.columnOutlines._shift(index, amount, remove);
  }
  if (area === VIEW)
    sheet.tables._shift(
      axis,
      index,
      amount,
      remove,
      sheet._resizeShifting === true,
    );
  if (emit) sheet.axisChanged(axis, index, area, property, old, amount, amount);
  else sheet.invalidateLayout();
  if (area === VIEW && !sheet._resizeShifting)
    shiftSheetReferences(sheet, axis, index, amount, remove);
  if (area === VIEW && sheet.calcEngine)
    sheet.calcEngine.adjustStructure?.(sheet, axis, index, amount, remove);
}
