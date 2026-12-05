/**
 * Pivot area interaction (TASK 42 item 2).
 * Wraps the core `Interaction` so clicks on the pivot decorations drawn by
 * hooks.ts toggle expand/collapse or open the label/value filter dropdown
 * ("Select field" panel, like the trial), and double-clicks on data cells
 * drill down (show details) into a new worksheet. Installed from
 * `bindPivotHooks` (src/index.ts registers the class).
 */
import { asRecord } from '../object-access.ts';
import {
  pivotHit,
  pivotHitValue,
  fieldForButtonCell,
  type InteractionPatched,
} from './interaction-hit.ts';
import { openPivotFilterDropdown } from './interaction-filter-dropdown.ts';

export { pivotHit } from './interaction-hit.ts';
export { openPivotFilterDropdown } from './interaction-filter-dropdown.ts';

/* -------------------------------------------------------------- installation */

let installed = false;

export function installPivotInteraction(InteractionClass: {
  prototype: Record<string, unknown>;
}): void {
  if (installed) return;
  installed = true;
  const proto = asRecord(InteractionClass.prototype);
  // The hook patches the interaction prototype; its installed handlers are dynamically typed.
  const originalPointerDown = proto.pointerDown as (event: Event) => void;
  // Same dynamic prototype contract for the double-click handler.
  const originalDoubleClick = proto.doubleClick as (event: Event) => void;
  proto.pointerDown = function (this: InteractionPatched, event: Event): void {
    // The wrapped mouse handler reads pointer coordinates/button, including synthetic events.
    const mouse = event as MouseEvent;
    if (mouse.button === 0 || mouse.button === undefined) {
      const { x, y } = this.point(mouse);
      const hit = pivotHit(this, x, y);
      if (hit) {
        event.stopPropagation();
        event.preventDefault();
        if (hit.kind === 'drill') {
          if (hit.cell.drillField && hit.cell.drillItem !== undefined)
            hit.table.collapse(
              hit.cell.drillField,
              hit.cell.drillItem,
              !(hit.cell.collapsed ?? false),
            );
        } else {
          const fieldName = fieldForButtonCell(hit.table, hit.cell);
          if (fieldName)
            openPivotFilterDropdown(
              hit.table,
              fieldName,
              this.view.root,
              hit.rect.x,
              hit.rect.y + hit.rect.height + 1,
            );
        }
        return;
      }
    }
    originalPointerDown.call(this, event);
  };
  proto.doubleClick = function (this: InteractionPatched, event: Event): void {
    // The wrapped mouse handler reads pointer coordinates/button, including synthetic events.
    const mouse = event as MouseEvent;
    const { x, y } = this.point(mouse);
    const manager = this.view.sheet?.pivotTables;
    if (manager?._list) {
      const hit = pivotHitValue(manager._list(), this, x, y);
      if (hit) {
        event.stopPropagation();
        hit.table._showDetails(hit.r, hit.c);
        return;
      }
    }
    originalDoubleClick.call(this, event);
  };
}
