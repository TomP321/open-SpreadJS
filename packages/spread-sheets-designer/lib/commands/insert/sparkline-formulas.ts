import { parseA1, toA1 } from './range.ts';

const FORMULA_SPARKLINES = new Set([
  'AREASPARKLINE',
  'PIESPARKLINE',
  'HBARSPARKLINE',
  'VBARSPARKLINE',
]);

/**
 * Computes the formulas to write for a "Create Sparklines" submission.
 * Mirrors the trial: formula kinds require a single location cell; the LINE /
 * COLUMN / WINLOSS family splits block data into one series per row and needs
 * one location cell per series (all in a single column or row).
 */
export function sparklineFormulas(
  fn: string,
  dataRef: string,
  locationRef: string,
): { row: number; col: number; formula: string }[] {
  const data = parseA1(dataRef);
  const location = parseA1(locationRef);
  if (FORMULA_SPARKLINES.has(fn) || !/^(LINE|COLUMN|WINLOSS)/.test(fn)) {
    if (location.rowCount > 1 || location.colCount > 1) {
      throw new Error(
        'Location reference does not support cell range, it should be single cell',
      );
    }
    return [
      {
        row: location.row,
        col: location.col,
        formula: `=${fn}(${toA1(data)})`,
      },
    ];
  }
  const singleColumn = data.rowCount > 1 && data.colCount === 1;
  const series = singleColumn || data.rowCount === 1 ? 1 : data.rowCount;
  if (series === 1) {
    if (location.rowCount > 1 || location.colCount > 1) {
      throw new Error(
        'Location reference does not support cell range, it should be single cell',
      );
    }
    const orientation = singleColumn ? 0 : 1;
    return [
      {
        row: location.row,
        col: location.col,
        formula: `=${fn}(${toA1(data)},${orientation})`,
      },
    ];
  }
  if (location.rowCount > 1 && location.colCount > 1) {
    throw new Error(
      'Location reference is not valid because the cells are not all in the same column or row. Select cells that are all in a single column or row',
    );
  }
  const cells: { row: number; col: number }[] = [];
  for (let i = 0; i < series; i++)
    cells.push({
      row: location.row + (location.rowCount > 1 ? i : 0),
      col: location.col + (location.rowCount > 1 ? 0 : i),
    });
  return cells.map((cell, i) => ({
    ...cell,
    formula: `=${fn}(${toA1({ row: data.row + i, col: data.col, rowCount: 1, colCount: data.colCount })},1)`,
  }));
}
