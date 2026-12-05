/* Model engine behind the Data tab dialogs. Every function here is pure model
 * work (no UI): range detection, duplicate compaction, the text-to-columns
 * parser, the subtotal transformer and the auto-outline analyzer. Behaviour
 * mirrors the trial as observed through the public API. */
export type {
  Bounds,
  SortLevel,
  SortData,
  DuplicateData,
  TextColumnFormat,
  TextToColumnsData,
  SubtotalData,
} from './data-engine/types.ts';
export {
  columnName,
  parseDestinationAddress,
} from './data-engine/addresses.ts';
export {
  currentRegion,
  lineLooksLikeHeader,
  columnLabels,
} from './data-engine/region.ts';
export {
  levelSortInfo,
  sortInfosFor,
  applySortToSheet,
  sortKeyLabels,
} from './data-engine/sort.ts';
export type { LevelSortInfo } from './data-engine/sort.ts';
export { removeDuplicateRows } from './data-engine/duplicates.ts';
export type { DuplicateResult } from './data-engine/duplicates.ts';
export {
  delimiterChars,
  parseDelimited,
  parseFixedWidth,
  splitRows,
} from './data-engine/split-fields.ts';
export {
  coerceFieldValue,
  parseDateString,
} from './data-engine/field-formats.ts';
export { writeSplitColumns } from './data-engine/write-columns.ts';
export { subtotalWord } from './data-engine/subtotal-functions.ts';
export { removeSubtotalRows } from './data-engine/remove-subtotals.ts';
export { applySubtotalToSheet } from './data-engine/apply-subtotals.ts';
export {
  applyAutoOutline,
  sheetHasOutlines,
} from './data-engine/auto-outline.ts';
