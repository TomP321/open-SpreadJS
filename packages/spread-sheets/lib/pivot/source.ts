/**
 * Pivot data sources (TASK 41 item 1).
 * A `PivotSource` is a string (a table name or a `Sheet!A1:D10` range, the
 * table form also written as `=tableName`) or a `{ source, autoRefresh }`
 * descriptor. The first row of the resolved range carries the field headers.
 */
export type { ResolvedSource, PivotSheetLike } from './source-model.ts';
export {
  parseRangeRef,
  indexToLetters,
  lettersToIndex,
} from './source-reference.ts';
export { resolveSource } from './source-resolve.ts';
