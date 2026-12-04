/* Change Chart Type dialog (TASK 65 item 3, the trial's "Custom Combination"
 * editor). Layout measured black-box on the running v19 trial (docs/STATUS.md,
 * TASK 65): ~640 x 500 dialog, a category list on the left (Column, Line, Pie,
 * Bar, Area, X Y(Scatter), Stock, Radar, Sunburst, TreeMap, Funnel, Waterfall,
 * Combo), a row of small type tiles on the right with the selected tile's
 * caption below; the Combo category carries the three gallery presets plus
 * "Custom Combination", whose tile shows "Choose the chart type and axis for
 * your data series:" with one row per series (a chart-type combo + a Secondary
 * Axis checkbox). All tile art is our own inline SVG geometry, sized to the
 * measured tile box; series changes go through the public `chart.series()` API
 * with a per-series `chartType`/`axisGroup`, exactly like the trial's insert. */
export { CHART_TYPE_CATEGORIES } from './chart-type-catalog.ts';
export type { ChartTileKind } from './chart-type-catalog.ts';
export type { ChartTile } from './chart-type-catalog.ts';
export { CHART_TYPE_TILES } from './chart-type-catalog.ts';
export { SERIES_CHART_TYPES } from './chart-series-plan.ts';
export type { ChartSeriesPlan } from './chart-series-plan.ts';
export type { ComboPlanSeed } from './chart-series-plan.ts';
export { comboSeriesRows } from './chart-series-plan.ts';
export type { ChartTileArtProps } from './ChartTileArt.tsx';
export { ChartTileArt } from './ChartTileArt.tsx';
export { CHART_CATEGORY_ICONS } from './chart-category-icons.ts';
export { CHART_CATEGORY_ICON_SLUG } from './chart-category-icons.ts';
export type { ChartTypeDialogProps } from './chart-type-dialog-props.ts';
export { ChangeChartTypeBody } from './ChangeChartTypeBody.tsx';
export { InsertChartBody } from './InsertChartBody.tsx';
