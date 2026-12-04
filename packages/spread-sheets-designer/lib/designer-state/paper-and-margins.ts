import type { Worksheet } from "../core-internals.ts";
import { printInfoInternals, printInfoOf } from "../core-internals.ts";
import { MARGIN_PRESETS, PAPER_ITEMS } from "../page-setup.ts";

/** The margin preset matching the sheet's print margins ('Custom' if none). */
export function currentMarginPreset(sheet: Worksheet): string {
  const margin = printInfoInternals(printInfoOf(sheet))._marginEffective();
  for (const [name, preset] of Object.entries(MARGIN_PRESETS))
    if (
      Object.entries(preset).every(
        ([key, value]) => Math.abs(Number(margin[key]) - Number(value)) < 0.5,
      )
    )
      return name;
  return "Custom";
}
/** The paper display name from the sheet's printInfo ('Custom' if unknown). */
export function currentPaperName(sheet: Worksheet): string {
  return (
    PAPER_ITEMS.find(
      (item) => Number(printInfoOf(sheet).paperSize().kind()) === item.kind,
    )?.text ?? "Custom"
  );
}
