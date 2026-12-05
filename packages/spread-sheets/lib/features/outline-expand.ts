import { OutlineInfo } from './outline-info.ts';
import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineExpand(
  receiver: Outline,
  level: number,
  expand: boolean,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const starts: number[] = [];
  for (let i = 0; i < state.items.length; i++) {
    const item = state.items[i];
    if (!item || item.level !== level) continue;
    if (i > 0 && state.getLevel(i - 1) >= level) continue;
    starts.push(i);
  }
  for (const index of starts)
    state.applySpan(
      state.span(index) ?? { start: index, end: index, level },
      expand,
      level,
    );
  state.invalidateTree();
  state.sheet?.invalidateLayout();
}

export function outlineExpandGroup(
  receiver: Outline,
  groupInfo: OutlineInfo,
  expand: boolean,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  state.applySpan(
    { start: groupInfo.start, end: groupInfo.end, level: groupInfo.level },
    expand,
    groupInfo.level,
  );
  state.invalidateTree();
  state.sheet?.invalidateLayout();
}

export function outlineApplySpan(
  receiver: Outline,
  group: { start: number; end: number; level: number },
  expand: boolean,
  level: number,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  const marker = state.markerIndex(group);
  if (expand) {
    const hidden = state.collapsedNestedRows(group, level);
    for (let i = group.start; i <= group.end; i++) {
      const entry = state.items[i];
      if (!entry) continue;
      if (hidden.has(i)) continue;
      entry.viewCollapsed = false;
      state.setVisible(i, true);
    }
    const summary = marker >= 0 ? state.items[marker] : undefined;
    if (summary && summary.level < level) summary.collapsed = false;
    return;
  }
  for (let i = group.start; i <= group.end; i++) {
    state.ensure(i).viewCollapsed = true;
    state.setVisible(i, false);
  }
  if (marker < 0) return;
  const existing = state.items[marker];
  const summary =
    existing ??
    Object.assign(state.ensure(marker), { level: -1, viewCollapsed: false });
  summary.collapsed = true;
  if (!existing) state.setVisible(marker, true);
  else summary._summary = true;
}
