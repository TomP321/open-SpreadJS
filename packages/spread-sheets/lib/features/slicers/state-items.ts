import { SLICER_BLANK_TEXT, type SlicerItem } from './types.ts';
import type { Slicer } from './slicer.ts';
import { GC } from '../../generated/enums.ts';

const SortState = GC.Spread.Sheets.SortState;

/**
 * Entry lists. Two orders exist (trial-verified):
 *  - `orderedEntries(slicer, true)`  — the public `getItems()` list: ALL exclusive
 *    values, case-insensitive text ascending, unaffected by sortState or the
 *    show*NoData* flags (each entry carries `selected` / `noData` instead).
 *  - `orderedEntries(slicer, false)` — the DISPLAY list (painting, hit-testing,
 *    clicking): sorted by sortState (none = data order), no-data items removed
 *    when showNoDataItems(false) and pushed to the end when
 *    showNoDataItemsInLast(true) (the trial default).
 */
interface EntrySource {
  slicerData: Slicer['slicerData'];
  columnName(): string;
  sortState(): unknown;
  showNoDataItems(): unknown;
  showNoDataItemsInLast(): unknown;
}

export function orderedEntries(
  slicer: EntrySource,
  all = true,
): { index: number; text: string }[] {
  const data = slicer.slicerData;
  const column = slicer.columnName();
  if (!data) return [];
  const texts = data.getExclusiveData(column);
  let entries = texts.map((text: string, index: number) => ({ index, text }));
  const noDataOf = (entry: { index: number; text: string }): boolean =>
    entry.text !== '' && typeof data.hasRowForOtherColumns === 'function'
      ? !data.hasRowForOtherColumns(column, entry.index)
      : false;
  if (all) return entries.sort((a, b) => compareText(a.text, b.text));
  const sortState = Number(slicer.sortState());
  if (
    sortState === Number(SortState.ascending) ||
    sortState === Number(SortState.descending)
  )
    entries.sort(
      (a, b) =>
        compareText(a.text, b.text) *
        (sortState === Number(SortState.ascending) ? 1 : -1),
    );
  if (slicer.showNoDataItems() === false)
    entries = entries.filter((entry) => !noDataOf(entry));
  if (slicer.showNoDataItemsInLast() !== false) {
    const withData = entries.filter((entry) => !noDataOf(entry));
    const without = entries.filter((entry) => noDataOf(entry));
    return [...withData, ...without];
  }
  return entries;
}

function compareText(a: string, b: string): number {
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

export function slicerItems(slicer: Slicer, all = true): SlicerItem[] {
  const data = slicer.slicerData;
  const column = slicer.columnName();
  const entries = orderedEntries(slicer, all);
  if (!data)
    return entries.map((entry) => ({
      text: displayText(entry.text),
      value: entry.text,
      selected: true,
      noData: false,
    }));
  const selected = data.getSelectedIndexes(column);
  return entries.map((entry) => ({
    text: displayText(entry.text),
    value: entry.text,
    selected: selected === null ? true : selected.includes(entry.index),
    noData:
      entry.text !== '' && !data.hasRowForOtherColumns(column, entry.index),
  }));
}

export function displayText(text: string): string {
  return text === '' ? SLICER_BLANK_TEXT : text;
}

/** Apply a new selection (list of exclusive indexes) through the data model. */
export function applySelection(
  slicer: Slicer,
  exclusiveIndexes: number[],
): void {
  const data = slicer.slicerData;
  if (!data) return;
  const column = slicer.columnName();
  const total = data.getExclusiveData(column).length;
  if (!exclusiveIndexes.length || exclusiveIndexes.length >= total)
    data.doUnfilter(column);
  else
    data.doFilter(column, {
      exclusiveRowIndexes: [...exclusiveIndexes].sort((a, b) => a - b),
    });
}
