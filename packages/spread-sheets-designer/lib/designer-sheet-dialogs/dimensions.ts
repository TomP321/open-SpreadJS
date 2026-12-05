import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { internals } from '../core-internals.ts';
import { messageText } from '../resolve.ts';

export function showDimensionDialog(d: Designer, axis: 'row' | 'column'): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const index = Math.max(0, axis === 'row' ? range.row : range.col);
  const size =
    axis === 'row' ? sheet.getRowHeight(index) : sheet.getColumnWidth(index);
  const template =
    axis === 'row'
      ? TemplateNames.RowHeightDialogTemplate
      : TemplateNames.ColumnWidthDialogTemplate;
  d.showDialog(
    template,
    { size },
    (data) => {
      const value = Number(data.size);
      if (String(data.size).trim() && Number.isFinite(value) && value >= 0)
        d.runUndoable('setDimensionSize', { axis, value });
    },
    undefined,
    (data) => {
      /* TASK 149 (ex/rowcol rh-neg/rh-abc/rh-empty, colwidth cw-abc, official): invalid input keeps
       * the dialog open and shows the trial's message box (title 'SpreadJS Designer', OK only). */
      const value = Number(data.size);
      if (!String(data.size).trim() || !Number.isFinite(value) || value < 0) {
        d.showMessageBox(
          messageText(
            d,
            'dimensionValueInvalid',
            'The value must be a number or dynamic size (number with star like 3*).',
          ),
          'SpreadJS Designer',
          1,
        );
        return false;
      }
      return true;
    },
  );
}
/**
 * TASK 68: the trial's `defaultRowHeight` / `defaultColumnWidth` commands open the
 * small "Standard Height" / "Standard Width" dialog; OK writes the sheet default
 * through the public `setRowHeight(-1)` / `setColumnWidth(-1)` API.
 */
export function showDefaultDimensionDialog(
  d: Designer,
  axis: 'row' | 'column',
): void {
  const sheet = activeSheet(d);
  const size =
    axis === 'row'
      ? internals(sheet).getDefaultRowHeight()
      : Number(sheet.defaults?.colWidth ?? 90);
  const template =
    axis === 'row'
      ? (TemplateNames.DefaultRowHeightDialogTemplate ??
        'defaultRowHeightDialogTemplate')
      : (TemplateNames.DefaultColumnWidthDialogTemplate ??
        'defaultColumnWidthDialogTemplate');
  d.showDialog(template, { size }, (data) => {
    const value = Number(data.size);
    if (!String(data.size).trim() || !Number.isFinite(value) || value <= 0)
      return;
    d.runUndoable('setDefaultDimensionSize', { axis, value });
  });
}
