import type { PivotTable } from "./types.ts";
import { recordView } from "../core-internals.ts";
import type { DesignerApi as Designer } from "../designer-api.ts";
import { pivotPanelTable } from "./active-pivot.ts";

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
export function withPivot(d: Designer, run: (pivot: PivotTable) => void): boolean {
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
