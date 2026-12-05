import type {
  SubtotalType,
  DataPosition,
  PivotDataType,
  PivotTableFieldType,
  PivotSourceFieldType,
  PivotShowDataAs,
  PivotShowDataAsBaseItemType,
} from './type-enums.ts';
import type { Range } from '../primitives.ts';
export interface IPivotDataSource {
  source: string;
  autoRefresh?: boolean;
}
export type PivotSource = string | IPivotDataSource;

export interface IPivotItemInfo {
  fieldName: string;
  fieldItem: string;
}
export interface IValueInfo {
  sourceName: string;
  subtotalType: SubtotalType;
}
export interface IPivotNodeInfo {
  fieldInfos: IPivotItemInfo[];
  valueInfo: IValueInfo;
}
export interface IPivotOverwriteNodeInfo extends IPivotNodeInfo {
  value: number;
}

export interface IDataPosition {
  display?: boolean;
  positionType: DataPosition;
  positionIndex: number;
}
export interface IDimensionSubtotalsInfo {
  useDefault: boolean;
  types: SubtotalType[];
}

export interface IFieldInfo {
  fieldName: string;
  sourceName: string;
  dataType: PivotDataType;
  pivotArea: PivotTableFieldType;
  pivotIndex: number;
  start?: Date | number;
  end?: Date | number;
}
export interface ISourceFieldInfo {
  name: string;
  fieldType?: PivotSourceFieldType;
}

export interface IPivotTablePosition {
  row: number;
  col: number;
  sheetName?: string;
}
export interface IPivotTableRange {
  page: Range | null;
  content: Range | null;
}

export interface IPivotShowDataAsInfo {
  showDataAs: PivotShowDataAs;
  baseFieldName?: string;
  baseFieldItemType?: PivotShowDataAsBaseItemType;
  baseFieldItem?: string;
}
