import type { Style } from '../primitives.ts';
import type { SubtotalType, PivotAreaType } from './type-enums.ts';
export interface IPivotReference {
  fieldName: string;
  subtotal?: boolean;
  subtotalTypes?: SubtotalType[];
  items?: string[];
}

export interface IPivotArea {
  type?: PivotAreaType;
  fieldName?: string;
  labelOnly?: boolean;
  dataOnly?: boolean;
  grandRow?: boolean;
  grandCol?: boolean;
  references?: IPivotReference[];
}

export interface IPivotStyle {
  pivotArea?: IPivotArea;
  style?: Style;
}

export type IPivotAreasCollection = { [pivotTableName: string]: IPivotArea[] };
