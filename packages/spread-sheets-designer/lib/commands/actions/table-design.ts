import { setTableFlag } from '../../contextual-actions.ts';
import {
  designerCore,
  newStyle,
  tableInternals,
} from '../../core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { activeSheet } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyTableDesignCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'convertTableToRange': {
      // Trial keeps the cells (values and styles) and only drops the table object.
      // TASK 157 item 7 (`.probe/t157/dbg17.mjs`): the trial's conversion also makes the table
      // theme's look PERMANENT — after Convert to Range the header cell's own style carries the
      // theme's bold (`getStyle(1,1).fontWeight === 'bold'` on the trial), so materialise the
      // resolved style of every table cell into the cell's own style before detaching the table.
      const sheet = activeSheet(d);
      const table =
        sheet.tables.findByName(String(args.table ?? '')) ??
        sheet.tables.find(
          sheet.getActiveRowIndex(),
          sheet.getActiveColumnIndex(),
        );
      if (table) {
        const range = table.range();
        const gc = d.gc ?? designerCore();
        for (let r = range.row; r < range.row + range.rowCount; r++) {
          for (let c = range.col; c < range.col + range.colCount; c++) {
            if (r < 0 || c < 0 || !gc) continue;
            const resolved = sheet.getActualStyle(r, c);
            if (!resolved) continue;
            const style = newStyle(gc);
            Object.assign(style, resolved);
            sheet.setStyle(r, c, style);
          }
        }
      }
      // The remove options are a bitmask; the combination 3 is not a named contract enum member.
      sheet.tables.remove(
        String(args.table ?? ''),
        3 as GC.Spread.Sheets.Tables.TableRemoveOptions,
      );
      return;
    }
    /* TASK 74: Table Design tab. `applyTableFlag` writes one style-option
     * checkbox; `resizeTableRange` applies the "Resize Table" dialog (the caller
     * has already validated that the header row and the overlap hold). */
    case 'applyTableFlag': {
      const table = activeSheet(d).tables.findByName(String(args.table ?? ''));
      if (table)
        setTableFlag(table, String(args.flag ?? ''), args.value === true);
      return;
    }
    case 'resizeTableRange': {
      const table = activeSheet(d).tables.findByName(String(args.table ?? ''));
      if (!table) return;
      tableInternals(table)._resize?.({
        row: Number(args.row ?? 0),
        col: Number(args.col ?? 0),
        rowCount: Number(args.rowCount ?? 1),
        colCount: Number(args.colCount ?? 1),
      });
      return;
    }
    default:
      return unhandledAction;
  }
};
