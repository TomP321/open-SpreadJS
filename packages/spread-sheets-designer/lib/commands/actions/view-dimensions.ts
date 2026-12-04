import { activeRanges } from '../base.ts';
import { freezePanes } from '../sheet-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyViewDimensionCommands: ExtraAction = (d, name, args, sheet) => {
  switch (name) {
    case 'freezePanes': case 'freezeTopRow': case 'freezeFirstColumn': case 'freezeBottomRow': case 'freezeLastColumn': freezePanes(d, name); return;
    case 'unfreezePanes': sheet.frozenRowCount(0); sheet.frozenColumnCount(0); sheet.frozenTrailingRowCount(0); sheet.frozenTrailingColumnCount(0); return;
    /* Trial (TASK 75 sweep): the ribbon applies Show Formulas with the property name;
     * a bare `execute(designer)` leaves the sheet alone. */
    case 'showFormulas': if (args.propertyName === undefined) return; sheet.options.showFormulas = !sheet.options.showFormulas; return;
    case 'pageLayoutViewGridlines': sheet.options.gridline.showVerticalGridline = !sheet.options.gridline.showVerticalGridline; sheet.options.gridline.showHorizontalGridline = sheet.options.gridline.showVerticalGridline; return;
    case 'pageLayoutViewHeadings': {
      const next = !sheet.options.rowHeaderVisible; sheet.options.rowHeaderVisible = next; sheet.options.colHeaderVisible = next; return;
    }
    case 'showHideRowHeader': sheet.options.rowHeaderVisible = !sheet.options.rowHeaderVisible; return;
    case 'showHideColumnHeader': sheet.options.colHeaderVisible = !sheet.options.colHeaderVisible; return;
    case 'showHideVGridLine': sheet.options.gridline.showVerticalGridline = !sheet.options.gridline.showVerticalGridline; return;
    case 'showHideHGridLine': sheet.options.gridline.showHorizontalGridline = !sheet.options.gridline.showHorizontalGridline; return;
    case 'showHideTabStrip': {
      const wb = d.getWorkbook(); wb.options.tabStripVisible = !wb.options.tabStripVisible; return;
    }
    case 'showHideNewTab': {
      const wb = d.getWorkbook(); wb.options.newTabVisible = !wb.options.newTabVisible; return;
    }
    case 'defaultRowHeight': sheet.setRowHeight(Math.max(0, activeRanges(sheet)[0].row), sheet.defaults.rowHeight as number); return;
    case 'defaultColumnWidth': sheet.setColumnWidth(Math.max(0, activeRanges(sheet)[0].col), sheet.defaults.colWidth as number); return;
    case 'setDimensionSize': {
      const isRow = args.axis === 'row';
      for (const range of activeRanges(sheet)) {
        const start = Math.max(0, isRow ? range.row : range.col);
        const count = isRow ? range.rowCount : range.colCount;
        const end = count < 0 ? (isRow ? sheet.getRowCount() : sheet.getColumnCount()) : start + count;
        for (let index = start; index < end; index++) {
          if (isRow) sheet.setRowHeight(index, args.value as number);
          else sheet.setColumnWidth(index, args.value as number);
        }
      }
      return;
    }
    /* TASK 68: Standard Height / Standard Width write the sheet default; the
     * public `setRowHeight(-1)` / `setColumnWidth(-1)` form is the documented way. */
    case 'setDefaultDimensionSize': {
      if (args.axis === 'row') sheet.setRowHeight(-1, args.value as number);
      else sheet.setColumnWidth(-1, args.value as number);
      return;
    }
    default: return unhandledAction;
  }
};
