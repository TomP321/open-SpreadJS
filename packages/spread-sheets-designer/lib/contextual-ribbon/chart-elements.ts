/** The full row list (the trial shows it for the cartesian families: column/bar/line/area/
 *  scatter/bubble/combo). Order is the trial's DOM order. */
export const CHART_ELEMENT_ROWS = [
  'axes',
  'axisTitles',
  'chartTitle',
  'errorBars',
  'gridLines',
  'dataLabels',
  'legend',
  'trendline',
];

/** Public `GC.Spread.Sheets.Charts.ChartType` values used to classify a chart. */
// Keep literal chart ids for the typed catalog keys.
const CHART_TYPES = {
  combo: 0,
  xyScatter: 1,
  radar: 2,
  doughnut: 3,
  area: 8,
  line: 9,
  pie: 10,
  bubble: 11,
  columnClustered: 12,
  columnStacked: 13,
  columnStacked100: 14,
  barClustered: 18,
  barStacked: 19,
  barStacked100: 20,
  lineStacked: 24,
  lineStacked100: 25,
  lineMarkers: 26,
  lineMarkersStacked: 27,
  lineMarkersStacked100: 28,
  xyScatterSmooth: 33,
  xyScatterSmoothNoMarkers: 34,
  xyScatterLines: 35,
  xyScatterLinesNoMarkers: 36,
  areaStacked: 37,
  areaStacked100: 38,
  radarMarkers: 42,
  radarFilled: 43,
  stockHLC: 49,
  stockOHLC: 50,
  stockVHLC: 51,
  stockVOHLC: 52,
  boxWhisker: 53,
  funnel: 54,
  paretoLine: 55,
  regionMap: 56,
  sunburst: 57,
  treemap: 58,
  waterfall: 59,
  clusteredColumn: 60,
} as const;

const typeSet = (...names: (keyof typeof CHART_TYPES)[]): Set<number> =>
  new Set(names.map((n) => CHART_TYPES[n]));
/** No axes at all: pie/doughnut/hierarchy/region families (trial: only Chart Title, Data Labels, Legend). */
const NO_AXES_TYPES = typeSet(
  'pie',
  'doughnut',
  'sunburst',
  'treemap',
  'regionMap',
);
/** Radar family: axes + gridlines, but no axis titles, no error bars, no trendline. */
const RADAR_TYPES = typeSet('radar', 'radarMarkers', 'radarFilled');
/** Specialty cartesian charts: axes and axis titles and gridlines, but no error bars / trendline. */
const SPECIALTY_TYPES = typeSet(
  'boxWhisker',
  'funnel',
  'paretoLine',
  'waterfall',
);
/** Column/bar shapes: the Data Labels flyout offers Inside Base. */
const BAR_COLUMN_TYPES = typeSet(
  'columnClustered',
  'columnStacked',
  'columnStacked100',
  'barClustered',
  'barStacked',
  'barStacked100',
  'clusteredColumn',
  'waterfall',
);
/** Line/scatter/bubble shapes: the Data Labels flyout offers the four offset positions. */
const LINE_SCATTER_TYPES = typeSet(
  'line',
  'lineStacked',
  'lineStacked100',
  'lineMarkers',
  'lineMarkersStacked',
  'lineMarkersStacked100',
  'xyScatter',
  'xyScatterSmooth',
  'xyScatterSmoothNoMarkers',
  'xyScatterLines',
  'xyScatterLinesNoMarkers',
  'bubble',
);
/** Area shapes: the trial offers no position, only the Show toggle. */
const AREA_TYPES = typeSet('area', 'areaStacked', 'areaStacked100');
/** Types whose Data Labels flyout is the plain None/Show pair (measured: doughnut, treemap, radar). */
const SHOW_ONLY_TYPES = typeSet(
  'doughnut',
  'treemap',
  'radar',
  'radarMarkers',
  'radarFilled',
);
/** Types the trial offers no Data Labels entry at all for (measured: funnel). */
const NO_LABEL_TYPES = typeSet('funnel');

/**
 * The trial's Add Chart Element flyout for one chart (measured type-by-type on
 * `?side=official`, `apps/designer-compare/src/t116-chartmenus.ts`): the row list and the
 * Data Labels positions depend on the chart type, and the secondary-axis rows only appear
 * for a chart that actually has a secondary axis.
 */
export function chartElementMenuRows(chartType: number): string[] {
  if (NO_AXES_TYPES.has(chartType))
    return ['chartTitle', 'dataLabels', 'legend'];
  if (RADAR_TYPES.has(chartType))
    return ['axes', 'chartTitle', 'gridLines', 'dataLabels', 'legend'];
  if (SPECIALTY_TYPES.has(chartType))
    return [
      'axes',
      'axisTitles',
      'chartTitle',
      'gridLines',
      'dataLabels',
      'legend',
    ];
  return [...CHART_ELEMENT_ROWS];
}

/** The Data Labels submenu items (`None` and `More Data Labels Option` are added around them). */
export function chartElementDataLabelItems(chartType: number): string[] {
  if (NO_LABEL_TYPES.has(chartType)) return [];
  if (LINE_SCATTER_TYPES.has(chartType))
    return [
      'dataLabelsCenter',
      'dataLabelsLeft',
      'dataLabelsRight',
      'dataLabelsAbove',
      'dataLabelsBelow',
    ];
  if (chartType === CHART_TYPES.pie)
    return [
      'dataLabelsCenter',
      'dataLabelsInsideEnd',
      'dataLabelsOutsideEnd',
      'dataLabelBestFit',
    ];
  if (chartType === CHART_TYPES.combo)
    return ['dataLabelsCenter', 'dataLabelsInsideEnd', 'dataLabelsOutsideEnd'];
  if (chartType === CHART_TYPES.sunburst) return ['dataLabelsCenter'];
  if (BAR_COLUMN_TYPES.has(chartType))
    return [
      'dataLabelsCenter',
      'dataLabelsInsideBase',
      'dataLabelsInsideEnd',
      'dataLabelsOutsideEnd',
    ];
  if (AREA_TYPES.has(chartType) || SHOW_ONLY_TYPES.has(chartType))
    return ['dataLabelShow'];
  return [];
}

/** True when the chart plots at least one series on the secondary axis. */
export type ChartSeriesHost = { series(): { get?: () => unknown[] } };
export function chartHasSecondaryAxis(chart: ChartSeriesHost): boolean {
  // The series host deliberately exposes opaque entries; the chart model supplies axisGroup.
  const series = (chart.series().get?.() ?? []) as Array<{
    axisGroup?: number;
  }>;
  return series.some((item) => Number(item.axisGroup) === 1);
}
