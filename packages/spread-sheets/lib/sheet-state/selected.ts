import type { Worksheet } from '../worksheet.ts';

/**
 * `isSelected`: getter returns the stored state (the trial keeps the raw value,
 * so `isSelected(1)` makes `isSelected()` answer `1`); a setter mirrors it into
 * the sheet JSON and answers the sheet, like the trial. A sheet nobody selected
 * answers whether it is the workbook's active sheet - a sheet in no workbook is
 * never selected (`false`).
 */
export function isSelected(
  sheet: Worksheet,
  argc: number,
  value?: unknown,
): unknown {
  if (!argc) {
    const stored = sheet.settings.isSelected;
    if (stored !== undefined) return stored;
    return !!sheet.parent && sheet.parent.getActiveSheet() === sheet;
  }
  sheet.settings.isSelected = value;
  return sheet;
}
