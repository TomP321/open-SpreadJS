import type { CommandState } from "../types.ts";
import type { DesignerApi as Designer } from "../designer-api.ts";
import type { Worksheet } from "../core-internals.ts";

export function applyViewState(commandName: string, state: CommandState, d: Designer, sheet: Worksheet): boolean {
  switch (commandName) {
    case "showThreadedComments":
    case "ShowThreadedComments":
      state.checked = d._showComments;
      break;
    case "focusCell":
    case "focusCellMenuItem":
      state.checked = !!(
        d.getWorkbook().options.focusCell as { enabled?: boolean } | undefined
      )?.enabled;
      break;
    case "focusCellShowAutoHighlight":
      /* TASK 135 battery: the official ribbon state starts UNCHECKED and the execute
       * flips it (pre false → post true). Our internal highlight flag is the inverse
       * polarity of that menu flag (internally ON by default for rendering parity),
       * so the state mirrors the negation; clicking still toggles both together. */
      state.checked = !d._focusAutoHighlight;
      break;
    case "showFormulaEditorPanel":
      state.checked = d._formulaEditorOpen;
      break;
    case "zoomDefault":
      state.value = Math.round((sheet.zoom?.() ?? 1) * 100);
      break;
    default:
      return false;
  }
  return true;
}
