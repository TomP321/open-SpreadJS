import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { selectionBounds } from '../commands/base.ts';
import { subtotalDataFromSelection } from '../dialogs/DataDialogs.tsx';
import { currentRegion, sheetHasOutlines } from '../data-engine.ts';
import { messageText } from '../resolve.ts';

/**
 * TASK 108 (trial probe): the Group.../Ungroup... dialogs — one card, Rows/Columns radios,
 * OK commits one outline level over the selection. Ungroup drops one level inside the range
 * and keeps surrounding levels (the trial's `ungroupRange`).
 */
export function showGroupDialog(d: Designer, kind: 'group' | 'ungroup'): void {
  const sheet = activeSheet(d);
  const selection = sheet.getSelections()[0];
  const wholeRows = !!selection && selection.row >= 0 && selection.col < 0;
  const wholeColumns = !!selection && selection.row < 0;
  // TASK 108 (trial probe): with whole rows (or whole columns) already selected the trial
  // does NOT ask — the axis is known and it groups/ungroups that selection directly.
  // The Rows/Columns dialog appears only for a plain cell range.
  if (wholeRows || wholeColumns) {
    const axis = wholeColumns ? 'columns' : 'rows';
    d.runUndoable(kind === 'group' ? 'applyGroup' : 'applyUngroup', {
      data: { axis },
    });
    d.invalidate();
    return;
  }
  const data: Record<string, unknown> = { axis: 'rows' };
  d.showDialog(
    kind,
    data,
    (submitted) =>
      d.runUndoable(kind === 'group' ? 'applyGroup' : 'applyUngroup', {
        data: submitted,
      }),
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, kind, kind === 'group' ? 'Group' : 'Ungroup'),
          3,
        );
    },
  );
}
export function showSubtotal(d: Designer): void {
  /* TASK 158 (`.probe/t158/probe-official4.mjs`): the trial refuses with a message box
   * BEFORE opening the dialog when the selection covers a single row:
   * "This can't be applied to the selected range. Select more than one row for range and
   * try again." (title "SpreadJS Designer", OK button only). */
  if (selectionBounds(activeSheet(d)).rowCount < 2) {
    d.showMessageBox(
      messageText(
        d,
        'subtotalInvalidRange',
        "This can't be applied to the selected range. Select more than one row for range and try again.",
      ),
      'SpreadJS Designer',
      2,
    );
    return;
  }
  const data = subtotalDataFromSelection(d);
  d.showDialog(
    TemplateNames.SubTotalDialogTemplate ?? 'subTotalDialogTemplate',
    data,
    (submitted) => d.runUndoable('applySubtotal', { data: submitted }),
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'subtotal', 'Subtotal'),
          3,
        );
    },
  );
}
/** The Subtotal dialog's Remove button: strip subtotal rows and outlines. */
export function removeSubtotalsNow(d: Designer, data?: DialogData): void {
  void data;
  d.runUndoable('removeSubtotals', {});
}
/** Group ▸ Auto Outline; the trial asks before touching an existing outline. */
export function showAutoOutline(d: Designer): void {
  const sheet = activeSheet(d);
  const run = (): void => {
    const selection = activeRanges(sheet)[0];
    const bounds = {
      row: Math.max(0, selection.row),
      col: Math.max(0, selection.col),
      rowCount:
        selection.rowCount < 0
          ? sheet.getRowCount() - selection.row
          : Math.max(1, selection.rowCount),
      colCount:
        selection.colCount < 0
          ? sheet.getColumnCount() - selection.col
          : Math.max(1, selection.colCount),
    };
    const region =
      bounds.rowCount === 1 && bounds.colCount === 1
        ? currentRegion(sheet, bounds)
        : bounds;
    d.runUndoable('autoOutlineApply', { data: { region } });
  };
  if (sheetHasOutlines(sheet))
    d.showMessageBox(
      messageText(d, 'modifyOutline', 'Modify existing outline?'),
      'SpreadJS Designer',
      2,
      () => run(),
    );
  else run();
}
