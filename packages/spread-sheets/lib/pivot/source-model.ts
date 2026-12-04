import type { Worksheet, WorkbookHost } from '../worksheet.ts';
export interface ResolvedSource {
  /** Normalised reference string, as `getSource()` reports it. */
  ref: string;
  fields: string[];
  rows: unknown[][];
  autoRefresh: boolean;
  /** The worksheet holding the source range, when it is a cell range. */
  sourceSheet?: Worksheet;
  /** Range of the source (header row included), when resolved from cells. */
  range?: { row: number; col: number; rowCount: number; colCount: number };
}

export interface PivotSheetLike {
  name(): string;
  getValue(row: number, col: number): unknown;
  parent?: WorkbookHost;
}
