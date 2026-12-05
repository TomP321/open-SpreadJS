import { internals } from '../../core-internals.ts';
import { topCell } from '../base.ts';
import { patchBackground } from '../page-layout-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyPageBreakBackgroundCommands: ExtraAction = (
  _d,
  name,
  _args,
  sheet,
) => {
  switch (name) {
    case 'insertPageBreak': {
      // Trial (TASK 75 r3 probe): sets both breaks at the active cell unconditionally —
      // even row/column 0 — and leaves PrintLineVisible untouched.
      const { row, col } = topCell(sheet);
      sheet.setRowPageBreak(row, true);
      sheet.setColumnPageBreak(col, true);
      return;
    }
    case 'removePageBreak': {
      const { row, col } = topCell(sheet);
      sheet.setRowPageBreak(row, false);
      sheet.setColumnPageBreak(col, false);
      return;
    }
    case 'resetAllPageBreaks': {
      const breaks = internals(sheet)._manualPageBreaks();
      for (const row of breaks.rows) sheet.setRowPageBreak(row, false);
      for (const col of breaks.cols) sheet.setColumnPageBreak(col, false);
      return;
    }
    // TASK 110: the trial swaps the Background button for "Delete Background" once a worksheet
    // background exists; that command clears it through the public API.
    case 'deleteWorksheetBackground':
      sheet.backgroundImage('');
      return;
    case 'worksheetBackgroundRepeat': {
      const info = internals(sheet).getBackgroundImageInfo();
      patchBackground(sheet, {
        layout: info.option.layout === 'repeat' ? 'none' : 'repeat',
      });
      return;
    }
    case 'worksheetBackgroundOverContent': {
      const info = internals(sheet).getBackgroundImageInfo();
      patchBackground(sheet, {
        paintOrder:
          info.option.paintOrder === 'over-content' ? 'normal' : 'over-content',
      });
      return;
    }
    default:
      return unhandledAction;
  }
};
