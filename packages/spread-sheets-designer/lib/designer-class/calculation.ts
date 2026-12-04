import type { Designer } from "../designer.ts";

export function designerSetCalculationMode(designer: Designer, mode: "automatic" | "partial" | "manual"): void {
  const wb = designer.getWorkbook();
  const modes = designer.gc.Spread.Sheets.CalculationMode;
  const value =
    mode === "manual"
      ? modes.manual
      : mode === "partial"
        ? modes.partial
        : modes.auto;
  if (wb.options) wb.options.calculationMode = value;
  // TASK 159 (trial probe `.probe/f159/cm.mjs`): the CORE honours `options.calculationMode` itself
  // (Manual = no recalculation on edits until `calculate()`, switching back does not recalculate),
  // exactly like the trial — no extra suspend/resume here (it would count the suspension twice).
  designer.invalidate();
}

export function designerCalculationMode(designer: Designer): "automatic" | "partial" | "manual" {
  const modes = designer.gc.Spread.Sheets.CalculationMode;
  const value = designer.getWorkbook().options?.calculationMode;
  if (value === modes.manual) return "manual";
  if (value === modes.partial) return "partial";
  return "automatic";
}

export function designerCalculate(designer: Designer, all: boolean): void {
  const wb = designer.getWorkbook();
  if (all) wb.calculate(0);
  else wb.calculate(0, wb.getActiveSheet().name());
  designer.invalidate();
}
