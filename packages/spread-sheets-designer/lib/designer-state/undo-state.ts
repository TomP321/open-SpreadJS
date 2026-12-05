import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';

export function applyUndoState(
  commandName: string,
  state: CommandState,
  d: Designer,
): boolean {
  switch (commandName) {
    case 'undo':
      state.enabled = d.getWorkbook().undoManager().canUndo();
      break;
    case 'redo':
      state.enabled = d.getWorkbook().undoManager().canRedo();
      break;
    case 'undoList':
    case 'redoList':
      /* TASK 135 battery: the official answers enabled+checked TRUE for the two Undo/Redo
       * dropdown containers even with empty stacks (only the main `undo`/`redo` buttons
       * reflect the stack). */
      state.enabled = true;
      state.checked = true;
      break;
    default:
      return false;
  }
  return true;
}
