import { applyFormatCells } from '../style-actions.ts';
import { commandData } from '../command-data.ts';
import { applyCellStyle } from '../cell-styles.ts';
import { clearConditional } from '../sheet-actions.ts';
import { applyTable } from '../data-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyCellValueStyleCommands: BuiltinAction = (
  d,
  name,
  args,
  sheet,
  value,
) => {
  switch (name) {
    case 'applyFormatCells':
      applyFormatCells(d, commandData(args));
      return;
    case 'editCell': {
      const row = Number(args.row),
        col = Number(args.col),
        text = String(args.value ?? '');
      if (text.startsWith('=')) sheet.setFormula(row, col, text);
      else sheet.setValue(row, col, text === '' ? null : text);
      return;
    }
    case 'clearCellRules':
      clearConditional(d, false);
      return;
    case 'clearSheetRules':
      clearConditional(d, true);
      return;
    /* Trial (TASK 75 r5 probe `.probe/t75r5/p9.json`): the gallery tile passes the theme as the
     * command value; a BARE execute applies nothing (ours used to apply `medium2`, which then
     * threw "The tables cannot be intersected." on a selection inside an existing table). */
    /* TASK 144 (battery `formatTableListContent` with the `{}` payload): a gallery execute
     * without a style name creates the table but writes NO `style` member (the trial's
     * "None" entry); the list items pass their style name as before. */
    case 'formatTableListContent':
      if (value === undefined) return;
      applyTable(d, typeof value === 'string' ? value : '');
      return;
    /* Trial (TASK 75 sweep): the Cell Styles gallery applies a chosen named style;
     * a bare execute (no name) is a no-op. */
    case 'cellStylesListContent':
      if (value === undefined) return;
      applyCellStyle(d, String(value));
      return;
    default:
      return unhandledAction;
  }
};
