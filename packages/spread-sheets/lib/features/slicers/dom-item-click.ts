import type { ItemSlicer } from './dom-item-slicer.ts';
import type { ItemSlicerDomState } from './dom-item-state.ts';
import { orderedEntries } from './state.ts';

export function clickItemSlicer(
  receiver: ItemSlicer,
  displayIndex: number,
): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as ItemSlicerDomState;
  const entries = orderedEntries({
    slicerData: state.slicerData,
    columnName: () => state.columnName,
    sortState: () => state.props.sortState,
    showNoDataItems: () => true,
    showNoDataItemsInLast: () => true,
  });
  const entry = entries[displayIndex];
  if (!entry || !state.slicerData) return;
  const current = state.slicerData.getSelectedIndexes(state.columnName);
  const total = state.slicerData.getExclusiveData(state.columnName).length;
  const selection = current ?? entries.map((item) => item.index);
  const next = selection.includes(entry.index)
    ? selection.filter((index) => index !== entry.index)
    : [...selection, entry.index];
  if (!next.length || next.length === total)
    state.slicerData.doUnfilter(state.columnName);
  else
    state.slicerData.doFilter(state.columnName, {
      exclusiveRowIndexes: next.sort((a, b) => a - b),
    });
}
