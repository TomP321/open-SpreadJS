
/** `getDirtyRows`/`getInsertRows` entry (the trial always carries `item`). */
export interface RowChangeInfo {
  row: number;
  item: unknown;
}
/** `getDeletedRows` entry (the trial carries the removed row's data item). */
export interface DeletedRowInfo {
  row: number;
  originalItem: unknown;
}
/** `getSortState` result, as the trial reports the last `sortRange` call. */
export interface SortState {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
  byRow: boolean;
  sortConditions: unknown[];
}
/** `hitTest` result (`IHitTestInformation`); the trial's `resizeInfo`/`dragInfo` extras are not reproduced. */
export interface HitTestInformation {
  x: number;
  y: number;
  rowViewportIndex: number | null;
  colViewportIndex: number | null;
  row?: number;
  col?: number;
  hitTestType: number;
  /** TASK 158: present (like the trial) for every point of the outline strip. */
  outlineHitInfo?: { what: string; info?: Record<string, number | boolean> };
}
