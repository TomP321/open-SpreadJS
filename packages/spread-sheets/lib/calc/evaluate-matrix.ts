import { type EvalContext } from './evaluate-types.ts';
import {
  Value,
  Missing,
  ScalarValue,
  MissingValue,
  CalcArray,
  ReferenceValue,
  raise,
  ErrorCode,
  isLambda,
} from './values.ts';
import { implicitIntersect } from './evaluate-intersection.ts';

export const MAX_ARRAY_CELLS = 1_048_576;

/** Converts a value to a rectangular matrix of scalar values. */
export function toMatrix(
  ctx: EvalContext,
  value: Value | Missing,
): ScalarValue[][] {
  if (value instanceof MissingValue) return [[null]];
  if (value instanceof CalcArray)
    return value.array.map((row) =>
      // Only references inside an array are intersected; other legacy items pass through.
      row.map((item) =>
        item instanceof ReferenceValue
          ? implicitIntersect(ctx, item)
          : (item as ScalarValue),
      ),
    );
  if (value instanceof ReferenceValue) {
    if (value.areas.length !== 1) raise(ErrorCode.value);
    const area = value.areas[0]!;
    if (area.sheet !== ctx.sheet) {
      // Cross-sheet references are fine: read through the host.
    }
    const rowCount = Math.max(0, area.r2 - area.r1 + 1);
    const colCount = Math.max(0, area.c2 - area.c1 + 1);
    if (rowCount * colCount > MAX_ARRAY_CELLS) raise(ErrorCode.value);
    const matrix: ScalarValue[][] = [];
    for (let r = 0; r < rowCount; r++) {
      const row: ScalarValue[] = [];
      for (let c = 0; c < colCount; c++)
        row.push(ctx.host.getCellValue(area.sheet, area.r1 + r, area.c1 + c));
      matrix.push(row);
    }
    return matrix;
  }
  if (isLambda(value)) raise(ErrorCode.value);
  return [[value]];
}

/** Number of rows/columns of a matrix. */
export function matrixSize(matrix: ScalarValue[][]): [number, number] {
  let cols = 0;
  for (const row of matrix) cols = Math.max(cols, row.length);
  return [matrix.length, cols];
}

/** Applies a scalar function elementwise with Excel broadcasting. */
export function elementwise(
  left: ScalarValue[][],
  right: ScalarValue[][],
  operation: (a: ScalarValue, b: ScalarValue) => ScalarValue,
): CalcArray {
  const [rows, cols] = matrixSize(left);
  const [rightRows, rightCols] = matrixSize(right);
  const resultRows = Math.max(rows, rightRows);
  const resultCols = Math.max(cols, rightCols);
  if (
    (rows !== resultRows && rows !== 1) ||
    (rightRows !== resultRows && rightRows !== 1) ||
    (cols !== resultCols && cols !== 1) ||
    (rightCols !== resultCols && rightCols !== 1)
  )
    raise(ErrorCode.value);
  const result: ScalarValue[][] = [];
  for (let r = 0; r < resultRows; r++) {
    const row: ScalarValue[] = [];
    for (let c = 0; c < resultCols; c++) {
      const a = left[rows === 1 ? 0 : r]?.[cols === 1 ? 0 : c] ?? null;
      const b =
        right[rightRows === 1 ? 0 : r]?.[rightCols === 1 ? 0 : c] ?? null;
      row.push(operation(a, b));
    }
    result.push(row);
  }
  return new CalcArray(result);
}

export function mapMatrix(
  matrix: ScalarValue[][],
  operation: (value: ScalarValue) => ScalarValue,
): CalcArray {
  return new CalcArray(matrix.map((row) => row.map(operation)));
}
