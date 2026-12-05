import { applyStyle } from '../style-actions.ts';
import {
  autoFitColumn,
  autoFitRow,
  deleteSheet,
  hideColumns,
  hideRows,
  insertSheet,
  shiftCells,
  sortSelection,
  toggleFilter,
  applyTransformCells,
} from '../sheet-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applySheetEditingCommands: BuiltinAction = (
  d,
  name,
  args,
  sheet,
  _value,
) => {
  switch (name) {
    case 'transformCells':
      applyTransformCells(d, String(args.expression ?? ''));
      return;
    case 'insertSheet':
      insertSheet(d);
      return;
    case 'deleteSheet':
      deleteSheet(d);
      return;
    case 'insertCopiedCells':
    case 'insertCutCells':
      shiftCells(d, true);
      return;
    case 'deleteCells':
      shiftCells(d, false);
      return;
    case 'autoFitColumnWidth':
      autoFitColumn(d);
      return;
    case 'autoFitRowHeight':
      autoFitRow(d);
      return;
    case 'hideRows':
      hideRows(d, true);
      return;
    case 'unHideRows':
      hideRows(d, false);
      return;
    case 'hideColumns':
      hideColumns(d, true);
      return;
    case 'unHideColumns':
      hideColumns(d, false);
      return;
    case 'lockCells':
      applyStyle(d, 'locked', true);
      return;
    case 'unLockCells':
      applyStyle(d, 'locked', false);
      return;
    case 'sortAZ':
    case 'sortAZData':
      sortSelection(d, true);
      return;
    case 'sortZA':
    case 'sortZAData':
      sortSelection(d, false);
      return;
    case 'setFilter':
    case 'setFilterData':
      toggleFilter(d);
      return;
    case 'clearFilter':
    case 'clearFilterData':
      sheet.rowFilter()?.unfilter();
      return;
    case 'reapplyFilter':
    case 'reapplyFilterData': {
      const f = sheet.rowFilter();
      f?.filter();
      return;
    }
    default:
      return unhandledAction;
  }
};
