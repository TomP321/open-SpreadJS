import { View } from '../data/index.ts';
import { type SheetState } from './sheet-state.ts';

export function setDataView(this: SheetState, view: View): void {
  this.unsubscribe?.();
  if (this.view !== view) this.columnVisibility.clear();
  this.view = view;
  if (this.groups.length) view.groupBy(this.groups);
  this.unsubscribe = view.onChanged(() => this.refreshView());
  this.refreshView();
  for (const listener of this.viewListeners) listener();
}

export function editHierarchy(
  this: SheetState,
  operation: string,
  row: number,
  data?: Record<string, unknown>,
  withChildren = true,
): void {
  // Trial gate (.probe/api-sweep-item4d/e/f.json): with no outline column in the bound
  // view, promote/demote leave the table untouched on the trial (same data in/out);
  // inserts and moves run regardless. With an outlineColumn anywhere in the view the
  // trial executes and matches the semantics implemented here.
  if (
    (operation === 'promote' || operation === 'demote') &&
    !this._hasOutlineColumn()
  )
    return;
  this.view?.hierarchyEdit(operation, row, data, withChildren);
  this.refreshView();
}

export function _hasOutlineColumn(this: SheetState): boolean {
  const view = this.view;
  if (!view) return false;
  if (view.hierarchyOutlineColumn()) return true;
  // The no-index lookup returns the column array rather than the single-column union member.
  const columns = view.getColumn() as Record<string, unknown>[] | undefined;
  return !!columns?.some((column) => !!column.outlineColumn);
}
