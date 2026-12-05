/* --------------------------------------------------------- shared shapes --- */

/**
 * Row/column window the designer reads back from `getSelections()` (the core
 * returns `Range` instances, which satisfy this) and synthesizes for the
 * active cell when there is no selection.
 */
export interface SelectionRange {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}

/** The copied/cut rectangle the core clipboard tracks per sheet. */
export interface ClipboardSource {
  sheetName: string;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}
