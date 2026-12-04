import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineSetCollapsed(receiver: Outline, index: number, collapsed: boolean): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    const item = state.items[index];
    if (!item || (!collapsed && !item.viewCollapsed && !item.collapsed)) return;
    const group = state.span(index) ?? { start: index, end: index, level: item.level };
    const marker = state.markerIndex(group);
    if (collapsed) {
      item.collapsed = true;
      for (let i = group.start; i <= group.end; i++) {
        state.ensure(i).viewCollapsed = true;
        state.setVisible(i, false);
      }
      const existing = marker >= 0 ? state.items[marker] : undefined;
      const summary = existing ?? (marker >= 0 ? Object.assign(state.ensure(marker), { level: -1 }) : undefined);
      // The entry on the summary side carries the collapsed flag; an existing
      // entry keeps its own visibility (it may belong to a still-collapsed group).
      if (summary) {
        summary.collapsed = true;
        summary._summary = true;
        if (!existing) state.setVisible(marker, true);
      }
    } else {
      item.collapsed = false;
      const hidden = state.collapsedNestedRows(group, group.level);
      for (let i = group.start; i <= group.end; i++) {
        const entry = state.items[i];
        if (!entry) continue;
        if (hidden.has(i)) continue;
        entry.viewCollapsed = false;
        state.setVisible(i, true);
      }
      const summary = marker >= 0 ? state.items[marker] : undefined;
      if (summary) summary.collapsed = false;
    }
    state.invalidateTree();
    state.sheet?.invalidateLayout();
  }

export function outlineCollapsedNestedRows(receiver: Outline, group: { start: number; end: number }, level: number): Set<number> {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    const hidden = new Set<number>();
    const walk = (from: number, to: number, base: number): void => {
      for (let index = from; index <= to; index++) {
        const entry = state.items[index];
        if (!entry || entry.level <= base) continue;
        let end = index;
        while (end + 1 <= to && (state.items[end + 1]?.level ?? -1) >= entry.level) end++;
        const marker = state.markerIndex({ start: index, end });
        if (marker >= 0 && state.items[marker]?.collapsed) for (let i = index; i <= end; i++) hidden.add(i);
        walk(index, end, entry.level);
        index = end;
      }
    };
    walk(group.start, group.end, level);
    return hidden;
  }
