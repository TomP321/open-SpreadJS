import { internals, tableInternals } from '../../core-internals.ts';
import { activeSheet } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyTableStructureCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'tableInsert': {
      const sheet = activeSheet(d);
      const count = Math.max(1, Number(args.count) || 1);
      const table = sheet.tables.findByName(String(args.table ?? ''));
      const ti = table ? tableInternals(table) : undefined;
      if (args.where === 'columns') {
        if (ti?._growColCount) {
          const rg = table.range();
          internals(sheet)._shiftColumnsInRows(
            Math.max(0, Number(args.at) || 0),
            count,
            rg.row,
            rg.row + rg.rowCount - 1,
            false,
          );
          ti._growColCount(count);
        } else sheet.addColumns(Math.max(0, Number(args.at) || 0), count);
      } else if (ti?._growRowCount) {
        // Trial: Table Rows Above inserts inside the table's column band only — cells in other
        // columns keep their addresses (references still adjust) and the sheet row count is
        // unchanged.
        const rg = table.range();
        internals(sheet)._shiftRowsInColumns(
          Math.max(0, Number(args.at) || 0),
          count,
          rg.col,
          rg.col + rg.colCount - 1,
          false,
        );
        ti._growRowCount(count);
      } else sheet.addRows(Math.max(0, Number(args.at) || 0), count);
      return;
    }
    case 'tableDelete': {
      const sheet = activeSheet(d);
      const count = Math.max(1, Number(args.count) || 1);
      const table = sheet.tables.findByName(String(args.table ?? ''));
      const ti = table ? tableInternals(table) : undefined;
      const rg = table ? table.range() : null;
      if (args.what === 'columns') {
        if (ti?._growColCount && rg && rg.rowCount > count) {
          internals(sheet)._shiftColumnsInRows(
            Math.max(0, Number(args.at) || 0),
            count,
            rg.row,
            rg.row + rg.rowCount - 1,
            true,
          );
          ti._growColCount(-count);
        } else sheet.deleteColumns(Math.max(0, Number(args.at) || 0), count);
      } else if (ti?._growRowCount && rg && rg.rowCount > count) {
        internals(sheet)._shiftRowsInColumns(
          Math.max(0, Number(args.at) || 0),
          count,
          rg.col,
          rg.col + rg.colCount - 1,
          true,
        );
        ti._growRowCount(-count);
      } else sheet.deleteRows(Math.max(0, Number(args.at) || 0), count);
      return;
    }
    case 'toggleTableTotalsRow': {
      const sheet = activeSheet(d);
      const table = sheet.tables.findByName(String(args.table ?? ''));
      const ti = table ? tableInternals(table) : undefined;
      if (!ti?._growRowCount && !table?.showFooter) return;
      const showing = !!table.showFooter();
      const rg = table.range();
      const colStart = rg.col,
        colEnd = rg.col + rg.colCount - 1;
      if (showing) {
        const footer = table.footerIndex();
        table.showFooter(false);
        internals(sheet)._shiftRowsInColumns(footer, 1, colStart, colEnd, true);
      } else {
        const footer = rg.row + rg.rowCount;
        internals(sheet)._shiftRowsInColumns(
          footer,
          1,
          colStart,
          colEnd,
          false,
        );
        table.showFooter(true, true);
        // Trial defaults: "Total" under the first column, a live structured SUBTOTAL under the
        // last column and nothing under the inner data columns.
        sheet.setValue(footer, colStart, 'Total');
        const header = String(
          sheet.getValue(rg.row, colEnd) ?? `Column${colEnd - colStart + 1}`,
        );
        sheet.setFormula(footer, colEnd, `=SUBTOTAL(109,[${header}])`);
      }
      return;
    }
    default:
      return unhandledAction;
  }
};
