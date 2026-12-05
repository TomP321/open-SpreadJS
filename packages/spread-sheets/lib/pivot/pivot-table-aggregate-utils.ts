import type { IPivotTableOption } from './types.ts';
import { Aggregator, PivotCache } from './engine.ts';
import { SubtotalType } from './types.ts';
// layout geometry helpers

export function missingText(options: IPivotTableOption): string {
  if (
    options.showMissing &&
    options.missingCaption !== undefined &&
    options.missingCaption !== ''
  )
    return String(options.missingCaption);
  return '';
}

export function aggregateRows(
  cache: PivotCache,
  rows: number[],
  sourceName: string,
  subtotal: SubtotalType,
): number | null {
  const index = cache.fieldIndex.get(sourceName);
  if (index === undefined) return null;
  const aggregator = new Aggregator();
  for (const row of rows) aggregator.add(cache.rows[row]?.[index]);
  const value = aggregator.result(subtotal);
  return value === null ? null : roundPivotValue(value);
}

/** The trial stores aggregated values with 14 significant digits. */
export function roundPivotValue(value: number): number {
  if (!Number.isFinite(value) || value === 0 || Number.isInteger(value))
    return value;
  return Number(value.toPrecision(14));
}
