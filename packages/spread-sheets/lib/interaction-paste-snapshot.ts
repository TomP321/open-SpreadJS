import { Style } from './primitives.ts';
interface PasteSpan {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}
export interface PasteCellsSnapshot {
  spans: PasteSpan[];
  beforeSpans: PasteSpan[];
  before: {
    value: unknown;
    formula: unknown;
    style: Style | null | undefined;
  }[][];
  next: { write: boolean; value: unknown; style: Style | null | undefined }[][];
}
