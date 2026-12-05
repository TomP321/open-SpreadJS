import { TableSlicerData } from './table-data.ts';
import type { SlicerCollection } from './collection.ts';
import type { CollectionState } from './collection-state.ts';

export function slicerCollectionOnCellChanged(
  receiver: SlicerCollection,
  row: number,
  col: number,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  const seen = new Set<TableSlicerData>();
  for (const item of state.items) {
    const data = item.slicerData;
    if (data instanceof TableSlicerData && !seen.has(data)) {
      seen.add(data);
      data._onCellChanged(row, col);
    }
  }
}

export function slicerCollectionRefreshForTables(
  receiver: SlicerCollection,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  for (const item of [...state.items]) {
    const data = item.slicerData;
    if (!(data instanceof TableSlicerData)) continue;
    const table = data.getTable();
    if (!table || !state.sheet.tables.findByName(String(table.name())))
      state.remove(String(item.name()));
    else if ((table.columns.length ?? 0) > 0) data.refresh();
  }
}
