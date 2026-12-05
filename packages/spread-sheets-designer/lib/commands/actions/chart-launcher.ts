import { showInsertChartDialog } from '../insert.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyChartLauncherCommand: ExtraAction = (
  d,
  name,
  _args,
  _sheet,
) => {
  switch (name) {
    case 'insertChart': {
      /* TASK 109 (re-measured on the trial 2026-11-24): the big Charts button is a PLAIN
       * button (50x80, no caret: `gc-designer-ribbon-button`, aria "Insert Chart") and its
       * click opens the trial's `insertChartDlgTemplate` DIALOG — 658x568, the same
       * category/tile list as Change Chart Type (Column..Combo, 13 categories) plus the
       * "Choose the chart type and axis for your data series" table for Combo, OK/Cancel.
       * OK inserts `Chart 1` 480x300 anchored one row below the selection top, 20 px right
       * of the selection, and leaves it selected. (An earlier round of this task guessed a
       * 37-tile gallery menu; the trial measurement above replaces that.) */
      showInsertChartDialog(d);
      return;
    }
    default:
      return unhandledAction;
  }
};
