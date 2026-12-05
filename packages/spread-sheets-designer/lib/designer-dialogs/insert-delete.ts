import type { DesignerApi as Designer } from '../designer-api.ts';

/** Cell Insert... dialog: radios like the trial, then the chosen shift on the model. */
export function showInsertCellsDialog(d: Designer): void {
  d.showDialog(
    'insertCellsDialogTemplate',
    { shift: 'down' },
    (data) => {
      d.runUndoable('insertCellsDialogApply', {
        direction: String(data.shift ?? 'down'),
      });
    },
    () => undefined,
  );
}
/** Cell Delete... dialog: radios like the trial, then the chosen shift on the model. */
export function showDeleteCellsDialog(d: Designer): void {
  d.showDialog(
    'deleteCellsDialogTemplate',
    { shift: 'left' },
    (data) => {
      d.runUndoable('deleteCellsDialogApply', {
        direction: String(data.shift ?? 'left'),
      });
    },
    () => undefined,
  );
}
