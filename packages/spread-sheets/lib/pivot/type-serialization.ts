import type { SubtotalType, PivotTableLayoutType } from './type-enums.ts';
import type {
  IPivotTextFilterInfo,
  IPivotConditionFilterInfo,
  IPivotViewSortInfo,
} from './type-filters.ts';
import type {
  IDataPosition,
  IPivotShowDataAsInfo,
  IDimensionSubtotalsInfo,
} from './type-fields.ts';
import type { IPivotStyle } from './type-areas.ts';
export interface IPivotTableView {
  name: string;
  config: ISerializeInfo;
}
export interface ISerializeFieldInfo {
  sourceName: string;
  displayName: string;
  subtotal?: SubtotalType;
  labelFilter?: IPivotTextFilterInfo | IPivotConditionFilterInfo;
  valueFilter?: IPivotConditionFilterInfo;
  sortInfo?: IPivotViewSortInfo;
  isShowSubtotalTop?: boolean;
  isShowSubtotal?: boolean;
}

export interface ISerializeInfo {
  layoutType?: PivotTableLayoutType;
  options?: Record<string, unknown>;
  theme?: string;
  valuePosition?: IDataPosition;
  pivotTablePosition?: number[];
  fieldsInfo?: ISerializeFieldInfo[][];
  styles?: IPivotStyle[];
  collapseItems?: Record<string, unknown>;
  showDataAsList?: {
    valueFieldName: string;
    showDataAsInfo: IPivotShowDataAsInfo;
  }[];
  dimensionSubtotalsInfo?: Record<string, IDimensionSubtotalsInfo>;
  showNoDataInfo?: Record<string, unknown>;
  fieldSortMap?: {
    sortMaps: Record<string, unknown>;
    sortTypes: Record<string, unknown>;
  };
}
