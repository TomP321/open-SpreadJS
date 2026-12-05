import type { PivotFieldModel } from './engine.ts';
import type { PivotLayoutModel } from './layout.ts';
export interface ColLeaf {
  kind: 'item' | 'subtotal' | 'grand';
  path: string[];
  level: number;
  depth: number;
  value: PivotFieldModel;
  groupStart: boolean;
}

export interface RowEntry {
  kind: 'item' | 'group' | 'subtotal' | 'grand' | 'blank';
  path: string[];
  level: number;
  firstOf: boolean[];
  values: boolean;
}

export type PivotLabel = (
  field: PivotFieldModel | undefined,
  key: string | undefined,
) => string;
export type FinishLayout = (
  pageRows: number,
  contentTop: number,
  rowCount: number,
  colCount: number,
) => PivotLayoutModel;
