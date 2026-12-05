import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  applyBuiltin,
  activeSheet,
  isUndoableAction,
} from '../commands/actions.ts';
import { COMMAND_ALIASES, INERT_COMMAND_NAMES } from './command-contract.ts';

export function executeDesignerBuiltin(
  d: Designer,
  commandName: string,
  propertyName?: string,
  value?: unknown,
): void {
  if (INERT_COMMAND_NAMES.has(commandName)) return;
  const aliased = COMMAND_ALIASES[commandName];
  if (aliased && aliased !== commandName) {
    executeDesignerBuiltin(d, aliased, propertyName ?? commandName, value);
    return;
  }
  if (
    (commandName === 'insertSheet' || commandName === 'deleteSheet') &&
    !d.ensureStructureEditable()
  )
    return;
  /* Trial (TASK 75 sweep): New Threaded Comment on a bare execute (no ribbon property
   * name) creates an EMPTY thread record at the active cell without opening the composer. */
  if (commandName === 'NewThreadedComment' && propertyName === undefined) {
    const sheet = activeSheet(d);
    sheet.threadedComments.add(
      Math.max(0, sheet.getActiveRowIndex()),
      Math.max(0, sheet.getActiveColumnIndex()),
    );
    d.invalidate();
    return;
  }
  const special = d.executeSpecial(commandName, value, propertyName);
  if (special) return;
  if (isUndoableAction(commandName)) {
    d.runUndoable(commandName, { propertyName, value });
  } else {
    applyBuiltin(d, commandName, { propertyName, value });
    d.invalidate();
  }
}
