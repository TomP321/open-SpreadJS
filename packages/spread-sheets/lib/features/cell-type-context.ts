import type { Worksheet } from '../worksheet.ts';
import type { Style } from '../primitives.ts';

export interface CellRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface CellTypeContext {
  sheet?: Worksheet;
  row?: number;
  col?: number;
  sheetArea?: number;
  cellStyle?: Style;
  sheetName?: string;
}
