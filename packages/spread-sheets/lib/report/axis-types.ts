import type { TemplateCell } from './template.ts';

export type Row = Record<string, unknown>;
export type Entry = [number, number, TemplateCell];

/** One expanded cell of a cross-axis template: its output position, merged size and block size. */
export type AxisCell = {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
  extent: number;
  colExtent: number;
  value: unknown;
  source: TemplateCell;
  from: [number, number];
  /** Context instances the layout has no room for: reported by `getCells` with a zero row count. */
  phantoms?: { value: unknown; rowCount: number; colCount: number }[];
};
export type AxisLayout = { cells: AxisCell[]; height: number; width: number };

export interface Node {
  row: number;
  col: number;
  cell: TemplateCell;
  field: string;
  axis: boolean;
  vParent?: Node;
  hParent?: Node;
  children: Node[];
}
export interface AxisInstance {
  value: unknown;
  rows: Row[];
  col: number;
}
