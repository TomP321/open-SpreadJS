import type { Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';
import type { GoToSpecialData } from './go-to-special-data.ts';
import { runRanges } from './special-selection-ranges.ts';

/** Cell kind used by the Constants/Formulas sub-filters. */
function kindOf(
  value: unknown,
): 'numbers' | 'text' | 'logicals' | 'errors' | 'empty' {
  if (value === null || value === undefined || value === '') return 'empty';
  if (typeof value === 'number') return 'numbers';
  if (typeof value === 'boolean') return 'logicals';
  if (typeof value === 'object') {
    // Cell errors carry an optional error marker, but cell values are otherwise unknown.
    const error = (value as { error?: string }).error;
    if (error) return 'errors';
    return 'text';
  }
  const text = String(value);
  return /^#(DIV\/0!|REF!|VALUE!|NAME\?|NULL!|NUM!|N\/A|GETTING_DATA)/.test(
    text,
  )
    ? 'errors'
    : 'text';
}

export function selectMatchingCells(
  sheet: Worksheet,
  scope: Bounds,
  data: GoToSpecialData,
): SheetSelectionResult | null {
  const matches: { row: number; col: number }[] = [];
  const anyType = (filter: GoToSpecialData): boolean =>
    filter.numbers || filter.text || filter.logicals || filter.errors;
  const passType = (value: unknown, filter: GoToSpecialData): boolean => {
    const kind = kindOf(value);
    if (kind === 'empty') return false;
    return (
      (kind === 'numbers' && filter.numbers) ||
      (kind === 'text' && filter.text) ||
      (kind === 'logicals' && filter.logicals) ||
      (kind === 'errors' && filter.errors)
    );
  };
  const forEach = (visit: (row: number, col: number) => void): void => {
    for (let r = scope.row; r < scope.row + scope.rowCount; r++) {
      for (let c = scope.col; c < scope.col + scope.colCount; c++) visit(r, c);
    }
  };
  switch (data.option) {
    case 'notes':
      forEach((row, col) => {
        if (sheet.comments.get(row, col)) matches.push({ row, col });
      });
      return runRanges(matches);
    case 'constants':
      forEach((row, col) => {
        if (sheet.getFormula(row, col)) return;
        if (!anyType(data) || passType(sheet.getValue(row, col), data))
          matches.push({ row, col });
      });
      return runRanges(matches);
    case 'formulas':
      forEach((row, col) => {
        const formula = sheet.getFormula(row, col);
        if (formula == null || formula === '') return;
        const value = sheet.getValue(row, col);
        const kind = kindOf(value);
        const errorValue =
          kind === 'errors' ||
          /^#(DIV\/0!|REF!|VALUE!|NAME\?|NULL!|NUM!|N\/A|GETTING_DATA)/.test(
            String(sheet.getText(row, col)),
          );
        const isText = !errorValue && kind === 'text';
        const isLogical =
          !errorValue &&
          (kind === 'logicals' || /^TRUE$|^FALSE$/i.test(String(value)));
        const isNumber =
          !errorValue &&
          !isText &&
          !isLogical &&
          (kind === 'numbers' || value instanceof Date);
        if (
          (isNumber && data.numbers) ||
          (isText && data.text) ||
          (isLogical && data.logicals) ||
          (errorValue && data.errors)
        )
          matches.push({ row, col });
      });
      return runRanges(matches);
    case 'blanks':
      forEach((row, col) => {
        if (sheet.getValue(row, col) == null && !sheet.getFormula(row, col))
          matches.push({ row, col });
      });
      return runRanges(matches);
    default:
      return null;
  }
}
