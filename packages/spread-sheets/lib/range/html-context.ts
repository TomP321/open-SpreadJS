import { GC } from '../generated/enums.ts';

export const AREAS = GC.Spread.Sheets.SheetArea;
export const HEADERS = GC.Spread.Sheets.HeaderOptions;
export const { viewport, rowHeader, colHeader } = AREAS;
export const DECORATIONS = GC.Spread.Sheets.TextDecorationType;

export interface HtmlCell {
  /** `v` for a viewport cell, otherwise the header kind with its axis index. */
  row?: number;
  col?: number;
  header?: 'row' | 'col' | 'corner';
}
