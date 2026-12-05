import type { ChartTileKind } from './chart-type-catalog.ts';

/** The icon glyph each category row of the TASK 109 insert dialog shows (trial list order). */
export const CHART_CATEGORY_ICONS: Record<string, ChartTileKind> = {
  Column: 'column',
  Line: 'line',
  Pie: 'pie',
  Bar: 'bar',
  Area: 'area',
  'X Y(Scatter)': 'scatter',
  Stock: 'lineStacked',
  Radar: 'radar',
  Sunburst: 'doughnut',
  TreeMap: 'treemap',
  Funnel: 'bar',
  Waterfall: 'columnStacked',
  Combo: 'comboColumnLine',
};

/* TASK 152 (`.probe/t152/dom.json`, the trial's Insert Chart DOM): every category row carries
 * `chart-category-<slug>` and its tile menu is labelled `<slug>ChartType`; the tile icons carry
 * `<label-slug>-icon` ("clustered-column-icon", "stacked100-column-icon", …). Slugs are ours —
 * the classes only name the glyph box, the art inside is our own drawing. */
export const CHART_CATEGORY_ICON_SLUG: Record<string, string> = {
  Column: 'column',
  Line: 'line',
  Pie: 'pie',
  Bar: 'bar',
  Area: 'area',
  'X Y(Scatter)': 'scatter',
  Stock: 'stock',
  Radar: 'radar',
  Sunburst: 'sunburst',
  TreeMap: 'treemap',
  Funnel: 'funnel',
  Waterfall: 'waterfall',
  Combo: 'combo',
};
export const chartTileIconSlug = (label: string): string =>
  label
    .toLowerCase()
    .replace(/^100% stacked /, 'stacked100 ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
