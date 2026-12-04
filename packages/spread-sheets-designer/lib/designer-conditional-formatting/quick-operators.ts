import type { DesignerApi as Designer } from '../designer-api.ts';
import { cfEnums, cast } from './rule-access.ts';
import { activeSheet, selectionBounds } from '../commands/base.ts';

/* ------------------------------------------------------------------ quick rules (TASK 109) --- */

/** The `ComparisonOperators` / `TextComparisonOperators` members the quick dialogs need,
 *  read from the running core (the trial writes the same numbers into its rules). */
export function quickOperators(designer: Designer): { equalsTo: number; greaterThan: number; lessThan: number; between: number; contains: number } {
  const enums = cfEnums(designer);
  const comparison = cast(enums.ComparisonOperators ?? {}) as Record<string, number>;
  const text = cast(enums.TextComparisonOperators ?? {}) as Record<string, number>;
  return {
    equalsTo: Number(comparison.equalsTo ?? 0),
    greaterThan: Number(comparison.greaterThan ?? 2),
    lessThan: Number(comparison.lessThan ?? 4),
    between: Number(comparison.between ?? 6),
    contains: Number(text.contains ?? 0),
  };
}

/** The rule range of the current selection (every quick dialog works on it). */
export function quickRanges(designer: Designer): unknown[] {
  const sheet = activeSheet(designer);
  const bounds = selectionBounds(sheet);
  const sheets = cast(cast(cast(designer.gc).Spread).Sheets);
  const RangeCtor = sheets.Range as unknown as new (row: number, col: number, rowCount: number, colCount: number) => unknown;
  return [new RangeCtor(Math.max(0, bounds.row), Math.max(0, bounds.col), Math.max(1, bounds.rowCount), Math.max(1, bounds.colCount))];
}
