import { type OutlineItem } from './outline-types.ts';
import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineShift(
  receiver: Outline,
  index: number,
  amount: number,
  remove: boolean,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
  if (!state.items.length) return;
  const next: (OutlineItem | null)[] = [];
  // Index loop (not for..of): items can be a sparse array after a shift.
  for (let i = 0; i < state.items.length; i++) {
    const item = state.items[i];
    if (!item) continue;
    if (remove && i >= index && i < index + amount) continue;
    let target = i;
    if (i >= index + (remove ? amount : 0)) target += remove ? -amount : amount;
    next[target] = item;
  }
  if (!remove && !state.suspended) {
    for (let i = index; i < index + amount; i++) {
      const above = next[i - 1];
      if (above && above.level >= 0)
        next[i] = {
          level: above.level,
          collapsed: above.collapsed,
          viewCollapsed: false,
        };
    }
  }
  state.items = next;
  state.invalidateTree();
}
