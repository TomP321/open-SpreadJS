import { deserializeValue, type JsonRecord } from '../serialization.ts';
import type { Outline } from './outlines.ts';
import { type OutlineState } from './outlines-state.ts';

export function outlineToJSON(receiver: Outline): JsonRecord {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    const result: JsonRecord = state.directionValue === 1 ? {} : { direction: state.directionValue };
    if (!state.items.length) return { ...result, items: [] };
    // TASK 139 (battery `g2.outlineRow_cmd`, official items `[, , item, item, item]`): the trial's
    // items array is SPARSE — unoutlined cells stay holes (normalized comparisons see no entry for
    // them), not explicit `null` members.
    const items: unknown[] = [];
    for (let i = 0; i < state.items.length; i++) if (state.items[i]) items[i] = { level: state.items[i]!.level, collapsed: state.items[i]!.collapsed, viewCollapsed: state.items[i]!.viewCollapsed };
    result.items = items;
    const runs = state.groups();
    if (runs.length) result.itemsData = runs.map((run) => ({ index: run.index, count: run.count, info: run.info }));
    return result;
  }

export function outlineFromJSON(receiver: Outline, data: unknown): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineState;
    // The restore path reads the raw object directly, retaining its original property-access semantics.
    const json = data as JsonRecord;
    const direction = Number(json.direction);
    state.directionValue = Number.isFinite(direction) ? direction : 1;
    state.items = [];
    for (const raw of Array.isArray(json.items) ? json.items : []) {
      if (!raw) {
        state.items.push(null);
        continue;
      }
      // Deserialization returns unknown; outline item fields are interpreted below without new validation.
      const item = deserializeValue(raw) as JsonRecord;
      state.items.push({
        level: Number(item.level ?? -1),
        collapsed: !!item.collapsed,
        viewCollapsed: !!item.viewCollapsed,
      });
    }
    // Restore row visibility for view-collapsed entries.
    state.items.forEach((item, index) => {
      if (item && item.viewCollapsed) state.setVisible(index, false);
    });
    state.invalidateTree();
  }
