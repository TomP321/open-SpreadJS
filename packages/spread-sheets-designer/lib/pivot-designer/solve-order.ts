import type { PivotTable } from './types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { dialogPivot } from './active-pivot.ts';
import { reapply } from './pivot-mutation.ts';

/** One solve-order entry: `source[item] = formula`, in the trial's priority order. */
export function solveOrderEntries(pivot: PivotTable): {
  sourceName: string;
  calcItemName: string;
  formula: string;
  priority: number;
}[] {
  return pivot
    .getCalcItems()
    .map((item) => ({
      sourceName: String(item.sourceName),
      calcItemName: String(item.calcItemName),
      formula: String(item.formula ?? ''),
      priority: Number(item.priority) || 0,
    }))
    .sort(
      (a, b) =>
        a.priority - b.priority || a.calcItemName.localeCompare(b.calcItemName),
    );
}

/**
 * Move Up/Move Down of the Solve Order dialog. The trial swaps the priorities (measured probe 9:
 * after Move Up of the second entry `getCalcItems()` answers `[ItemA priority 2, ItemB priority 1]`
 * and its report serialises the items in the new order). Our core's `updateCalcItem` keeps the
 * stored priority, so the designer rewrites the item list through the public API — the same
 * remove/re-add sequence the trial's own public API accepts (probe 5D) — which lands the items in
 * the new order with priorities 1..n.
 */
export function moveCalcItem(
  d: Designer,
  entry: { sourceName: string; calcItemName: string; formula: string },
  direction: 'up' | 'down',
): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  const items = solveOrderEntries(pivot);
  const index = items.findIndex(
    (item) =>
      item.sourceName === entry.sourceName &&
      item.calcItemName === entry.calcItemName,
  );
  if (index < 0) return;
  const swap = direction === 'up' ? index - 1 : index + 1;
  if (swap < 0 || swap >= items.length) return;
  const next = items.slice();
  const movedItem = next[index];
  next[index] = next[swap];
  next[swap] = movedItem;
  d.getWorkbook().suspendPaint();
  try {
    for (const item of items)
      pivot.removeCalcItem(item.sourceName, item.calcItemName);
    for (const item of next)
      pivot.addCalcItem(item.sourceName, item.calcItemName, item.formula);
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
