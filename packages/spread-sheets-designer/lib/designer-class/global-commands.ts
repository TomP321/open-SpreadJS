import type { Designer } from "../designer.ts";
import type { ICommand } from "../types.ts";
import { OFFICIAL_EMPTY_RECORD_COMMANDS, OFFICIAL_GETSTATE_COMMANDS, OFFICIAL_NO_EXECUTE_COMMANDS, OFFICIAL_STATE_NO_VALUE } from "../commands/index.ts";
import { designerPrivateState } from "./private-state.ts";

export function designerUpdateGlobalCommands(designer: Designer): void {
  const state = designerPrivateState(designer);
  for (const [name, command] of Object.entries(
    state.config.commandMap ?? {},
  )) {
    // TASK 135: mirror the official registry surface — `execute` exists on every command
    // EXCEPT the measured official no-execute list (dropdown parents, labels, separators,
    // the margin/paper template rows), and `getState` exists only on the measured list.
    if (!command.execute && !OFFICIAL_NO_EXECUTE_COMMANDS.has(name))
      command.execute = (context, _propertyName, value) => {
        (context as Designer).executeBuiltin(name, _propertyName, value);
        // TASK 139 (battery `ui.ribbon_undo` official `step0.ribbon:undo.ret={}`, battery
        // `dsn.deleteCells` official `run.ret={}`): the official public execute of the Undo/Redo
        // buttons and of the Delete Cells command resolves to an empty record.
        return OFFICIAL_EMPTY_RECORD_COMMANDS.has(name) ? {} : undefined;
      };
    if (!command.getState && OFFICIAL_GETSTATE_COMMANDS.has(name)) {
      const getState = (
        context: Parameters<NonNullable<ICommand["getState"]>>[0],
      ) => {
        const st = (context as unknown as Designer).getCommandState(name);
        /* TASK 135 battery: the official getState result carries NO `value` for the
         * display combos (their text flows through the internal ribbon state). */
        if (!OFFICIAL_STATE_NO_VALUE.has(name) || !("value" in st)) return st;
        const rest = { ...st };
        delete rest.value;
        return rest;
      };
      (getState as { _opensheetsDefault?: boolean })._opensheetsDefault =
        true;
      command.getState = getState;
    }
  }
}
