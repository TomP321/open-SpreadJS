import type { DesignerApi as Designer } from "../designer-api.ts";
import { internals } from "../core-internals.ts";
import { activeSheet } from "../commands/actions.ts";

export function executeClipboardAndSheet(d: Designer, name: string): boolean {
  switch (name) {
    case "copy":
    case "cut": {
      internals(activeSheet(d))._clipboardCopy(name === "cut");
      d.invalidate();
      return true;
    }
    case "insertHyperLink":
      d.showHyperlink();
      return true;
    /* TASK 75 r3: trial command names with their own execute — unhide dialog, tab colour
     * picker, hyperlink removal over the selection; the panel toggles change no model. */
    case "contextMenuUnhideSheet":
      d.showUnhideSheet();
      return true;
    case "showTabColor":
      d.showTabStyleSettings();
      return true;
    case "removeHyperlink":
      d.runUndoable("removeHyperlinks", {});
      return true;
    default:
      return false;
  }
}
