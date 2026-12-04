import type { DesignerApi as Designer } from "../designer-api.ts";
import { withPivot, pivotOptions, reapply } from "./pivot-mutation.ts";
import type { PivotTable } from "./types.ts";
import { pivotActiveFieldName } from "./active-field.ts";

/* ------------------------------------------------ option/model primitives --- */
export function applyOption(d: Designer, key: string, value: unknown): boolean {
  return withPivot(d, (pivot) => {
    pivotOptions(pivot)[key] = value;
    reapply(pivot);
  });
}

export function toggleOption(d: Designer, key: string): boolean {
  return withPivot(d, (pivot) => {
    const options = pivotOptions(pivot);
    options[key] = !options[key];
    reapply(pivot);
  });
}

export function applyOption2(d: Designer, run: (pivot: PivotTable) => void): boolean {
  return withPivot(d, run);
}

export function applyLayout(d: Designer, layout: number): boolean {
  return withPivot(d, (pivot) => pivot.layoutType(layout as never));
}

export function applySubtotalType(d: Designer, subtotal: number): boolean {
  return withPivot(d, (pivot) => {
    const field = pivotActiveFieldName(d);
    if (!field) return;
    pivot.subtotalType(field, subtotal as never);
    reapply(pivot);
  });
}

export function applyDimensionSubtotals(d: Designer, show: boolean, position: number | undefined): boolean {
  return withPivot(d, (pivot) => {
    const field = pivotActiveFieldName(d);
    if (!field) return;
    pivot.dimensionSubtotals(field, { show, position } as never);
    reapply(pivot);
  });
}

/** Expand/collapse every item of the active field (trial "Expand/Collapse Field"). */
export function expandCollapseField(d: Designer, collapse: boolean): boolean {
  return withPivot(d, (pivot) => {
    const field = pivotActiveFieldName(d);
    if (!field) return;
    const items = pivot.getItemsByField(field) ?? [];
    for (const item of items) pivot.collapse(field, String(item), collapse);
    reapply(pivot);
  });
}
