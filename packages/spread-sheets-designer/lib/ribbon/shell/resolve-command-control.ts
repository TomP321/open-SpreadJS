import type { DesignerApi as Designer } from "../../designer-api.ts";
import { commandOf, commandText, commandTitle } from "../../app-helpers.ts";

export function resolveCommandControl(designer: Designer, name: string) {
  const command = commandOf(designer, name);
  if (!command) return null;
  const state = designer.getCommandState(name);
  // TASK 74: the trial swaps the Table Binding launchers (Convert to/from Data Table) —
  // a command whose state says visible:false is not rendered on the strip either.
  if (state.visible === false) return null;
  const type = command.type ?? "button";
  // TASK 135: commands the official gates behind a ribbon context expression. In this
  // build a report sheet never enters design mode, so `reportSheetIsDesignModel` is false
  // and the button is not rendered (like the official on a normal sheet).
  if (command.visibleContext === "reportSheetIsDesignModel") return null;
  const text = commandText(designer, command);
  const label = command.text ? text : "";
  const title = commandTitle(designer, command, name) || name;
  // TASK 135: `uiDisabled` — official grey-out that does not live in getState().enabled.
  const disabled = state.enabled === false || state.uiDisabled === true;
  return { command, state, type, label, title, disabled };
}
