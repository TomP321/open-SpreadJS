import { activeRanges, activeSheet, currentStyle } from '../base.ts';
import {
  applyStyle,
  H,
  setAlignment,
  setOrientation,
} from '../style-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyAlignmentCommands: BuiltinAction = (
  d,
  name,
  _args,
  _sheet,
  value,
) => {
  switch (name) {
    case 'topAlign':
      setAlignment(d, 'vAlign', H.top);
      return;
    case 'middleAlign':
      setAlignment(d, 'vAlign', H.middle);
      return;
    case 'bottomAlign':
      setAlignment(d, 'vAlign', H.bottom);
      return;
    case 'leftAlign':
      setAlignment(d, 'hAlign', H.left);
      return;
    case 'centerAlign':
      setAlignment(d, 'hAlign', H.center);
      return;
    case 'rightAlign':
      setAlignment(d, 'hAlign', H.right);
      return;
    case 'decreaseIndent': {
      const n = Number(currentStyle(d).textIndent ?? 0);
      applyStyle(d, 'textIndent', Math.max(0, n - 1));
      applyStyle(d, 'textOrientation', 0);
      return;
    }
    case 'increaseIndent': {
      const n = Number(currentStyle(d).textIndent ?? 0);
      applyStyle(d, 'textIndent', n + 1);
      applyStyle(d, 'textOrientation', 0);
      return;
    }
    /* Trial (TASK 75 sweep): Wrap Text is a setter driven by the checkbox value;
     * a bare execute (no value) leaves the workbook untouched. TASK 144 (battery wrapText):
     * the trial writes the payload VERBATIM (`{}` serialises as `{}`, not `true`) and
     * materialises the wrapped rows' auto height (`rows: [{size:21}×5]` — the trial's
     * 11pt single-line fit, exactly what `autoRowHeight` measures). */
    case 'wrapText':
      if (value === undefined) return;
      applyStyle(d, 'wordWrap', value);
      if (Boolean(value)) {
        const sheetW = activeSheet(d);
        for (const range of activeRanges(sheetW))
          for (
            let row = Math.max(0, range.row);
            row < Math.max(0, range.row) + Math.max(1, range.rowCount);
            row++
          )
            sheetW.autoFitRow(row);
      }
      return;
    case 'angleCounterclockwise':
      setOrientation(d, 45);
      return;
    case 'angleClockwise':
      setOrientation(d, -45);
      return;
    case 'verticalText':
      setOrientation(d, 0, true);
      return;
    case 'rotateTextUp':
      setOrientation(d, 90);
      return;
    case 'rotateTextDown':
      setOrientation(d, -90);
      return;
    default:
      return unhandledAction;
  }
};
