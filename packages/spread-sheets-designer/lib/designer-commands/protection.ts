import type { DesignerApi as Designer } from "../designer-api.ts";
import { activeSheet } from "../commands/actions.ts";

export function executeProtection(d: Designer, name: string): boolean {
  switch (name) {
    case "cellFormatProtectSheet":
    case "protectSheet":
      d.showProtectSheet();
      return true;
    case "unProtectSheet":
    case "unprotectSheet":
      /* TASK 135 battery: on an UNPROTECTED sheet the official execute opens nothing
       * (the ribbon also hides the button — same predicate as commandEnabled). */
      if (!activeSheet(d).options.isProtected) return true;
      d.showUnprotectSheet();
      return true;
    case "protectWorkbook":
    case "unprotectWorkbook":
      d.showProtectWorkbook();
      return true;
    default:
      return false;
  }
}
