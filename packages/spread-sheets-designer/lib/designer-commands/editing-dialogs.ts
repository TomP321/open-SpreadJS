import type { DesignerApi as Designer } from "../designer-api.ts";
import { activeSheet } from "../commands/actions.ts";
import { internals } from "../core-internals.ts";

export function executeEditingDialog(d: Designer, name: string): boolean {
  switch (name) {
    case "find":
    case "editingFind":
    case "findCommand":
      d.openFind("find");
      return true;
    case "replace":
    case "replaceCommand":
      d.openFind("replace");
      return true;
    case "goto":
      d.showGoTo();
      return true;
    case "gotoSpecial":
      d.showGoToSpecial();
      return true;
    case "openPasteSpecialDialog":
      /* TASK 135 battery: on an EMPTY clipboard the official bare execute opens nothing
       * (dialogCount stays 0); the ribbon item is also disabled — same predicate as
       * commandEnabled. With clipboard data the dialog opens as before. */
      if (internals(activeSheet(d))._clipboardMode() === 'none') return true;
      d.showPasteSpecial();
      return true;
    case "series":
      d.showSeries();
      return true;
    case "headers":
      d.showHeadersDialog();
      return true;
    default:
      return false;
  }
}
