import type { Worksheet } from '../worksheet.ts';
import type { CellsInfo, FormulaInfo } from '../calc/engine-introspect.ts';
import { _getFormula } from './formula-text.ts';

export function getPrecedents(
  sheet: Worksheet,
  row: number,
  col: number,
): CellsInfo[] {
  return sheet.calcEngine?.precedentsOf?.(sheet, row, col) ?? [];
}

export function getDependents(
  sheet: Worksheet,
  row: number,
  col: number,
): CellsInfo[] {
  return sheet.calcEngine?.dependentsOfCell?.(sheet, row, col) ?? [];
}

export function getFormulaInformation(
  sheet: Worksheet,
  row: number,
  col: number,
): FormulaInfo {
  const stored = row >= 0 && col >= 0 ? _getFormula(sheet, row, col) : null;
  return (
    sheet.calcEngine?.formulaInformationOf?.(sheet, row, col, stored) ?? {}
  );
}
