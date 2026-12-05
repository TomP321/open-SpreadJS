import { type SheetState } from './sheet-state.ts';

export function expandGroup(
  this: SheetState,
  field: string,
  expand: boolean,
): void {
  const level = this.groups.findIndex((group) => group.field === field);
  if (level < 0 || !this.view) return;
  for (let row = 0; row < this.view.visibleLength(); row++) {
    const key = this.groupKey(level, row);
    if (expand) this.collapsedGroups.delete(key);
    else this.collapsedGroups.add(key);
  }
  this.updateGroupVisibility();
  this.updateHierarchyVisibility();
}

export function expandGroupItem(
  this: SheetState,
  level: number,
  index: number,
  expand: boolean,
): void {
  if (
    !this.view ||
    level < 0 ||
    level >= this.groups.length ||
    index < 0 ||
    index >= this.view.visibleLength()
  )
    return;
  const key = this.groupKey(level, index);
  if (expand) this.collapsedGroups.delete(key);
  else this.collapsedGroups.add(key);
  this.updateGroupVisibility();
  this.updateHierarchyVisibility();
}

export function expandHierarchyLevel(this: SheetState, level: number): void {
  this.collapsedHierarchy.clear();
  this.hierarchyLevels.forEach((depth, row) => {
    const item = this.view?.hierarchyRow(row);
    if (item && depth >= Math.max(0, level)) this.collapsedHierarchy.add(item);
  });
  this.updateHierarchyVisibility();
  this._invalidate();
}
