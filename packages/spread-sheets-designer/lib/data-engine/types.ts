export type Bounds = {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
};

export type SortLevel = {
  /** Region-relative column index (row index when sorting left to right); -1 = not chosen yet. */
  column: number;
  /** The trial's "Sort On" wording. */
  sortOn: 'Values' | 'Cell Color' | 'Font Color';
  /** The trial's "Order" wording: A to Z | Z to A | On Top | On Bottom. */
  order: string;
  /** Selected fill/font color for color sorts; '' = No Cell Color. */
  color: string;
};

export type SortData = {
  region: Bounds;
  hasHeaders: boolean;
  byRows: boolean;
  levels: SortLevel[];
};

export type DuplicateData = {
  region: Bounds;
  hasHeaders: boolean;
  /** Region-relative column indices that participate in the comparison. */
  columns: number[];
};

export type TextColumnFormat = {
  format: 'General' | 'Text' | 'Date' | 'Skip';
  dateType: string;
  thousandsSeparator?: string;
  decimalSeparator?: string;
};

export type TextToColumnsData = {
  mode: 'Delimited' | 'Fixed width';
  region: Bounds;
  delimiters: {
    tab: boolean;
    semicolon: boolean;
    comma: boolean;
    space: boolean;
    other: string;
  };
  consecutive: boolean;
  qualifier: string;
  /** Character offsets (in the trimmed source text) where fixed-width breaks sit. */
  breaks: number[];
  /** One entry per preview column. */
  formats: TextColumnFormat[];
  destination: string;
};

export type SubtotalData = {
  region: Bounds;
  /** Region-relative index of the "At each change in" column. */
  groupColumn: number;
  /** Sum | Count | Average | Max | Min | Product. */
  fn: string;
  /** Region-relative indices that receive subtotal formulas. */
  columns: number[];
  replace: boolean;
  pageBreak: boolean;
  summaryBelow: boolean;
};
