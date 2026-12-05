import { topCell } from '../base.ts';
import { applyFormatPainter } from '../style-actions.ts';
import { insertLinkedPicture, pasteClipboard } from '../clipboard-actions.ts';
import { fillDirection } from '../sheet-actions.ts';
import { armFormatPainter } from '../format-painter.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyFillClipboardCommands: BuiltinAction = (
  d,
  name,
  _args,
  sheet,
  _value,
) => {
  switch (name) {
    case 'down':
    case 'editingFillDown':
      fillDirection(d, 'down');
      return;
    case 'up':
      fillDirection(d, 'up');
      return;
    case 'left':
      fillDirection(d, 'left');
      return;
    case 'right':
      fillDirection(d, 'right');
      return;
    /* TASK 107 (measured on the trial's Clipboard group, `.probe/t107`): the Format Painter is a
     * check-box button — one click ARMS it (checked), a second click while it is armed switches
     * it OFF, and a real double click leaves it checked and locks it for repeated painting (the
     * trial painted three consecutive target cells and the button stayed checked). */
    case 'formatPainter':
      armFormatPainter(d, () =>
        sheet.getActualStyle(topCell(sheet).row, topCell(sheet).col),
      );
      return;
    case 'applyFormatPainter':
      applyFormatPainter(d);
      return;
    case 'pasteAll':
      pasteClipboard(d, 'all');
      return;
    /* Trial (TASK 75 r4): the official registry spells the formula-paste command
     * `pasteFormula` (singular) as well as `pasteFormulas`; both paste the clipboard. */
    case 'pasteFormula':
    case 'pasteFormulas':
      pasteClipboard(d, 'formulas');
      return;
    case 'pasteFormulasAndFormatting':
      pasteClipboard(d, 'formulas-format');
      return;
    case 'pasteFormulaAndNumberFormat':
      pasteClipboard(d, 'formulas-numberformat');
      return;
    case 'pasteKeepSourceFormatting':
      pasteClipboard(d, 'source-theme');
      return;
    case 'pasteNoBorders':
      pasteClipboard(d, 'no-borders');
      return;
    case 'pasteColumnWidth':
    case 'pasteColumnWidths':
      pasteClipboard(d, 'column-widths');
      return;
    case 'pasteTranspose':
      pasteClipboard(d, 'transpose');
      return;
    case 'pasteValues':
      pasteClipboard(d, 'values');
      return;
    case 'pasteValuesAndFormatting':
      pasteClipboard(d, 'values-format');
      return;
    case 'pasteValueAndNumberFormat':
      pasteClipboard(d, 'values-numberformat');
      return;
    case 'pasteValueAndSourceFormat':
      pasteClipboard(d, 'values-sourceformat');
      return;
    case 'pasteFormatting':
      pasteClipboard(d, 'formatting');
      return;
    case 'pasteComments':
      pasteClipboard(d, 'comments');
      return;
    case 'pasteValidation':
      pasteClipboard(d, 'validation');
      return;
    case 'pasteLink':
      /* Trial (TASK 77 sweep + probe): Paste Link never writes values/styles of its own — the
       * pasted block becomes per-cell formulas referencing the source cells (shared group in
       * JSON). Both trial buttons in this menu are permanently disabled, so this path is only
       * reachable programmatically. */
      pasteClipboard(d, 'links');
      return;
    case 'pasteLinkedPicture':
      insertLinkedPicture(d);
      return;
    default:
      return unhandledAction;
  }
};
