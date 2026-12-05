import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';
import {
  applySelection,
  computeSpecialSelection,
  gotoNameItems,
  resolveReference,
} from '../dialogs/GoToDialogs.tsx';
import type { GoToSpecialData } from '../dialogs/go-to-special-data.ts';
import { messageText } from '../resolve.ts';

/** Go To (Find & Select): names list + reference editor; OK selects the range. */
export function showGoTo(d: Designer): void {
  d.showDialog(
    TemplateNames.GotoDialogTemplate ?? 'gotoDialogTemplate',
    { names: gotoNameItems(d), reference: '' },
    (data) => {
      const reference = String(data.reference ?? '').trim();
      const resolved = resolveReference(d, reference);
      if (!resolved) {
        /* TASK 149b (live official probe, Go To + OK with nothing resolvable): the trial answers a
         * 'SpreadJS Designer' box ("The text you entered is not a valid reference or defined
         * name.") and keeps the dialog open. The preValidate hook below fires this in the live
         * flow; the callback stays defensive so command/mouse-free paths behave the same. */
        const text = reference
          ? messageText(
              d,
              'gotoMissingRange',
              'This formula is missing a range reference or a defined name.',
            )
          : messageText(
              d,
              'gotoTextNotValid',
              'The text you entered is not a valid reference or defined name.',
            );
        d.showMessageBox(text, 'SpreadJS Designer', 2);
        return;
      }
      // TASK 149 (ex/goto-ref-cross-ok, official): a `Sheet!ref` target ACTIVATES that sheet first.
      const wb = d.getWorkbook();
      const targetIndex = wb.getSheetIndex(resolved.sheet.name());
      if (targetIndex >= 0 && wb.getActiveSheetIndex() !== targetIndex)
        wb.setActiveSheetIndex(targetIndex);
      resolved.sheet.setActiveCell(resolved.bounds.row, resolved.bounds.col);
      applySelection(d, resolved.sheet, [resolved.bounds], resolved.bounds);
      if (resolved.name)
        d.setNameBoxSelection(
          resolved.name,
          resolved.bounds.row,
          resolved.bounds.col,
        );
      d.invalidate();
    },
    undefined,
    (data) => {
      /* TASK 149 (ex/goto-ref-empty/bad-ok, official): the trial validates on OK — the dialog STAYS
       * open and a 'SpreadJS Designer' message box names the exact failure. */
      const reference = String(data.reference ?? '').trim();
      if (!reference) {
        d.showMessageBox(
          messageText(
            d,
            'gotoTextNotValid',
            'The text you entered is not a valid reference or defined name.',
          ),
          'SpreadJS Designer',
          2,
        );
        return false;
      }
      if (!resolveReference(d, reference)) {
        d.showMessageBox(
          messageText(
            d,
            'gotoMissingRange',
            'This formula is missing a range reference or a defined name.',
          ),
          'SpreadJS Designer',
          2,
        );
        return false;
      }
      return true;
    },
  );
}
/** Go To Special: the trial's `Select` groups; OK applies the computed selection. */
export function showGoToSpecial(d: Designer): void {
  d.showDialog(
    TemplateNames.GotoSpecialDialogTemplate ?? 'gotoSpecialDialogTemplate',
    {
      option: 'notes',
      numbers: true,
      text: true,
      logicals: true,
      errors: true,
    },
    (data) => {
      // The Go To Special template supplies the typed option/checkbox binding through DialogData.
      const result = computeSpecialSelection(
        d,
        data as unknown as GoToSpecialData,
      );
      if (!result) {
        // TASK 149 (ex/gotospecial r-Objects-ok, official): the trial's "Objects" group answers with
        // its own 'No objects found' box; every other group keeps 'No cells were found.'.
        const empty = String(data.option ?? '') === 'objects';
        d.showMessageBox(
          messageText(
            d,
            empty ? 'noObjectsFound' : 'noCellsFound',
            empty ? 'No objects found' : 'No cells were found.',
          ),
          'SpreadJS Designer',
          2,
        );
        return;
      }
      const sheet = activeSheet(d);
      if (result.ranges.length)
        applySelection(d, sheet, result.ranges, result.active);
      d.invalidate();
    },
  );
}
