import type {
  PivotDataType,
  PivotTableFieldType,
  SubtotalType,
  IPivotViewSortInfo,
  IPivotTextFilterInfo,
  IPivotConditionFilterInfo,
  IDimensionSubtotalsInfo,
} from './types.ts';
export type AreaValue = PivotTableFieldType | -1;

export interface PivotFieldModel {
  sourceName: string;
  displayName: string;
  area: AreaValue;
  index: number;
  subtotal?: SubtotalType;
  dataType: PivotDataType;
  labelFilter?: (IPivotTextFilterInfo | IPivotConditionFilterInfo) & {
    kind: 'text' | 'condition';
  };
  valueFilter?: IPivotConditionFilterInfo & { kind: 'condition' };
  sortInfo?: IPivotViewSortInfo;
  isShowSubtotalTop: boolean;
  isShowSubtotal?: boolean;
  showNoData?: boolean;
  dimensionSubtotals?: IDimensionSubtotalsInfo;
  showDataAsInfo?: {
    showDataAs: number;
    baseFieldName?: string;
    baseFieldItemType?: number;
    baseFieldItem?: string;
  };
  /** Explicit item order (restored from serialized `fields[].items`). */
  itemOrder?: string[];
  /** TASK 42: the field is a derived group field (`Years (Date)`...). */
  isGroup?: boolean;
  /** TASK 42: the field is a calculated value field with this formula. */
  calcFormula?: string;
  /** TASK 42: calculated items of this axis field (`name -> formula`). */
  calcItems?: Map<string, { formula: string; priority: number }>;
  /** TASK 42: slicer selection over this field (null/undefined = all). */
  slicerItems?: Set<string> | null;
  /** TASK 42 item 4: timeline range over a date field (cache key bounds). */
  timelineRange?: { from: string; to: string } | null;
  /** TASK 42 item 1: origin field name of a date/text group. */
  groupOrigin?: string;
  /** TASK 42: min/max of the origin column for number/date groups. */
  groupStart?: Date | number;
  groupEnd?: Date | number;
}

export interface CacheField {
  name: string;
  dataType: PivotDataType;
  /** Unique item texts in first-appearance order. */
  items: string[];
  itemIndex: Map<string, number>;
  /** Row indexes per item (source-row bucketing). */
  buckets: number[][];
  min?: number;
  max?: number;
  /** TASK 42: count of blank cells (the trial writes an `m` entity for them). */
  blanks?: number;
  /** TASK 42: item keys that came from numeric cells (mixed string/number fields). */
  numericKeys?: Set<string>;
  /**
   * Derived fields (TASK 42): per-source-row display text. `items`/`buckets`
   * are keyed on these values instead of the raw source column.
   */
  column?: (string | null)[];
  /** Number grouping keeps aggregating on the raw column (TASK 42). */
  keepRaw?: boolean;
  /** Names of calculated items appended to this field (TASK 42). */
  calcItems?: Set<string>;
  /** `fieldGroup` JSON block for grouped fields (TASK 42). */
  fieldGroup?: Record<string, unknown>;
}
