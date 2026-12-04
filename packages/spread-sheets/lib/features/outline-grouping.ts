import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineGroup(receiver: Outline, index: number, count: number): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    if (count <= 0) return;
    for (let i = index; i < index + count; i++) {
      const existing = state.items[i];
      if (existing && existing.level >= 0) existing.level += 1;
      else {
        const item = state.ensure(i);
        item.level = 0;
        item.collapsed = false;
        item.viewCollapsed = false;
      }
    }
    state.invalidateTree();
    state.sheet?.invalidateLayout();
  }

export function outlineUngroupRange(receiver: Outline, index: number, count: number): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    // The trial drops one grouping level inside the range and keeps the entries
    // (their flags survive), so an outer group around the range stays grouped.
    // TASK 108 (trial probe): when the LAST level of an entry is dropped, a collapsed
    // group would otherwise orphan its rows hidden with no control left to show them —
    // the trial reveals them again.
    for (let i = index; i < index + count; i++) {
      const item = state.items[i];
      if (item) {
        item.level = Math.max(-1, item.level - 1);
        if (item.level < 0 && (item.collapsed || item.viewCollapsed)) { item.collapsed = false; item.viewCollapsed = false; }
      }
    }
    state.invalidateTree();
    state.sheet?.invalidateLayout();
  }

export function outlineTouchSummaryMarker(receiver: Outline, index: number): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    const group = state.span(index);
    if (!group) return;
    const marker = state.markerIndex(group);
    if (marker < 0) return;
    const item = state.items[marker];
    if (!item) Object.assign(state.ensure(marker), { level: -1, collapsed: false, viewCollapsed: false });
    else item.collapsed = false;
    state.invalidateTree();
    state.sheet?.invalidateLayout();
  }
