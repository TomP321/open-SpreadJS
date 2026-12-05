import { activeRanges, activeSheet } from '../base.ts';
import {
  clearAll,
  clearContent,
  clearFormat,
  collapseCells,
  deleteColumns,
  deleteRows,
  insertColumns,
  insertRows,
  pasteShift,
  shiftCells,
} from '../sheet-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyCellStructureCommands: BuiltinAction = (
  d,
  name,
  args,
  sheet,
  _value,
) => {
  switch (name) {
    case 'clear':
    case 'clearAll':
      clearAll(d);
      return;
    case 'clearFormat':
      clearFormat(d);
      return;
    case 'clearContent':
      clearContent(d);
      return;
    case 'clearComments': {
      for (const range of activeRanges(sheet))
        sheet.comments.remove(range.row, range.col);
      return;
    }
    case 'insertSheetRows':
      insertRows(d);
      return;
    case 'insertSheetColumns':
      insertColumns(d);
      return;
    case 'deleteSheetRows':
      deleteRows(d);
      return;
    case 'deleteSheetColumns':
      deleteColumns(d);
      return;
    case 'insertCellsDialogApply': {
      const direction = String(args.direction ?? 'down');
      if (direction === 'down' || direction === 'right') {
        shiftCells(d, direction === 'down');
        return;
      }
      const sheet = activeSheet(d);
      for (const range of activeRanges(sheet)) {
        if (direction === 'row')
          sheet.addRows(Math.max(0, range.row), Math.max(1, range.rowCount));
        else if (direction === 'column')
          sheet.addColumns(Math.max(0, range.col), Math.max(1, range.colCount));
      }
      return;
    }
    case 'deleteCellsDialogApply': {
      const direction = String(args.direction ?? 'up');
      const sheet = activeSheet(d);
      for (const range of activeRanges(sheet)) {
        if (direction === 'row')
          sheet.deleteRows(Math.max(0, range.row), Math.max(1, range.rowCount));
        else if (direction === 'column')
          sheet.deleteColumns(
            Math.max(0, range.col),
            Math.max(1, range.colCount),
          );
      }
      if (direction === 'up' || direction === 'left')
        collapseCells(d, direction === 'up');
      return;
    }
    case 'insertCopiedCellsDirection':
      pasteShift(d, String(args.direction ?? 'down'), false);
      return;
    case 'insertCutCellsDirection':
      pasteShift(d, String(args.direction ?? 'down'), true);
      return;
    default:
      return unhandledAction;
  }
};
