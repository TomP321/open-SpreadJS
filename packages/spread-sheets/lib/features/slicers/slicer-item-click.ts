import type { Slicer } from './slicer.ts';
import { orderedEntries, applySelection } from './state.ts';
import { slicerLayout } from './paint.ts';
import { itemIndexAt } from './slicer-hit-test.ts';
import { repaint } from './slicer-view-paint.ts';

export function handleItemClick(
  slicer: Slicer,
  displayIndex: number,
  event: PointerEvent,
): void {
  if (slicer.multiSelect() && startDragSelect(slicer, displayIndex, event))
    return;
  applyItemClick(slicer, displayIndex, event.ctrlKey || event.metaKey);
}

/** Non-drag item activation, matching the trial's multiSelect/click matrix. */
export function applyItemClick(
  slicer: Slicer,
  displayIndex: number,
  ctrl = false,
): void {
  const entries = orderedEntries(slicer, false);
  const entry = entries[displayIndex];
  if (!entry || !slicer.slicerData) return;
  const items = slicer.getVisibleItems();
  const exclusiveSelected = items
    .map((item, index) => (item.selected ? entries[index]?.index : undefined))
    .filter((index): index is number => index !== undefined);
  if (slicer.multiSelect() || ctrl) {
    // Trial: multiSelect (or holding ctrl) toggles the clicked item.
    const next = exclusiveSelected.includes(entry.index)
      ? exclusiveSelected.filter((index) => index !== entry.index)
      : [...exclusiveSelected, entry.index];
    applySelection(slicer, next);
  } else if (
    exclusiveSelected.length === 1 &&
    exclusiveSelected[0] === entry.index
  ) {
    return; // single-select: the only selected item stays selected
  } else {
    applySelection(slicer, [entry.index]); // single-select: replace
  }
}

/** Compute the current exclusive-selection indexes from the display items. */
function currentExclusive(slicer: Slicer): number[] {
  const entries = orderedEntries(slicer, false);
  return slicer
    .getVisibleItems()
    .map((item, index) => (item.selected ? entries[index]?.index : undefined))
    .filter((index): index is number => index !== undefined);
}

/** Toggle the item at display index through the data model. */
function toggleItem(slicer: Slicer, displayIndex: number): void {
  const entry = orderedEntries(slicer, false)[displayIndex];
  if (!entry) return;
  const selection = currentExclusive(slicer);
  const next = selection.includes(entry.index)
    ? selection.filter((index) => index !== entry.index)
    : [...selection, entry.index];
  applySelection(slicer, next);
}

/**
 * Drag-select across items (multiSelect on): the trial toggles EVERY item the
 * pointer passes once, starting with the pressed one. The pointerdown itself
 * acts as the click, so a plain click still toggles a single item.
 */
function startDragSelect(
  slicer: Slicer,
  displayIndex: number,
  event: PointerEvent,
): boolean {
  if (!slicer.multiSelect() || !slicer.slicerData) return false;
  const zoom = slicer._sheet?._view()?.zoom ?? 1;
  // This handler is attached to the slicer HTMLElement.
  const root = event.currentTarget as HTMLElement;
  const layout = slicerLayout(
    Number(slicer.width()),
    Number(slicer.height()),
    Number(slicer.itemHeight()),
    Number(slicer.columnCount()),
    slicer.getVisibleItems().length,
    slicer.showHeader() !== false,
  );
  const visited = new Set<number>([displayIndex]);
  toggleItem(slicer, displayIndex);
  const move = (e: PointerEvent): void => {
    const rect = root.getBoundingClientRect();
    const index = itemIndexAt(
      slicer,
      layout,
      (e.clientX - rect.left) / zoom,
      (e.clientY - rect.top) / zoom,
    );
    if (index < 0 || visited.has(index)) return;
    visited.add(index);
    toggleItem(slicer, index);
    repaint(slicer);
  };
  const up = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    repaint(slicer);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  return true;
}
