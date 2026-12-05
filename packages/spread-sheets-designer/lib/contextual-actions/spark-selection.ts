import { activeRanges, activeSheet } from '../commands/base.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { cursor } from './shared.ts';
import type { Spark } from './spark-types.ts';

/** The sparkline stored on the active cell (trial's `SparklineSelected`). */
export function activeSparkline(d: Designer): Spark | null {
  const sheet = activeSheet(d);
  const { row, col } = cursor(d);
  return (
    (sheet.getSparkline(
      row,
      col,
    ) /* The core sparkline getter supplies the concrete Spark view. */ as Spark | null) ??
    null
  );
}

export function hasActiveSparkline(d: Designer): boolean {
  return activeSparkline(d) !== null;
}

/**
 * The sparkline function name of the active cell's formula (trial's
 * `FormulaSparklineSelected`). A formula whose called function is a
 * `*SPARKLINE*` function (the whole built-in family — LINESPARKLINE,
 * COLUMNSPARKLINE, PIESPARKLINE, …) counts; nested calls are scanned too.
 */
export function activeFormulaSparkline(d: Designer): string | null {
  const sheet = activeSheet(d);
  const { row, col } = cursor(d);
  const formula = String(sheet.getFormula(row, col) ?? '').trim();
  if (!formula) return null;
  const names = formula.match(/([A-Z][A-Z0-9_.]*)\s*\(/gi) ?? [];
  for (const raw of names) {
    const name = raw
      .replace(/\s*\($/, '')
      .toUpperCase()
      .replace(/^[^.]*\./, '');
    if (/SPARKLINE/.test(name)) return name;
  }
  return null;
}

export function hasActiveFormulaSparkline(d: Designer): boolean {
  return activeFormulaSparkline(d) !== null;
}
/** Every sparkline whose cell falls inside the current selection (Group/Clear act on those). */
export function selectedSparklines(d: Designer): Spark[] {
  const sheet = activeSheet(d);
  const out: Spark[] = [];
  for (const range of activeRanges(sheet)) {
    for (let row = range.row; row < range.row + range.rowCount; row++) {
      for (let col = range.col; col < range.col + range.colCount; col++) {
        // The core sparkline getter supplies the concrete Spark view.
        const spark = sheet.getSparkline(row, col) as Spark | null;
        if (spark) out.push(spark);
      }
    }
  }
  return out;
}
