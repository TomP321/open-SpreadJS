import type { PivotBoundSlicer } from './pivot-bound-slicer.ts';
import type { PivotConnectionState } from './pivot-connection-state.ts';

export function resyncPivotSlicer(receiver: PivotBoundSlicer): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
  state._refreshData();
  const pending = state._pending;
  if (pending) {
    state._pending = null;
    state._applySelectionIndexes(pending);
  }
  state.pushSelection();
}

export function restorePivotSelection(
  receiver: PivotBoundSlicer,
  exclusiveIndexes: number[] | null,
): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
  if (exclusiveIndexes === null) {
    state._pending = null;
    return;
  }
  state._refreshData();
  if (state._dataKeys().length) {
    state._applySelectionIndexes(exclusiveIndexes);
  } else {
    state._pending = [...exclusiveIndexes];
  }
}
