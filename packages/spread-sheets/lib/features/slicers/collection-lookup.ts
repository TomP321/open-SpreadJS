import type { Slicer } from './slicer.ts';
import { TableSlicerData } from './table-data.ts';
import type { Table } from '../tables.ts';

export function matchesTable(slicer: Slicer, targetName: string): boolean {
  const names = (slicer as { getConnectedPivotTableNameList?(): string[] }).getConnectedPivotTableNameList;
  if (names) return names.call(slicer).some((name: string) => name.toLowerCase() === targetName.toLowerCase());
  const table = (slicer.slicerData instanceof TableSlicerData ? slicer.slicerData : null)?.getTable();
  return !!table && String(table.name()).toLowerCase() === targetName.toLowerCase();
}

/** One shared TableSlicerData per table (the trial exposes it as table.getSlicerData()). */
export function ensureData(table: Table): TableSlicerData {
  return table.getSlicerData() as TableSlicerData;
}
