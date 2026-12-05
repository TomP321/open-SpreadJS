import {
  normalizeNumber,
  isError,
  parseNumberText,
  ErrorCode,
  dateToSerial,
} from '../values.ts';
import { Args, EvalContext, raiseError, raise } from '../evaluate.ts';

export function matMul(a: number[][], b: number[][]): number[][] {
  const rows = a.length;
  const cols = b[0]?.length ?? 0;
  const inner = b.length;
  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      for (let k = 0; k < inner; k++) sum += a[r]![k]! * b[k]![c]!;
      row.push(normalizeNumber(sum));
    }
    result.push(row);
  }
  return result;
}

export function determinant(matrix: number[][]): number {
  const n = matrix.length;
  const values = matrix.map((row) => row.slice());
  let det = 1;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++)
      if (Math.abs(values[row]![col]!) > Math.abs(values[pivot]![col]!))
        pivot = row;
    if (values[pivot]![col] === 0) return 0;
    if (pivot !== col) {
      [values[pivot], values[col]] = [values[col]!, values[pivot]!];
      det = -det;
    }
    det *= values[col]![col]!;
    const pivotValue = values[col]![col]!;
    for (let row = col + 1; row < n; row++) {
      const factor = values[row]![col]! / pivotValue;
      for (let c = col; c < n; c++)
        values[row]![c] = values[row]![c]! - factor * values[col]![c]!;
    }
  }
  return normalizeNumber(det);
}

export function invert(matrix: number[][]): number[][] | undefined {
  const n = matrix.length;
  const values = matrix.map((row, index) => [
    ...row,
    ...Array.from({ length: n }, (_, col) => (col === index ? 1 : 0)),
  ]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++)
      if (Math.abs(values[row]![col]!) > Math.abs(values[pivot]![col]!))
        pivot = row;
    if (Math.abs(values[pivot]![col]!) < 1e-15) return undefined;
    [values[pivot], values[col]] = [values[col]!, values[pivot]!];
    const pivotValue = values[col]![col]!;
    for (let c = 0; c < 2 * n; c++)
      values[col]![c] = values[col]![c]! / pivotValue;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = values[row]![col]!;
      if (!factor) continue;
      for (let c = 0; c < 2 * n; c++)
        values[row]![c] = values[row]![c]! - factor * values[col]![c]!;
    }
  }
  return values.map((row) =>
    row.slice(n).map((value) => normalizeNumber(value)),
  );
}

export function toNumberMatrix(
  args: Args,
  ctx: EvalContext,
  index: number,
): number[][] {
  const array = args.array(index);
  return array.array.map((row) =>
    row.map((value) => {
      if (isError(value)) raiseError(value);
      if (value === null) return 0;
      if (typeof value === 'number') return value;
      if (typeof value === 'boolean') return value ? 1 : 0;
      if (typeof value === 'string') {
        const parsed = parseNumberText(value);
        if (parsed === undefined) raise(ErrorCode.value);
        return parsed;
      }
      if (value instanceof Date) return dateToSerial(value);
      raise(ErrorCode.value);
    }),
  );
}
