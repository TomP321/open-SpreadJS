import type { ISlicerRangeConditional } from './types.ts';

export interface ColumnFilter {
  exclusiveRowIndexes?: number[];
  ranges?: ISlicerRangeConditional[];
  isPreview: boolean;
}

export interface RangeTable {
  /** Column index when the range filter created the table (never re-keyed). */
  colIndex: number;
}
