import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';
import { type Worksheet } from '../core-internals.ts';
import { messageText } from '../resolve.ts';

/**
 * TASK 158 (battery `unprotect_dialog`, both sides): the trial asks for a password ONLY when the
 * protection was started with one. A sheet protected without a password unprotecteds straight from
 * the tab menu — no dialog at all — which ours used to show anyway. `sheet.unprotect('')` answers
 * `true` exactly in that password-less case, so it doubles as the probe.
 */
export function unprotectSheetWithoutPrompt(sheet: Worksheet): boolean {
  try {
    return sheet.unprotect('') === true;
  } catch {
    return false;
  }
}
/** Official Unprotect Sheet dialog: prompts for the password and reports mismatches. */
export function showUnprotectSheet(d: Designer, sheetArg?: Worksheet): void {
  const sheet = sheetArg ?? activeSheet(d);
  if (unprotectSheetWithoutPrompt(sheet)) {
    d.invalidate();
    return;
  }
  d.showDialog(
    TemplateNames.UnprotectSheetDialogTemplate ??
      'unprotectSheetDialogTemplate',
    { password: '' },
    (data) => {
      if (sheet.unprotect(String(data.password ?? ''))) {
        d.invalidate();
        return;
      }
      d.showMessageBox(
        messageText(
          d,
          'wrongPassword',
          'The password you supplied is not correct. Verify that the CAPS LOCK key is off and be sure to use the correct capitalization.',
        ),
        'SpreadJS Designer',
        3,
      );
    },
  );
}
