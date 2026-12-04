import { type StoredOutlineJSON } from './outline-column-types.ts';
import type { OutlineColumn } from './outline-column.ts';
import { type OutlineColumnState } from './outline-column-state.ts';

export function outlineColumnSyncJSON(receiver: OutlineColumn, withData: boolean): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    if (!Object.keys(state._options).length) return;
    const result: StoredOutlineJSON = { ...state._options };
    if (withData && state._checked) {
      let data: Record<string, { checked: boolean }> | undefined;
      for (let row = 0; row < state._checked.length; row++) {
        if (!state._checked[row]) continue;
        (data ??= {})[String(row)] = { checked: true };
      }
      if (data) result.data = data;
    }
    state.sheet.extraJSON.outlineColumnOptions = result;
  }

export function outlineColumnEnsureLoaded(receiver: OutlineColumn): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    if (state._loaded) return;
    state._loaded = true;
    // extraJSON is open; the stored outline column bag has this shape on restore.
    const stored = state.sheet.extraJSON.outlineColumnOptions as StoredOutlineJSON | undefined;
    if (!stored || typeof stored !== 'object') return;
    const { data, ...rest } = stored;
    state._options = rest;
    if (data && typeof data === 'object') {
      const rows = Object.keys(data).map(Number);
      const maxRow = Math.max(state.sheet.getRowCount() - 1, ...rows, 0);
      state._checked = state._resize(new Array(maxRow + 1).fill(false), maxRow + 1, false);
      for (const row of rows) if (data[String(row)]?.checked) state._checked[row] = true;
    } else if (state._options.showCheckBox) {
      state._checked = state._resize([], state.sheet.getRowCount(), false);
    }
  }
