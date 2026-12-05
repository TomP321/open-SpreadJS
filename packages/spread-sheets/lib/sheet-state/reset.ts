import type { Worksheet } from '../worksheet.ts';
import { worksheetFromJSON } from '../sheet-serialization.ts';
import { GC } from '../generated/enums.ts';

const EditorStatus = GC.Spread.Sheets.EditorStatus;

/**
 * `reset`: back to the state a freshly created sheet has (name and workbook
 * position kept), like the trial: values, formulas, styles, spans, comments,
 * tags, hyperlinks, validators, outlines, filters, tables, sparklines, frozen
 * panes, dimensions and selections return to the defaults, dirty/inserted/
 * deleted rows and the sort state are cleared, and the selection flag returns
 * to whether the sheet is the workbook's active sheet.
 */
export function reset(sheet: Worksheet): void {
  const name = sheet.name();
  worksheetFromJSON(sheet, { name });
  sheet.insertedRows.clear();
  sheet.deletedRows.clear();
  sheet.dirty.clear();
  sheet.editorStatusValue = EditorStatus.ready;
  sheet.settings.isSelected =
    !!sheet.parent && sheet.parent.getActiveSheet() === sheet;
  sheet.rowFilterValue = null;
  sheet.batch.invalidate(true);
}
