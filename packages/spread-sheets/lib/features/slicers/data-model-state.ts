import type { ISlicerListener } from './types.ts';
import type { ColumnFilter, RangeTable } from './data-filter-types.ts';
import type { GeneralSlicerData } from './general-data.ts';

interface GeneralDataMembers {
  filters: Map<string, ColumnFilter>;
  listeners: ISlicerListener[];
  rangeTables: (RangeTable | undefined)[];
  staleRangeTable?: unknown[][];
  exclusive(columnName: string): string[];
  keepColumnRows(
    columnName: string,
    filter: ColumnFilter | undefined,
  ): Set<number>;
  visibleRows(): Set<number>;
  rowsKeptExcept(columnName: string): Set<number>;
  notifyFiltered(isPreview: boolean): void;
  walkRangeTables(starts: (number | null)[]): void;
  rangeTableStart(table: RangeTable): number;
}
export type GeneralDataState = Omit<GeneralSlicerData, never> &
  GeneralDataMembers;
