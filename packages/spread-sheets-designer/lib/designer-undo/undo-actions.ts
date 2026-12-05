import type { DesignerApi as Designer } from '../designer-api.ts';
import { applyBuiltin, activeSheet } from '../commands/actions.ts';
import { undoSheetKey } from './sheet-key.ts';
import { officialHistoryLabels } from './history-labels.ts';

export function runUndoable(
  d: Designer,
  commandName: string,
  args: Record<string, unknown>,
): void {
  const sheet = activeSheet(d);
  const before = JSON.stringify(sheet.toJSON());
  const options: Record<string, unknown> = {
    cmd: '__designerUndoable',
    actionName: commandName,
    args,
    before,
    sheetKey: undoSheetKey(d, sheet),
  };
  const label = officialHistoryLabels[commandName];
  if (label) options._historyCmd = label;
  d.getWorkbook().commandManager().execute(options);
  d.invalidate();
}
export function applyUndoableAction(
  d: Designer,
  name: string,
  args: Record<string, unknown>,
): boolean | void {
  return applyBuiltin(d, name, args);
}
export function restoreUndoable(d: Designer, sheetJSON: string): void {
  const sheet = activeSheet(d);
  if (sheetJSON) sheet.fromJSON(JSON.parse(sheetJSON));
  d.invalidate();
}
