/**
 * DataChart painting: frame, header, plot areas (cartesian families), legend
 * and data labels on the chart canvas. Geometry and colours are measured from
 * the trial (black-box); every glyph is drawn by our own code.
 */

export type { Rect, ChartModel, HitRegion, PlotStyle } from './paint-types.ts';
export { blankFamily, blankModel } from './paint-placeholder.ts';
export {
  paletteFor,
  css as cssColor,
  withAlpha as fillWithAlpha,
} from './paint-style.ts';
export { niceScale } from './paint-scale.ts';
export { inkWidth, applyNumberFormat, formatCustom } from './paint-text.ts';
export { chartTable, modelFingerprint } from './paint-table.ts';
export { buildChartModel } from './paint-model.ts';
export { paintDataChartSurface } from './paint-surface.ts';
export { stackedValues } from './cartesian-stack-values.ts';
export { legendMaxWidth, paintLegend, legendReserve } from './paint-legend.ts';
export { radarLayout } from './paint-radar.ts';
