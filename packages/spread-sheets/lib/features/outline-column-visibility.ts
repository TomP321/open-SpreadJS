import type { OutlineColumn } from './outline-column.ts';
import { type OutlineColumnState } from './outline-column-state.ts';

export function outlineColumnSetCollapsed(
  receiver: OutlineColumn,
  row: number,
  collapsed: boolean,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
  state._ensureLoaded();
  if (!state._enabled()) return;
  state._resize(state._collapsed, state.sheet.getRowCount(), false);
  state._collapsed[row] = Boolean(collapsed);
  if (collapsed) {
    let current = row;
    for (;;) {
      const child = current + 1;
      if (
        child >= state.sheet.getRowCount() ||
        state._indent(child) <= state._indent(current)
      )
        break;
      const grandChild = child + 1;
      if (
        grandChild >= state.sheet.getRowCount() ||
        state._indent(grandChild) <= state._indent(child)
      )
        break;
      state._collapsed[child] = true;
      current = child;
    }
  }
  state._applyVisibility();
}

export function outlineColumnHiddenRows(receiver: OutlineColumn): Set<number> {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
  const hidden = new Set<number>();
  const count = state.sheet.getRowCount();
  for (let r = 0; r < count; r++) {
    if (!state._collapsed[r]) continue;
    for (const child of state._group(r)) hidden.add(child);
  }
  return hidden;
}

export function outlineColumnApplyVisibility(receiver: OutlineColumn): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
  const hidden = state._hiddenRows();
  const count = state.sheet.getRowCount();
  for (let r = 0; r < count; r++) {
    const visible = !hidden.has(r);
    if (state.sheet.getRowVisible(r) !== visible)
      state.sheet.setRowVisible(r, visible);
  }
}
