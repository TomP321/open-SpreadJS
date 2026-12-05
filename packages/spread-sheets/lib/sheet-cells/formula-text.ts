import type { Worksheet } from '../worksheet.ts';
import { outOfBounds } from '../sheet-common.ts';
import { adjustFormula } from '../range.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function _getFormula(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): string | null {
  if (outOfBounds(sheet, row, col, area)) return null; // TASK 134 `getText_oob`: getFormula answers null outside the sheet
  return sheet.areas.get(area)?.cells.peek(row, col)?.formula ?? null;
}

export function _translateFormula(
  sheet: Worksheet,
  formula: string,
  rows: number,
  columns: number,
): string {
  return sheet.calcEngine?.translateFormula
    ? sheet.calcEngine.translateFormula(formula, rows, columns)
    : adjustFormula(formula, rows, columns);
}

export function _setFormulaText(
  sheet: Worksheet,
  row: number,
  col: number,
  formula: string,
): void {
  const cell = sheet.areas.get(VIEW)?.cells.peek(row, col);
  if (cell) cell.formula = formula;
}
