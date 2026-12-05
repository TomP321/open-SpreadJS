import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import {
  definedNames,
  deleteDefinedName,
  quoteSheetRef,
  saveDefinedName,
  validateDefinedName,
} from '../defined-names.ts';
import { messageText, resolveText } from '../resolve.ts';
// TASK 159: the delete-name confirmation uses the warning icon + OK/Cancel buttons (trial probe).
import { MessageBoxIcon, MessageBoxButtons } from '../types.ts';
import { columnName } from './column-reference.ts';

/** Name Manager: the names grid, the trial's filters and its toolbar. */
export function showNameManager(d: Designer): void {
  const items = definedNames(d.getWorkbook());
  d.showDialog(
    TemplateNames.NameManagerDialogTemplate ?? 'nameManagerDialogTemplate',
    {
      names: items,
      selected: items[0]?.id ?? '',
      filter: '',
      sort: { key: 'name', direction: 1 },
    },
    () => undefined,
  );
}
export function showNewName(d: Designer, previousId?: string): void {
  const wb = d.getWorkbook(),
    sheet = activeSheet(d),
    { row, col } = topCell(sheet);
  const previous = definedNames(wb).find((item) => item.id === previousId);
  const scopes = [
    {
      text: resolveText('${res.dialogs.workbook}', d.resources) || 'Workbook',
      value: 'Workbook',
    },
    ...Array.from({ length: wb.getSheetCount() }, (_, i) => ({
      text: wb.getSheet(i).name(),
      value: wb.getSheet(i).name(),
    })),
  ];
  const sheetReference = quoteSheetRef(sheet.name());
  /* TASK 146 (functions/defineName val "New Name - Refer to:"): the trial prefills the whole
   * selection ("=Data!$B$2:$C$5"), not just the active cell. TASK 159 (live both-sides probe):
   * a 1x1 selection the trial shows COLLAPSED — `=Data!$B$2`, never `=Data!$B$2:$B$2`. */
  const sel = (sheet.getSelections?.() ?? []).find(
    (
      range: {
        row?: number;
        col?: number;
        rowCount?: number;
        colCount?: number;
      } | null,
    ) => !!range && (range.rowCount ?? 0) > 0 && (range.colCount ?? 0) > 0,
  );
  const refers =
    sel && ((sel.rowCount ?? 0) > 1 || (sel.colCount ?? 0) > 1)
      ? `=${sheetReference}!$${columnName(sel.col ?? col)}$${(sel.row ?? row) + 1}:$${columnName((sel.col ?? col) + (sel.colCount ?? 1) - 1)}$${(sel.row ?? row) + (sel.rowCount ?? 1)}`
      : `=${sheetReference}!$${columnName(sel?.col ?? col)}$${(sel?.row ?? row) + 1}`;
  d.showDialog(
    TemplateNames.NewNameTemplate ?? 'newNameTemplate',
    {
      // TASK 108 (trial probe): editing an existing name opens the same dialog titled "Edit Name";
      // a NEW name keeps the template's own title (TASK 146 struct battery: "New Name on both sides";
      // the TASK 149 "New Name - Refer to:" label is covered by the DialogHost title seeding, F148).
      name: previous?.name ?? '',
      refersTo: previous?.refersTo ?? refers,
      comment: previous?.comment ?? '',
      scope: previous?.scope ?? 'Workbook',
      scopes,
      dialogTitle: previous
        ? messageText(d, 'editNameTitle', 'Edit Name')
        : undefined,
    },
    (data) => {
      // TASK 149 (ex/new-name-bad-ref-ok, official): an unparseable Refer to closes the dialog and
      // stores nothing — no message box.
      // TASK 159 (`.probe/t159/w11-dialogstack.json`, both sides): the trial closes New/Edit Name and
      // the SAME Name Manager underneath stays (parked dialog restored). Re-showing the template
      // stacked a second one; the live NameManager re-renders its rows, so invalidate is enough.
      try {
        saveDefinedName(wb, data, previousId, { row, col });
      } catch {
        /* trial: silent */
      }
      d.invalidate();
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(dialogErrorMessage(error) ?? error),
          previous
            ? messageText(d, 'editNameTitle', 'Edit Name')
            : messageText(d, 'newNameTitle', 'New Name'),
          3,
        );
    },
    (data) => {
      try {
        validateDefinedName(wb, data, previousId);
        return true;
      } catch (error) {
        // TASK 149 (ex/new-name dup-name/bad-name/empty-name-ok, official): 'SpreadJS Designer' box,
        // OK only, the dialog stays open behind it.
        // Name validation errors carry a resource key in addition to the ordinary message.
        const nameError = error as
          { message?: string; messageKey?: string } | null | undefined;
        const fallback = String(nameError?.message ?? error);
        d.showMessageBox(
          nameError?.messageKey
            ? messageText(d, nameError.messageKey, fallback)
            : fallback,
          'SpreadJS Designer',
          1,
        );
        return false;
      }
    },
  );
}
export function deleteName(d: Designer, id: string): void {
  deleteDefinedName(d.getWorkbook(), id);
  // TASK 159 (both-sides probe): the trial updates the open Name Manager in place — re-showing the
  // template stacked a second dialog (the rows are live now, so a repaint is enough). Called while
  // no manager is open (API path), nothing is shown, like the trial.
  const nmName =
    TemplateNames.NameManagerDialogTemplate ?? 'nameManagerDialogTemplate';
  // The concrete Designer parks dialogs in a private stack not exposed on DesignerApi.
  const managerOpen =
    d.dialog?.name === nmName ||
    (d as unknown as { _dialogBelow?: { name: string }[] })._dialogBelow?.some(
      (entry) => entry.name === nmName,
    );
  if (managerOpen) d.invalidateNow();
  else showNameManager(d);
}
/**
 * The trial confirms before removing a name: a message box with the name in
 * the sentence. Deleting does not create an undo unit there, so neither do we.
 */
export function confirmDeleteName(d: Designer, id: string): void {
  const entry = definedNames(d.getWorkbook()).find((item) => item.id === id);
  if (!entry) return;
  // TASK 159 (`.probe/t159/w4b-formulas.json` nm_del_confirm, both sides + screenshot
  // w4b-official-calcmenu.png): the trial's box is the WARNING icon with OK *and* Cancel.
  d.showMessageBox(
    messageText(
      d,
      'deleteNameConfirm',
      'Are you sure you want to delete the name {0}?',
      [entry.name],
    ),
    'SpreadJS Designer',
    MessageBoxIcon.warning,
    (result: number) => {
      if (result === 1 || result === 2) deleteName(d, id);
    },
    undefined,
    MessageBoxButtons.okCancel,
  );
}
