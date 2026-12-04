/**
 * Pivot cache and aggregation (TASK 41 item 1).
 * Holds the resolved source rows, the field model (row/column/value/filter
 * areas), item lists, label/value filters and the aggregation of every
 * (row-items x column-items) intersection.
 */
export type { AreaValue, PivotFieldModel, CacheField } from './engine-model.ts';
export { PivotCache } from './cache.ts';
export { Aggregator } from './aggregator.ts';
export { filterRows } from './filter-rows.ts';
export { labelFilterAllows } from './filter-label.ts';
export { valueFilterItems } from './filter-value.ts';
export { sortItems } from './sort-items.ts';
