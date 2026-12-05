import { type SheetState } from './sheet-state.ts';

export function updateGroupHeaderWidth(this: SheetState): void {
  const enabled =
    (this.outlinePosition === 2 || this.outlinePosition === 3) &&
    this.groups.length > 0;
  if (enabled && this.baseRowHeaderWidth === undefined)
    this.baseRowHeaderWidth = this.getColumnWidth(0, 2);
  if (this.baseRowHeaderWidth !== undefined) {
    this.setColumnWidth(
      0,
      this.baseRowHeaderWidth + (enabled ? this.groups.length * 40 : 0),
      2,
    );
    if (!enabled) this.baseRowHeaderWidth = undefined;
  }
}

export function updateGroupVisibility(this: SheetState): void {
  for (const row of this.hiddenGroupRows) this.setRowVisible(row, true);
  this.hiddenGroupRows.clear();
  if (!this.collapsedGroups.size) return;
  const length = this.view?.visibleLength() ?? 0;
  for (let row = 0; row < length; row++) {
    let visible = true;
    for (let level = 0; level < this.groups.length; level++) {
      const key = this.groupKey(level, row);
      if (
        this.collapsedGroups.has(key) &&
        row > 0 &&
        this.groupKey(level, row - 1) === key
      )
        visible = false;
    }
    if (!visible) {
      this.setRowVisible(row, false);
      this.hiddenGroupRows.add(row);
    }
  }
}

export function updateHierarchyVisibility(this: SheetState): void {
  for (const row of this.hiddenHierarchyRows) {
    if (!this.hiddenGroupRows.has(row)) this.setRowVisible(row, true);
  }
  this.hiddenHierarchyRows.clear();
  const levels = this.hierarchyLevels;
  const collapsedLevels: number[] = [];
  levels.forEach((level, row) => {
    while (
      collapsedLevels.length &&
      collapsedLevels[collapsedLevels.length - 1]! >= level
    )
      collapsedLevels.pop();
    if (collapsedLevels.length) {
      this.setRowVisible(row, false);
      this.hiddenHierarchyRows.add(row);
    }
    const item = this.view?.hierarchyRow(row);
    if (item && this.collapsedHierarchy.has(item)) collapsedLevels.push(level);
  });
}
