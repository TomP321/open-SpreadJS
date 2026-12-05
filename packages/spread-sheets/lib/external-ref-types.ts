/** Cell block of loaded values: row index to column index to value. */
export type ExternalSheetValues = Map<number, Map<number, unknown>>;

export interface ExternalReferenceItem {
  target: { row: number; col: number; sheetName: string };
  source: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
    sheetName: string;
  };
}

export interface ExternalReferenceEntry {
  /** Workbook name inside the brackets (`Book1.xlsx`). */
  name: string;
  /** Path prefix of the bracketed reference; empty for the bare form. */
  path: string;
  /** Sheet names of this workbook that formulas address, in first-seen order. */
  sheetNames: string[];
  /** Sheets whose values were loaded. A sheet is absent until values arrive. */
  values: Map<string, ExternalSheetValues>;
  /** Where each external range is read from. */
  items: ExternalReferenceItem[];
}
