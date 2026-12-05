import type {
  PivotConditionType,
  PivotCaptionFilterOperator,
  PivotValueFilterOperator,
  PivotTop10FilterType,
  PivotTop10FilterOperator,
  SortType,
} from './type-enums.ts';
import type { IPivotReference } from './type-areas.ts';
export interface ITextCollectionCondition {
  list: string[];
  isAll: boolean;
}
export interface IPivotTextFilterInfo {
  textItem: ITextCollectionCondition;
}
export interface IPivotCaptionConditionFilterInfo {
  conType: PivotConditionType;
  val: string[];
  operator: PivotCaptionFilterOperator;
}
export interface IPivotValueConditionInfo {
  conType: PivotConditionType;
  val: number[];
  operator: PivotValueFilterOperator;
}
export interface IPivotTop10ConditionFilterInfo {
  conType: PivotConditionType;
  val: number;
  type: PivotTop10FilterType;
  operator: PivotTop10FilterOperator;
}
export type IPivotConditionFilterInfo = {
  conditionByName: string;
  condition:
    | IPivotCaptionConditionFilterInfo
    | IPivotValueConditionInfo
    | IPivotTop10ConditionFilterInfo
    | Record<string, unknown>;
};

export interface IPivotViewSortInfo {
  sortType?: SortType;
  sortValueFieldName?: string;
  sortByPivotReferences?: IPivotReference[];
  customSortCallback?: (
    items: unknown[],
    info: { sortType: SortType },
  ) => unknown[];
  customSortList?: (string | number)[];
}
