/**
 * GC.Spread.Pivot / GC.Pivot public type shapes (TASK 41).
 * Field names and semantics follow the v19.2.5 public d.ts contract.
 * Enums are re-exported from the single generated source so that the values
 * shared between `GC.Pivot` and `GC.Spread.Pivot` keep reference identity.
 */
export {
  DataPosition,
  SubtotalType,
  SortType,
  PivotDataType,
  PivotSourceFieldType,
  PivotConditionType,
  PivotCaptionFilterOperator,
  PivotValueFilterOperator,
  PivotTop10FilterOperator,
  PivotTop10FilterType,
  PivotShowDataAs,
  PivotShowDataAsBaseItemType,
  DisplayFields,
  GrandTotalPosition,
  SubtotalsPosition,
  PivotTableFieldType,
  PivotTableLayoutType,
  PivotAreaType,
  PivotAreaAxisType,
  PivotAreaReference,
  CalcItemAggregation,
} from './type-enums.ts';
export type {
  IPivotDataSource,
  PivotSource,
  IPivotItemInfo,
  IValueInfo,
  IPivotNodeInfo,
  IPivotOverwriteNodeInfo,
  IDataPosition,
  IDimensionSubtotalsInfo,
  IFieldInfo,
  ISourceFieldInfo,
  IPivotTablePosition,
  IPivotTableRange,
  IPivotShowDataAsInfo,
} from './type-fields.ts';
export type {
  ITextCollectionCondition,
  IPivotTextFilterInfo,
  IPivotCaptionConditionFilterInfo,
  IPivotValueConditionInfo,
  IPivotTop10ConditionFilterInfo,
  IPivotConditionFilterInfo,
  IPivotViewSortInfo,
} from './type-filters.ts';
export type {
  ICalcFieldInfo,
  ICalcItemInfo,
  IDateGroupInfo,
  IDateGroupsInfo,
  INumberGroupInfo,
  ITextGroupInfo,
} from './type-groups.ts';
export type {
  IPivotReference,
  IPivotArea,
  IPivotStyle,
  IPivotAreasCollection,
} from './type-areas.ts';
export type { IPivotTableOption } from './type-options.ts';
export type {
  IPivotTableView,
  ISerializeFieldInfo,
  ISerializeInfo,
} from './type-serialization.ts';
