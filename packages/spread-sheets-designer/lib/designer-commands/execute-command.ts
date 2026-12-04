import type { DesignerApi as Designer } from "../designer-api.ts";
import type { ICommand } from "../types.ts";
import { executeDesignerSpecial } from "./execute-special.ts";
import { nextFontToggle } from "./font-toggle.ts";
import { refocusGridAfterCommand } from "./refocus-grid.ts";
import { messageText } from "../resolve.ts";

export function executeDesignerCommand(
  d: Designer,
  commandName: string,
  propertyName?: string,
  value?: unknown,
): boolean {
  // getCommand has one union return type for named lookup and whole-registry access.
  const command = d.getCommand(commandName) as ICommand | undefined;
  if (!command) {
    /* Compatibility (TASK 68): the trial's commandMap routes dialog commands such as
     * `insertCells`, `rowHeight`, `indicatorPage`, `defineName` or `barCodeSetting`
     * through `executeCommand`; ours keeps them in the builtin switch, so reach for
     * it before the plugin / formula-name fallbacks. */
    if (executeDesignerSpecial(d, commandName, value, propertyName)) {
      if (!d._recentCommands.includes(commandName))
        d._recentCommands.unshift(commandName);
      d._recentCommands.length = Math.min(d._recentCommands.length, 8);
      return true;
    }
    if (/^[A-Z][A-Z0-9.]*$/.test(commandName)) {
      d.insertFunctionText(commandName);
      return true;
    }
    if (
      /chart|sparkline|shape|picture|camera|formControl|placeInCells|placeOverCells|schema|Binding|dataTable|scenario/i.test(
        commandName,
      )
    ) {
      d.notImplementedPlugin(
        commandName.replace(/([a-z0-9])([A-Z])/g, "$1 $2"),
      );
      return true;
    }
    return false;
  }
  try {
    /* TASK 84 R2 — `Designer.executeCommand` is OUR extension API (the official Designer exposes
     * neither `executeCommand` nor `Designer.execute`: `.probe/t84/r1-r2-probe.json`, R2 facts),
     * and its bare-call contract since RC1 is a toggle: `executeCommand('fontWeight')` — used by
     * `style.cellButtons` commands (designer-events.ts) — bolds a normal cell. So hand the command
     * the same shape the ribbon checkbox produces (property name + the NEXT state, read the way
     * designer-state.ts computes `checked`). The trial-measured builtin path is untouched:
     * `getCommand(name).execute(designer)` → `executeBuiltin` with no value still writes `normal`
     * exactly as the TASK 75 sweep recorded ("fontWeight materialising"). */
    const toggled =
      propertyName === undefined &&
      value === undefined &&
      (commandName === "fontWeight" || commandName === "fontItalic");
    if (command.execute)
      command.execute(
        d,
        toggled ? commandName : propertyName,
        toggled ? nextFontToggle(d, commandName) : value,
      );
    // TASK 135: commands the official registers WITHOUT `execute` (ribbon parents, labels,
    // the number-format combo) keep working through our internal dispatcher — only the
    // public command surface stays execute-free, like the trial's.
    else
      d.executeBuiltin(
        commandName,
        toggled ? commandName : propertyName,
        toggled ? nextFontToggle(d, commandName) : value,
      );
    refocusGridAfterCommand(d);
    // The palette button itself is a UI toggle, not an "action" worth remembering.
    if (
      commandName !== "commandPaletteButton" &&
      !d._recentCommands.includes(commandName)
    )
      d._recentCommands.unshift(commandName);
    d._recentCommands.length = Math.min(d._recentCommands.length, 8);
    return true;
  } catch (error) {
    console.error(error);
    d.showMessageBox(
      // Thrown values may be plain records with a message; preserve the legacy fallback.
      String((error as { message?: unknown })?.message ?? error),
      messageText(d, "error", "Error"),
      3,
    );
    return false;
  }
}
