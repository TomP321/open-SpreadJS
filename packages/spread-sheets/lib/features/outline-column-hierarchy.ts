import type { OutlineColumn } from './outline-column.ts';
import { type OutlineColumnState } from './outline-column-state.ts';

export function outlineColumnIndent(receiver: OutlineColumn, row: number): number {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    const column = Number(state._options.columnIndex ?? 0);
    const indent = state.sheet.getRange(row, column, 1, 1).textIndent();
    return typeof indent === 'number' ? indent : 0;
  }

export function outlineColumnGroup(receiver: OutlineColumn, row: number): number[] {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    const base = state._indent(row);
    const count = state.sheet.getRowCount();
    const result: number[] = [];
    for (let r = row + 1; r < count && state._indent(r) > base; r++) result.push(r);
    return result;
  }

export function outlineColumnParent(receiver: OutlineColumn, row: number): number | undefined {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as OutlineColumnState;
    const base = state._indent(row);
    for (let r = row - 1; r >= 0; r--) if (state._indent(r) < base) return r;
    return undefined;
  }
