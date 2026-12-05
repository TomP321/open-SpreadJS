// Geometry and text helpers; original import path preserved.
export {
  DEFAULT_CELL_TYPE,
  type Rect,
  type AxisSlot,
} from './rendering/geometry-types.ts';
export {
  type TabStripGeometry,
  TAB_STRIP_THICKNESS,
  TABLE_SHEET_BAND_THICKNESS,
  tabStripGeometry,
  horizontalTabSlots,
  verticalTabSlots,
} from './rendering/tab-geometry.ts';
export { selectionBounds } from './rendering/selection-bounds.ts';
export { axisSlots, axisPlacement } from './rendering/axis-geometry.ts';
export { columnLabel } from './rendering/text-geometry.ts';
export { borderWeight, strongerBorder } from './rendering/border-weight.ts';
export { wrappedLines } from './rendering/wrapped-lines.ts';
export { element, type ScrollControl } from './rendering/dom-geometry.ts';
export {
  fontMetrics,
  _fontMetricsCacheSize,
} from './rendering/font-metrics.ts';
