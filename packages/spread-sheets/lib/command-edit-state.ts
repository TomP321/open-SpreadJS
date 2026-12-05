import { Range } from './primitives.ts';
import type { CommandOptions } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';
import { object } from './serialization.ts';
import { captureEditStyle } from './command-edit-style.ts';

export function restoreEditState(
  wb: Workbook,
  sheet: Worksheet,
  options: CommandOptions,
): void {
  const restoreSel = object(options._beforeSel);
  if (Array.isArray(restoreSel.sel)) {
    // The selection snapshot written by captureEditState stores rows of coordinates.
    const ranges = (restoreSel.sel as unknown[][]).map(
      (s) => new Range(Number(s[0]), Number(s[1]), Number(s[2]), Number(s[3])),
    );
    if (ranges.length) {
      sheet.setSelection(
        ranges[0].row,
        ranges[0].col,
        ranges[0].rowCount,
        ranges[0].colCount,
      );
      for (const extra of ranges.slice(1))
        sheet.addSelection(
          extra.row,
          extra.col,
          extra.rowCount,
          extra.colCount,
        );
    }
    if (restoreSel.activeRow !== undefined)
      sheet.activeRow = Number(restoreSel.activeRow);
    if (restoreSel.activeCol !== undefined)
      sheet.activeCol = Number(restoreSel.activeCol);
  }
  wb.setActiveSheet(sheet.name());
}

export function captureEditState(
  sheet: Worksheet,
  options: CommandOptions,
  row: number,
  col: number,
  isUndo: boolean | undefined,
  replayed: boolean,
): void {
  if (!isUndo && !replayed)
    options._before = {
      value: sheet.getValue(row, col),
      formula: sheet.getFormula(row, col),
      style: captureEditStyle(sheet, row, col),
    };
  // TASK 139 (battery `ui.type_enter` official `afterUndo`: selection/active move DOWN on
  // Enter and the trial's undo restores them to the pre-edit cell): the entry remembers the
  // selection state as it was when the commit ran.
  if (!isUndo && !Object.hasOwn(options, '_beforeSel')) {
    options._beforeSel = {
      sel: (sheet.getSelections() || []).map((x) => [
        x.row,
        x.col,
        x.rowCount,
        x.colCount,
      ]),
      activeRow: sheet.activeRow,
      activeCol: sheet.activeCol,
    };
  }
}
