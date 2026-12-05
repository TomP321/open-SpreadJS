import type { PivotTable } from './types.ts';
import { extendView, recordView } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotPanelTable } from './active-pivot.ts';

/** Legacy command payloads accepted by the core but not described by the public pivot types. */
interface PivotCommandView {
  // The Designer round-trips show/position; the declared shape only describes useDefault/types.
  dimensionSubtotals(
    fieldName: string,
  ): { show?: boolean; position?: number } | undefined;
  dimensionSubtotals(
    fieldName: string,
    info: { show: boolean; position: number | undefined },
  ): void;
  // The core treats null as an explicit reset of the show-as mode.
  showDataAs(fieldName: string, info: null): void;
  // -1 is the removal sentinel recognized by updateField, outside PivotTableFieldType.
  updateField(fieldName: string, area: -1): void;
}

export function pivotCommandView(
  pivot: PivotTable,
): PivotCommandView & PivotTable {
  return extendView<PivotCommandView, PivotTable>(pivot);
}

/** Options of a pivot as a mutable record (our core keeps a plain object). */
export function pivotOptions(pivot: PivotTable): Record<string, unknown> {
  return recordView(pivot.options);
}

/** Re-apply after an options change (the trial repaints the whole pivot). */
export function reapply(pivot: PivotTable): void {
  pivot.suspendLayout();
  pivot.resumeLayout();
}

/** Run one model change on a pivot with paint batching + invalidation. */
export function withPivot(
  d: Designer,
  run: (pivot: PivotTable) => void,
): boolean {
  const pivot = pivotPanelTable(d);
  if (!pivot) return true;
  d.getWorkbook().suspendPaint();
  try {
    run(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
  return true;
}
