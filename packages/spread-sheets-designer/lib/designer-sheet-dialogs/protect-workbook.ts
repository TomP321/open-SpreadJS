import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';

/**
 * Workbook structure protection. The interop trial exposes no ribbon entry for
 * this, so the enforcement is designer-scoped: while active the sheet tab
 * operations (insert/delete/rename/move/hide) are blocked until unprotect.
 */
export function showProtectWorkbook(d: Designer): void {
  if (d._structureProtection.protected) {
    d.showDialog(
      'protectWorkbookDialog',
      { password: '', structure: true, windows: false },
      (data) => {
        if (String(data.password ?? '') !== d._structureProtection.password) {
          d.showMessageBox(
            messageText(
              d,
              'wrongPassword',
              'The password you supplied is not correct. Verify that the CAPS LOCK key is off and be sure to use the correct capitalization.',
            ),
            'SpreadJS Designer',
            3,
          );
          return;
        }
        d._structureProtection = { protected: false, password: '' };
        d.invalidate();
      },
    );
    return;
  }
  d.showDialog(
    'protectWorkbookDialog',
    { password: '', structure: true, windows: false },
    (data) => {
      d._structureProtection = {
        protected: data.structure !== false || data.windows === true,
        password: String(data.password ?? ''),
      };
      d.invalidate();
    },
  );
}
/** Returns false (and explains why) while structure protection blocks sheet lifecycle edits. */
export function ensureStructureEditable(d: Designer): boolean {
  if (!d._structureProtection?.protected) return true;
  d.showMessageBox(
    messageText(
      d,
      'structureProtected',
      'The workbook structure is protected. Unprotect the workbook to add, delete, rename, move or hide sheets.',
    ),
    'SpreadJS Designer',
    2,
  );
  return false;
}
