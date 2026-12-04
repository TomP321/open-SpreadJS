/**
 * DataCharts data binding: resolves a plot config against a GC.Data table
 * (grouping, aggregation, filters, sorting, colour encodings) into the
 * flat model the painter consumes.
 */

import type {} from '../worksheet.ts';
import type {} from '../data/index.ts';

export type { Row, BoundPoint, BoundSeries, BoundPlot } from './bound-types.ts';
export { toNumber, formatCell, formatNumber } from './binding-format.ts';
export { applyFilter } from './binding-filter.ts';
export { categoryKey } from './binding-category.ts';
export { bindPlot } from './binding-plot.ts';
export { bindHierarchy } from './binding-hierarchy.ts';
