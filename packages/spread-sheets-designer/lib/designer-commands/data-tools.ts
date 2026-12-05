import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

export function executeDataTool(d: Designer, name: string): boolean {
  switch (name) {
    case 'dataValidation':
    case 'dropdownDataValidation':
    case 'dataValidationInReportSheet':
      d.showDataValidation();
      return true;
    case 'customSortData':
    case 'customSortEditing':
      d.showSort();
      return true;
    case 'removeDuplicates':
      /* TASK 84 R1 (live re-probe on `?side=official`, 2026-11-21): a bare
       * `getCommand('removeDuplicates').execute(designer)` OPENS the "Remove Duplicates"
       * dialog and changes no data — every path opens the dialog. The TASK 75 r3
       * "bare = immediate de-dup" probe no longer reproduces and contradicted the paired
       * spec that was green through RC1, so the immediate branch is gone. */
      d.showRemoveDuplicates();
      return true;
    case 'textToColumn': {
      /* TASK 135 battery: the official converts ONE column only — with a wider
       * selection it answers the message box (title "SpreadJS Designer") instead of
       * opening the wizard. */
      const selections = activeSheet(d).getSelections?.() ?? [];
      if (selections.some((selection) => (selection.colCount ?? 0) > 1)) {
        d.showMessageBox(
          messageText(
            d,
            'textToColumnOneColumn',
            'This can convert only one column at a time.The range can be many rows tall but no more than one column wide.Try again by selecting cells in one column only.',
          ),
          'SpreadJS Designer',
          2, // TASK 146 (data-tools/textToColumn): the trial answers with the yellow warning triangle
        );
        return true;
      }
      d.showTextToColumns();
      return true;
    }
    default:
      return false;
  }
}
