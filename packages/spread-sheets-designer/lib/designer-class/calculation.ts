import type { Designer } from '../designer.ts';

export function designerSetCalculationMode(
  designer: Designer,
  mode: 'automatic' | 'partial' | 'manual',
): void {
  const workbook = designer.getWorkbook();
  const modes = designer.gc.Spread.Sheets.CalculationMode;
  let calculationMode:
    typeof modes.manual | typeof modes.partial | typeof modes.auto;
  switch (mode) {
    case 'manual':
      calculationMode = modes.manual;
      break;
    case 'partial':
      calculationMode = modes.partial;
      break;
    default:
      calculationMode = modes.auto;
  }
  if (workbook.options) workbook.options.calculationMode = calculationMode;
  // TASK 159 (trial probe `.probe/f159/cm.mjs`): the CORE honours `options.calculationMode` itself
  // (Manual = no recalculation on edits until `calculate()`, switching back does not recalculate),
  // exactly like the trial — no extra suspend/resume here (it would count the suspension twice).
  designer.invalidate();
}

export function designerCalculationMode(
  designer: Designer,
): 'automatic' | 'partial' | 'manual' {
  const modes = designer.gc.Spread.Sheets.CalculationMode;
  const value = designer.getWorkbook().options?.calculationMode;
  if (value === modes.manual) return 'manual';
  if (value === modes.partial) return 'partial';
  return 'automatic';
}

export function designerCalculate(designer: Designer, all: boolean): void {
  const workbook = designer.getWorkbook();
  if (all) workbook.calculate(0);
  else workbook.calculate(0, workbook.getActiveSheet().name());
  designer.invalidate();
}
