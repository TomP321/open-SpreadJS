import type { Worksheet } from '../worksheet.ts';
import { Condition } from './conditions.ts';
import { type JsonRecord } from '../serialization.ts';
import type { RowFilterBase } from './filters.ts';

export interface RowFilterJSON extends JsonRecord {
  range?: { row: number; col: number; rowCount: number; colCount: number };
  filterItemMap?: { index: number; conditions: JsonRecord[] }[];
  filteredOutRows?: number[];
  filteredColumns?: number[];
  filterButtonVisibleInfo?: Record<string, boolean>;
  sortInfo?: { index: number; ascending: boolean };
  dialogVisibleInfo?: JsonRecord;
}

export interface RowFilterState {
  items: Map<number, Condition[]>;
  filtered: Set<number>;
  filteredColumns: Set<number>;
  buttons: Map<number, boolean>;
  sort: { index: number; ascending: boolean; compareFunction: null } | null;
  dialogVisible: JsonRecord;
  suppressFilteredOut: boolean;
  sheet?: Worksheet;
  tableName?: string;
  columnCount(): number;
  buttonKey(col: number): number;
  buttonColumn(key: number): number;
  eventArgs(columns: number[], action: number): JsonRecord;
}

// Same receiver, not a copy: private state and prototype remain on RowFilterBase.
export function rowFilterState(
  filter: RowFilterBase,
): Omit<RowFilterBase, never> & RowFilterState {
  // The internal view deliberately exposes only the private members used by the moved implementations.
  return filter as unknown as Omit<RowFilterBase, never> & RowFilterState;
}
