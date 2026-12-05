/**
 * Worksheet data/state API (task 38 item 3): the trial-verified behaviour of
 * `getDirtyRows`/`getInsertRows`/`getDeletedRows`, `getDataItem`/`getDataColumnName`,
 * `getSortState`, `isSelected`, `editorStatus`, `hitTest` and `reset`.
 *
 * Every rule here comes from calling the official 19.2.5 trial through the
 * public API (see `.probe/report-item3*.json`); nothing was read from the
 * official sources.
 */
export type {
  RowChangeInfo,
  DeletedRowInfo,
  SortState,
  HitTestInformation,
} from './sheet-state/types.ts';
export { RowIndexList } from './sheet-state/row-index-list.ts';
export {
  boundView,
  getDataItem,
  getDataColumnName,
} from './sheet-state/bound-data.ts';
export {
  captureBoundOriginal,
  getDirtyRows,
  getInsertRows,
  getDeletedRows,
  noteRowChange,
} from './sheet-state/row-changes.ts';
export { getSortState, noteSortRange } from './sheet-state/sort-state.ts';
export { isSelected } from './sheet-state/selected.ts';
export {
  editorStatus,
  startEdit,
  setEditorStatus,
  endEdit,
  isEditing,
} from './sheet-state/editor.ts';
export { reset } from './sheet-state/reset.ts';
export { nextSheetToken } from './sheet-state/token.ts';
export { hitTest } from './sheet-state/hit-test.ts';
