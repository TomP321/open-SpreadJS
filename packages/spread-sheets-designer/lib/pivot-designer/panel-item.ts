import type { DesignerApi as Designer } from "../designer-api.ts";
import type { PivotTable } from "./types.ts";
import { pivotPanelTable } from "./active-pivot.ts";
import { withPivot } from "./pivot-mutation.ts";

/* -------------------------------------------- field-list panel item ops --- */
function panelField(d: Designer): { pivot: PivotTable; fieldName: string; area: number; index: number } | null {
  const open = d._pivotItemMenu;
  const pivot = pivotPanelTable(d);
  if (!open || !pivot) return null;
  const info = pivot.getField(open.fieldName);
  if (!info) return null;
  return { pivot, fieldName: open.fieldName, area: info.pivotArea, index: info.pivotIndex ?? 0 };
}

export function panelMoveItem(d: Designer, direction: 'up' | 'down' | 'beginning' | 'end'): boolean {
  return withPivot(d, (pivot) => {
    const target = panelField(d);
    if (!target) return;
    const siblings = pivot.getFieldsByArea(target.area as never).sort((a, b) => (a.pivotIndex ?? 0) - (b.pivotIndex ?? 0));
    const position = siblings.findIndex((f) => f.fieldName === target.fieldName);
    if (position < 0) return;
    const to = direction === 'up' ? position - 1 : direction === 'down' ? position + 1 : direction === 'beginning' ? 0 : siblings.length - 1;
    if (to < 0 || to >= siblings.length || to === position) return;
    pivot.updateField(target.fieldName, target.area as never, to);
  });
}

export function panelMoveItemTo(d: Designer, area: number): boolean {
  return withPivot(d, (pivot) => {
    const target = panelField(d);
    if (!target || target.area === area) return;
    pivot.updateField(target.fieldName, area as never);
  });
}

export function panelRemoveItem(d: Designer): boolean {
  return withPivot(d, (pivot) => {
    const target = panelField(d);
    if (!target) return;
    pivot.updateField(target.fieldName, -1 as never);
  });
}
