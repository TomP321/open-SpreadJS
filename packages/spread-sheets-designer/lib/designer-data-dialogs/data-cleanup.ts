import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import {
  duplicateDataFromSelection,
  textToColumnsDataFromSelection,
} from '../dialogs/DataDialogs.tsx';
import { messageText } from '../resolve.ts';

export function showRemoveDuplicates(d: Designer): void {
  const data = duplicateDataFromSelection(d);
  d.showDialog(
    TemplateNames.RemoveDuplicatesTemplate ?? 'removeDuplicatesTemplate',
    data,
    (submitted) => {
      const args: DialogData = { data: submitted, result: null };
      d.runUndoable('removeDuplicatesApply', args);
      // removeDuplicatesApply writes the result counts into its mutable command argument.
      const result = args.result as { removed: number; unique: number } | null;
      if (!result) {
        d.showMessageBox(
          messageText(
            d,
            'removeDuplicatesOutline',
            'You cannot remove duplicate information when the range has an outline. To remove duplicates, clear the outline and perform the remove duplicates operation again.',
          ),
          'SpreadJS Designer',
          2,
        );
        return;
      }
      d.showMessageBox(
        result.removed
          ? `${result.removed} duplicate values found and removed; ${result.unique} unique values remain.`
          : 'No duplicate values found.',
        'SpreadJS Designer',
        1,
      );
    },
  );
}
export function showTextToColumns(d: Designer): void {
  const data = textToColumnsDataFromSelection(d);
  const run = (submitted: DialogData): void => {
    const args: DialogData = { data: submitted };
    d.runUndoable('splitTextToColumns', args);
    if (args.needsReplace) {
      // The trial warns before overwriting live cells outside the source range.
      d.showMessageBox(
        messageText(
          d,
          'replaceDataConfirm',
          "There's already data here. Do you want to replace it?",
        ),
        'SpreadJS Designer',
        2,
        () => {
          d.runUndoable('splitTextToColumns', {
            data: { ...submitted, confirmed: true },
          });
        },
      );
    }
  };
  d.showDialog(
    TemplateNames.TextToColumnDialogWizardStep1Template ??
      'textToColumnDialogWizardStep1Template',
    data,
    run,
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'textToColumns', 'Text to Columns'),
          3,
        );
    },
  );
}
