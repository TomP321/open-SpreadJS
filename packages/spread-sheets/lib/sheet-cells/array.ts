import type { Worksheet } from '../worksheet.ts';
import { count } from '../sheet-common.ts';

export function getArray(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  getFormula = false,
): unknown[][] {
  count(rowCount);
  count(colCount);
  // TASK 134 (`B.ga_neg`, `B.ga_oob_rows`, `B.ga_oob_cols`): the trial CLAMPS to the
  // sheet's row/column count (never throws for out-of-sheet coordinates; a negative
  // start answers an empty array).
  if (
    !Number.isSafeInteger(row) ||
    !Number.isSafeInteger(col) ||
    row < 0 ||
    col < 0
  )
    return [];
  const rows = Math.max(0, Math.min(rowCount, sheet.getRowCount() - row));
  const cols = Math.max(0, Math.min(colCount, sheet.getColumnCount() - col));
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) =>
      getFormula
        ? sheet.getFormula(row + r, col + c)
        : sheet.getValue(row + r, col + c),
    ),
  );
}

export function setArray(
  sheet: Worksheet,
  row: number,
  col: number,
  array: unknown[],
  setFormula = false,
): void {
  sheet.suspendCalcService();
  sheet.suspendPaint();
  try {
    // TASK 107: the trial also accepts a FLAT array — every element becomes a row of one cell
    // written downward (`setArray(14, 1, ['one','two','three'])` fills 15B, 16B and 17B).
    // Ours threw `values?.forEach is not a function` on that input.
    // The matrix branch retains permissive mixed-array input; the cast describes its existing row traversal.
    const rows: unknown[][] =
      Array.isArray(array) &&
      array.length > 0 &&
      !array.some((entry) => Array.isArray(entry))
        ? array.map((value) => [value])
        : (array as unknown[][]);
    rows.forEach((values, r) =>
      values?.forEach((value, c) => {
        if (setFormula)
          sheet.setFormula(
            row + r,
            col + c,
            value == null ? null : String(value),
          );
        else sheet.setValue(row + r, col + c, value);
      }),
    );
  } finally {
    sheet.resumeCalcService();
    sheet.resumePaint();
  }
}
