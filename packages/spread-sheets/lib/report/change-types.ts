export type Field = {
  dbColumnName: string;
  formula: string;
  isPrimary?: boolean;
};
export type Rule = {
  name: string;
  tableName: string;
  fields: Field[];
  includeUnmodified?: boolean;
  skipRecordWithEmptyValue?: boolean;
};
export type FieldInfo = {
  state: 'normal' | 'new' | 'updated';
  row: number;
  col: number;
  oldValue?: unknown;
};
export type RecordInfo = {
  entity: Record<string, unknown>;
  info: Record<string, FieldInfo>;
};
export type Change = {
  records: RecordInfo[];
  deleteRecords: RecordInfo[];
  rule: Rule;
};
export type Cell = { field: string; row: number; col: number; value: unknown };
/**
 * How the trial binds a report row to a data record (TASK 48 probes `report-entry-probe`):
 * - `cells` resolves every requested field to the cell that carries the row's record value:
 *   the row's own instance cell, or - for a blank inserted row and for rows covered by a group
 *   span - the covering group header. A blank pending row keeps its own empty cell for a
 *   non-primary field (reported with state `new`) but falls back to the covering header for a
 *   primary field, never to the nearest plain record cell above.
 * - `covering` holds the primary values resolved from above: the group block the record writes
 *   into (a pending insert inside a group block belongs to that group).
 * - `dataIndex` is the index of the data record the row displays in the sheet's data order
 *   (filled instance rows at or above the row).
 */
export type RecordRef = {
  anchor: number;
  pendingNew: boolean;
  cells: Cell[];
  covering: Map<string, unknown>;
  dataIndex: number;
};
export type Sheet = {
  getValue(row: number, col: number): unknown;
  setValue(row: number, col: number, value: unknown): void;
  /** Report rows that display a data record (the generated cells of every bound vertical field). */
  boundDataRows(): number[];
};
export type ResolveRecord = (
  row: number,
  fields: Field[],
  forDelete: boolean,
) => RecordRef | undefined;
export type TableRows = () => Record<string, unknown>[];
export type Pending = { row: number; col: number; dropped: boolean };
export type Claim = {
  rule: string;
  primaries: { name: string; value: unknown; row: number; col: number }[];
  sig: string;
  target: number;
};
