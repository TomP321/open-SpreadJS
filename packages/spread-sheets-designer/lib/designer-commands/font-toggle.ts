import type { DesignerApi as Designer } from "../designer-api.ts";
import { currentStyle } from "../commands/actions.ts";

/* TASK 84 R2: next state of the bold/italic toggles, read the same way the ribbon checkbox
 * computes its `checked` state (see designer-state.ts) so a toggle always flips what the UI shows. */
export function nextFontToggle(
  d: Designer,
  commandName: "fontWeight" | "fontItalic",
): boolean {
  const style = currentStyle(d);
  if (commandName === "fontWeight")
    return !/bold|[6-9]00/.test(String(style.fontWeight ?? ""));
  return !/italic|oblique/.test(String(style.fontStyle ?? ""));
}
