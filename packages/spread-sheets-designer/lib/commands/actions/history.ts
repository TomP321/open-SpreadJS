import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyHistoryCommands: BuiltinAction = (
  d,
  name,
  _args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'zoomDefault':
      d.getWorkbook().getActiveSheet().zoom(1);
      return;
    case 'undo':
      d.getWorkbook().undoManager().undo();
      return;
    case 'redo':
      d.getWorkbook().undoManager().redo();
      return;
    default:
      return unhandledAction;
  }
};
