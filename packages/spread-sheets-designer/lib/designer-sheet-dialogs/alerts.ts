import type { DesignerApi as Designer } from '../designer-api.ts';
import { internals } from '../core-internals.ts';
import { messageText } from '../resolve.ts';

/**
 * TASK 110 (trial): committing an invalid name in the core's inline sheet-tab editor closes the
 * editor and the Designer shows a "reference Designer" alert. The core renderer reports the failed
 * commit through the `tabRenameError` hook set here (the core itself has no dialog UI).
 */
/**
 * TASK 158 (battery `protect_locked`): typing into a locked cell of a protected sheet answers
 * with the trial's box — "The cell or chart you're trying to change is on a protected sheet. To
 * make a change, unprotect the sheet." (title "reference Designer", OK only). The core blocks the
 * edit itself and only announces it, so the text/resources stay on the Designer side.
 */
export function installProtectedCellAlert(d: Designer): void {
  // TASK 158 (battery `protect_locked`, v6 re-run): the hook is consulted by the core at the
  // moment of the blocked edit; installing it once at bind time misses sheets whose view appears
  // later (addSheet/rename), so it is installed on the current sheet AND announced through the
  // workbook for the core to re-consult per view.
  // The core's internal view exposes the alert hook outside the declared SheetView facade.
  const view = internals(d.getWorkbook().getActiveSheet())._view?.() as
    { protectedCellAlert?: () => void } | undefined;
  const alert = (): void => {
    d.showMessageBox(
      messageText(
        d,
        'protectedSheetEdit',
        "The cell or chart you're trying to change is on a protected sheet. To make a change, unprotect the sheet.",
      ),
      'SpreadJS Designer',
      2,
    );
  };
  if (view) view.protectedCellAlert = alert;
  // Workbook reload and blocked-edit hooks are core-private, outside the public options.
  const workbook = d.getWorkbook() as unknown as {
    _hooks?: { protectedCellAlert?: () => void; workbookReloaded?: () => void };
  };
  (workbook._hooks ??= {}).protectedCellAlert = alert;
  // TASK 160: an app-driven `wb.fromJSON` replaces the sheets (and silently abandons an open
  // cell editor — interaction._abandonEditing); the trial refreshes its chrome right away, so
  // the Designer re-renders when the core announces the reload through this hook.
  (workbook._hooks ??= {}).workbookReloaded = (): void => {
    d.invalidate();
  };
}
export function installTabRenameAlert(d: Designer): void {
  // The inline rename hook belongs to the internal renderer, not the public SheetView facade.
  const view = internals(d.getWorkbook().getActiveSheet())._view?.() as
    { tabRenameError?: (error: Error) => void } | undefined;
  if (!view) return;
  view.tabRenameError = (error: Error): void => {
    const taken = (error?.message || '').indexOf('already exists') >= 0;
    const text = taken
      ? messageText(
          d,
          'sheetNameTaken',
          'That name is already taken. Try a different one.',
        )
      : messageText(
          d,
          'sheetNameInvalidChars',
          'The sheet name can not be blank or contains these characters : *, :, [, ], ?, \\, /',
        );
    d.showMessageBox(text, 'SpreadJS Designer', 3);
  };
}
