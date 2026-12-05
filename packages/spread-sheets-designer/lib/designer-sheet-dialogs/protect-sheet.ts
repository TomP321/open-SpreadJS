import { dialogErrorMessage } from '../designer-data-dialogs/dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';
import { recordView, type Worksheet } from '../core-internals.ts';
import { messageText } from '../resolve.ts';

/** Official Protect Sheet dialog: 18 permission checkboxes plus an optional password. */
export function showProtectSheet(d: Designer, sheetArg?: Worksheet): void {
  const targetSheet = sheetArg ?? activeSheet(d);
  const protectTemplate =
    TemplateNames.ProtectSheetDialogTemplate ?? 'protectSheetDialogTemplate';
  d.showDialog(
    protectTemplate,
    {
      // TASK 146 (protectSheet/ok, official probe): OK with a password does NOT close the dialog —
      // the trial keeps Protect Sheet open (values intact) under the Confirm Password companion.
      _keepOpenOnOk: true,
      password: '',
      allowSelectLockedCells: true,
      allowSelectUnlockedCells: true,
      formatCells: false,
      allowSort: false,
      allowFilter: false,
      allowResizeRows: false,
      allowResizeColumns: false,
      allowUsePivotTable: false,
      allowEditObjects: false,
      allowEditScenarios: false,
      allowDragInsertRows: false,
      allowDragInsertColumns: false,
      allowInsertRows: false,
      allowInsertColumns: false,
      allowDeleteRows: false,
      allowDeleteColumns: false,
      formatRows: false,
      formatColumns: false,
    },
    (data) => {
      const password = String(data.password ?? '');
      if (password) {
        d.showConfirmPassword((confirmed) => {
          if (confirmed === null) return; // companion Cancel: Protect Sheet stays open (probe pw4).
          if (confirmed !== password) {
            // probe pw4: the companion closes, an OK-only message box appears, Protect stays open.
            d.showMessageBox(
              messageText(
                d,
                'confirmPasswordMismatch',
                'Confirmation password is not identical.',
              ),
              'SpreadJS Designer',
              3,
            );
            return;
          }
          applySheetProtection(d, data, password, targetSheet);
          if (typeof d.closeStackedDialog === 'function')
            d.closeStackedDialog(protectTemplate);
        });
        return;
      }
      applySheetProtection(d, data, '', targetSheet);
    },
  );
}
function applySheetProtection(
  d: Designer,
  data: Record<string, unknown>,
  password: string,
  sheetArg?: Worksheet,
): void {
  const sheet = sheetArg ?? activeSheet(d);
  sheet.protect(password);
  const options = recordView(sheet.options.protectionOptions);
  for (const key of [
    'allowSelectLockedCells',
    'allowSelectUnlockedCells',
    'formatCells',
    'allowSort',
    'allowFilter',
    'allowResizeRows',
    'allowResizeColumns',
    'allowUsePivotTable',
    'allowEditObjects',
    'allowEditScenarios',
    'allowDragInsertRows',
    'allowDragInsertColumns',
    'allowInsertRows',
    'allowInsertColumns',
    'allowDeleteRows',
    'allowDeleteColumns',
    'formatRows',
    'formatColumns',
  ])
    options[key] = !!data[key];
  d.invalidate();
}
/** Official "Confirm Password" companion dialog; callback receives null on cancel. */
export function showConfirmPassword(
  d: Designer,
  done: (password: string | null) => void,
): void {
  d.showDialog(
    TemplateNames.ConfirmPasswordDialogTemplate ??
      'confirmPasswordDialogTemplate',
    { password: '' },
    (data) => done(String(data.password ?? '')),
    (error) => {
      if (dialogErrorMessage(error) === 'Cancelled') done(null);
    },
  );
}
