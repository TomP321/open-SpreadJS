import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeUndoAndTable(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  switch (name) {
    case 'undo':
      d.getWorkbook().undoManager().undo();
      d.invalidate();
      return true;
    case 'redo':
      d.getWorkbook().undoManager().redo();
      d.invalidate();
      return true;
    case 'formatTableListContent':
      d.runUndoable(name, { value });
      return true;
    case 'cellStylesListContent':
      d.runUndoable(name, { value });
      return true;
    case 'insertTable':
      d.showInsertTable();
      return true;
    case 'insertTableFromDataTable':
      /* TASK 135 battery: the official does nothing on a bare execute (no dialog);
       * the ribbon menu item (no value argument) still opens Create Table. */
      if (value !== undefined) return true;
      d.showInsertTable();
      return true;
    default:
      return false;
  }
}
