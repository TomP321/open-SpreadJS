import type { Slicer } from './slicer.ts';
import { TableSlicerData } from './table-data.ts';
import type { Table } from '../tables.ts';

export function matchesTable(slicer: Slicer, targetName: string): boolean {
  // Pivot subclasses expose this optional hook, including structurally compatible extensions.
  const names = (slicer as { getConnectedPivotTableNameList?(): string[] })
    .getConnectedPivotTableNameList;
  if (names)
    return names
      .call(slicer)
      .some((name: string) => name.toLowerCase() === targetName.toLowerCase());
  const table = (
    slicer.slicerData instanceof TableSlicerData ? slicer.slicerData : null
  )?.getTable();
  return (
    !!table && String(table.name()).toLowerCase() === targetName.toLowerCase()
  );
}

/** One shared TableSlicerData per table (the trial exposes it as table.getSlicerData()). */
export function ensureData(table: Table): TableSlicerData {
  // The table API returns unknown but creates and caches a TableSlicerData internally.
  return table.getSlicerData() as TableSlicerData;
}
