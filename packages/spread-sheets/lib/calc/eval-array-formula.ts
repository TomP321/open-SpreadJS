import type { CalcEngine, FormulaCell } from './engine.ts';
import { Value, ScalarValue, isArray, isReference } from './values.ts';
import { toMatrix } from './evaluate.ts';

export function applyArrayFormula(engine: CalcEngine,
    cell: FormulaCell,
    result: Value,
    range: { rowCount: number; colCount: number },
  ): void {
    let matrix: ScalarValue[][];
    if (isArray(result)) {
      // Array-formula results retain raw array items, even legacy non-scalar payloads.
      matrix = result.array.map((row) => row.map((item) => (item as ScalarValue)));
    } else if (isReference(result)) {
      matrix = toMatrix(engine.contextFor(cell.sheet, cell.row, cell.col, true), result);
    } else {
      // The cell writer accepts a scalar, but legacy results must pass through unchanged.
      matrix = [[result as ScalarValue]];
    }
    for (let row = 0; row < range.rowCount; row++) {
      for (let col = 0; col < range.colCount; col++) {
        const value = matrix[row]?.[col] ?? matrix[0]?.[0] ?? null;
        if (!row && !col) cell.value = value;
        else cell.sheet._setCalculatedValue(cell.row + row, cell.col + col, value);
      }
    }
    cell.sheet._setCalculatedValue(cell.row, cell.col, cell.value);
}
