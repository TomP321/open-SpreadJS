import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { workbookOptionsRecord } from '../core-internals.ts';
import { messageText } from '../resolve.ts';

export function executeOutlineAndValidation(
  d: Designer,
  name: string,
): boolean {
  switch (name) {
    // TASK 108 (trial probe): the "Group..." / "Ungroup..." menu items open the small
    // Rows/Columns dialog; the dialog's OK performs the outline change (`applyGroup`).
    case 'innerGroup':
      d.showGroupDialog('group');
      return true;
    case 'innerUngroup':
      d.showGroupDialog('ungroup');
      return true;
    case 'subtotal':
      d.showSubtotal();
      return true;
    case 'autoOutline': {
      /* TASK 135 battery: with data that has no hierarchical runs the official answers
       * "Cannot create an outline." instead of opening a dialog. Our rule (documented
       * heuristic, the official's grouping rule is not public): the selection's first
       * column must contain at least one run of >= 2 equal adjacent non-empty values. */
      const sheet = activeSheet(d);
      const selection = (sheet.getSelections?.() ?? [])[0];
      let canOutline = false;
      if (
        selection &&
        (selection.rowCount ?? 0) >= 2 &&
        (selection.colCount ?? 0) >= 2
      ) {
        let previousValue: unknown = null;
        for (
          let row = selection.row;
          row < selection.row + selection.rowCount - 1;
          row++
        ) {
          const value: unknown = sheet.getValue(row, selection.col);
          if (value != null && value !== '' && value === previousValue) {
            canOutline = true;
            break;
          }
          previousValue = value;
        }
      }
      if (!canOutline) {
        d.showMessageBox(
          messageText(d, 'cannotCreateOutline', 'Cannot create an outline.'),
          'SpreadJS Designer',
          1,
        );
        return true;
      }
      d.showAutoOutline();
      return true;
    }
    /* Trial (TASK 75 probe): Circle Invalid Data does not open a dialog — it sets the
     * workbook-wide `highlightInvalidData` flag (the renderer draws the ovals);
     * Clear Invalid Circles drops it again (key absent from the JSON). */
    case 'circleInvalidDataCommand':
      workbookOptionsRecord(d.getWorkbook()).highlightInvalidData = true;
      d.invalidate();
      return true;
    case 'clearInvalidCircles':
      delete workbookOptionsRecord(d.getWorkbook()).highlightInvalidData;
      d.invalidate();
      return true;
    case 'goalSeek':
      d.showGoalSeek();
      return true;
    default:
      return false;
  }
}
