/* Workbook event binding of the Designer: (re)binds the event types that make
 * the ribbon, formula bar and panels refresh, the cell-button command bridge
 * and the format-painter / range-pick SelectionChanged handler. The class
 * method is a thin wrapper around `bindDesignerWorkbookEvents`. */
import type { DesignerApi as Designer } from './designer-api.ts';
import {
  installProtectedCellAlert,
  installTabRenameAlert,
} from './designer-sheet-dialogs.ts';
import { invalidateChartLauncherState } from './commands/insert.ts';
import { bindRefreshEvents } from './designer-events/refresh.ts';
import { bindFileModifiedEvents } from './designer-events/file-modified.ts';
import { bindCommentHistory } from './designer-events/comment-history.ts';
import { bindPivotEvents } from './designer-events/pivot-events.ts';
import { bindShapeAndButtonEvents } from './designer-events/shape-button.ts';
import { bindSelectionEvents } from './designer-events/selection.ts';
import { bindValidationEvents } from './designer-events/validation.ts';

export { pivotFieldListFollowSelection } from './designer-events/pivot-follow.ts';

export function bindDesignerWorkbookEvents(d: Designer): void {
  // TASK 158 (battery `protect_locked`): the core asks the Designer to show the trial's
  // protected-sheet alert when an edit lands on a locked cell.
  installProtectedCellAlert(d);
  for (const [type, handler] of d._workbookHandlers) {
    try {
      d.getWorkbook().unbind(type, handler);
    } catch {
      /* ignore */
    }
  }
  d._workbookHandlers = [];
  const events = d.gc.Spread.Sheets.Events;
  bindRefreshEvents(d, events);
  bindFileModifiedEvents(d, events);
  // TASK 70: an active-sheet switch always takes the new sheet's selection into the chart rule.
  try {
    d.getWorkbook().bind(events.ActiveSheetChanged, () => {
      invalidateChartLauncherState(d);
      installProtectedCellAlert(d);
    });
  } catch {
    /* ignore */
  }
  bindCommentHistory(d, events);
  // TASK 110: when the core's inline sheet-tab rename editor opens (double-click or the
  // context-menu Rename), make sure the renderer carries the alert hook — an invalid commit must
  // show the "SpreadJS Designer" message. The view may not exist yet at Designer construction,
  // so the hook is (re)installed here as well.
  try {
    d.getWorkbook().bind(events.SheetTabDoubleClick, () => {
      installTabRenameAlert(d);
    });
  } catch {
    /* ignore */
  }
  bindPivotEvents(d, events);
  bindShapeAndButtonEvents(d, events);
  bindSelectionEvents(d, events);
  bindValidationEvents(d, events);
}
