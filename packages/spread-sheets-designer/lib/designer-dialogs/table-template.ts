import type { DesignerApi as Designer } from '../designer-api.ts';
import { workbookInternals } from '../core-internals.ts';
import { activeSheet } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

/** Trial: Convert to Range asks "Do you want to convert the table to a normal range ?" first. */
export function showConvertTableDialog(d: Designer, table: string): void {
  d.showMessageBox(
    messageText(
      d,
      'convertTableConfirm',
      'Do you want to convert the table to a normal range ?',
    ),
    'SpreadJS Designer',
    1,
    (result: number) => {
      if (result === 1) d.runUndoable('convertTableToRange', { table });
    },
    () => undefined,
    1 /* MessageBoxButtons.okCancel */,
  );
}
export function showCreateCellTemplateDialog(d: Designer): void {
  const sheet = activeSheet(d);
  const range = sheet.getSelections().at(-1);
  const rowCount = Math.max(1, range?.rowCount ?? 1),
    colCount = Math.max(1, range?.colCount ?? 1);
  d.showDialog(
    'cellTemplateDialogTemplate',
    { name: '' },
    (data) => {
      const name = String(data.name ?? '').trim();
      if (!name) return;
      const wb = workbookInternals(d.getWorkbook());
      (wb._cellTemplates ??= {})[name] = {
        row: Math.max(0, range?.row ?? 0),
        col: Math.max(0, range?.col ?? 0),
        rowCount,
        colCount,
      };
      d.invalidate();
    },
    () => undefined,
  );
}
