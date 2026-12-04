import { Events } from '../events.ts';
import type { OutlineColumn } from './outline-column.ts';
import { type OutlineColumnState } from './outline-column-state.ts';

export function outlineColumnSetCheckStatus(receiver: OutlineColumn, row: number, checkStatus: boolean): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    state._ensureLoaded();
    if (!state._enabled() || state._checked === null) return;
    const status = Boolean(checkStatus);
    state._resize(state._checked, state.sheet.getRowCount(), false);
    state._checked[row] = status;
    for (const child of state._group(row)) state._checked[child] = status;
    if (!status) {
      let current = row;
      for (;;) {
        const parent = state._parent(current);
        if (parent === undefined) break;
        state._checked[parent] = false;
        current = parent;
      }
    }
    state._syncJSON(true);
    state.sheet._emit(Events.OutlineColumnCheckStatusChanged, {
      sheet: state.sheet,
      sheetName: state.sheet.name(),
      row,
      col: state._options.columnIndex,
      status,
    });
  }
