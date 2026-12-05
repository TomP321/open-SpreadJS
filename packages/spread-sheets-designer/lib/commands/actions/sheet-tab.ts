import { internals } from '../../core-internals.ts';
import { activeSheet } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applySheetTabCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'setSheetTabColor': {
      /* TASK 157 item 2 (`.probe/t157/k65-tabcolor-single.mjs`, 19.2.5 trial): picking a swatch in
       * the sheet-tab menu's Tab Color gallery stores the THEME NAME (`"Accent 1"`, a tinted cell
       * stores the tinted name) in the sheet option `sheetTabColor`, serializes it into the sheet
       * JSON under the same key, and records `Designer.setSheetTabColor` in the undo stack. */
      const wb = d.getWorkbook();
      const sheet =
        (typeof args.sheetName === 'string'
          ? wb.getSheetFromName(args.sheetName)
          : undefined) ?? activeSheet(d);
      // `tabColor()` without a value only reads: "No Color" has to pass the empty string to clear the option.
      internals(sheet).tabColor(
        args.color === null || args.color === undefined
          ? ''
          : String(args.color),
      );
      return;
    }
    default:
      return unhandledAction;
  }
};
