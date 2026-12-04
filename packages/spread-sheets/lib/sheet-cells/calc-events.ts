import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';
import { Events } from '../events.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/**
 * TASK 134 battery 6 (`batt6b.setArray`, `batt6.setFormula`): the trial announces a
 * recalculation burst as one `RangeChanged` per contiguous column run
 * (`evaluateFormula` action), not per cell and not as `ValueChanged`.
 */
export function _emitCalcRangeChanges(sheet: Worksheet): void {
    const changes = sheet._calcRangeChanges;
    if (!changes || !changes.length) {
      if (changes) changes.length = 0;
      return;
    }
    sheet._calcRangeChanges = [];
    changes.sort((a, b) => a.col - b.col || a.row - b.row);
    const action = GC.Spread.Sheets.RangeChangedAction.evaluateFormula;
    for (let i = 0; i < changes.length;) {
      const col = changes[i].col;
      let rowCount = 1;
      while (i + rowCount < changes.length && changes[i + rowCount].col === col && changes[i + rowCount].row === changes[i].row + rowCount) rowCount++;
      const changedCells = changes.slice(i, i + rowCount).map((c) => ({ row: c.row, col: c.col, sheetArea: VIEW }));
      sheet._emit(Events.RangeChanged, {
        sheet: sheet,
        sheetName: sheet.sheetName,
        row: changes[i].row,
        col,
        rowCount,
        colCount: 1,
        changedCells,
        action,
        isUndo: sheet.parent?._isUndoing() ?? false,
      });
      i += rowCount;
    }
}
