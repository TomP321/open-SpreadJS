import type { ThreadedComment } from './thread.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { managerState } from './state.ts';

export function usedThreadRange(manager: ThreadedCommentManager): {
  minRow?: number;
  minCol?: number;
  maxRow?: number;
  maxCol?: number;
} {
  const state = managerState(manager);
  const out: {
    minRow?: number;
    minCol?: number;
    maxRow?: number;
    maxCol?: number;
  } = {};
  let hasThreads = false;
  for (const [row, byCol] of state.threads) {
    for (const col of byCol.keys()) {
      out.minRow = hasThreads ? Math.min(out.minRow!, row) : row;
      out.minCol = hasThreads ? Math.min(out.minCol!, col) : col;
      out.maxRow = hasThreads ? Math.max(out.maxRow!, row) : row;
      out.maxCol = hasThreads ? Math.max(out.maxCol!, col) : col;
      hasThreads = true;
    }
  }
  return out;
}

export function shiftThreads(
  manager: ThreadedCommentManager,
  axis: 'row' | 'col',
  index: number,
  count: number,
  remove: boolean,
): void {
  const state = managerState(manager);
  const moved = new Map<number, Map<number, ThreadedComment>>();
  for (const [row, byCol] of state.threads) {
    for (const [col, thread] of byCol) {
      const newRow =
        axis === 'row' ? _shiftIndex(row, index, count, remove) : row;
      const newCol =
        axis === 'col' ? _shiftIndex(col, index, count, remove) : col;
      if (newRow === undefined || newCol === undefined) continue;
      let cols = moved.get(newRow);
      if (!cols) moved.set(newRow, (cols = new Map()));
      cols.set(newCol, thread);
      thread._position(newRow, newCol);
    }
  }
  state.threads = moved;
  manager._invalidate();
}

function _shiftIndex(
  index: number,
  from: number,
  count: number,
  remove: boolean,
): number | undefined {
  if (remove) {
    if (index < from) return index;
    if (index < from + count) return undefined;
    return index - count;
  }
  if (index >= from) return index + count;
  return index;
}
