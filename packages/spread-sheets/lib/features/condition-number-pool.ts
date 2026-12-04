import type { Range } from '../primitives.ts';
import { type EvalHost } from './conditions.ts';

/** Numeric values inside a rectangle (row-major, blanks and non-numbers skipped). */
export function numberPool(evaluator: unknown, range: Range): number[] {
  // The public evaluator is unknown; preserve the existing structural getValue check.
  const sheet = evaluator as EvalHost | undefined;
  const out: number[] = [];
  if (!sheet || typeof sheet.getValue !== 'function') return out;
  for (let r = range.row; r < range.row + range.rowCount; r++)
    for (let c = range.col; c < range.col + range.colCount; c++) {
      const value = sheet.getValue(r, c);
      if (typeof value === 'number') out.push(value);
    }
  return out;
}
