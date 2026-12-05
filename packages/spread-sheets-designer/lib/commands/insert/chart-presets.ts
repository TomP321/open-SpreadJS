/**
 * The trial's chart-preview gallery items insert the chart straight into the sheet (measured
 * black-box on the running trial with A1:F5 selected): the chart is anchored one row below the
 * top row of the selection, 20 px to the right of the selection, sized 480x300 px, named
 * "Chart N", and it ends up as the selected floating object.
 * Values are the public `GC.Spread.Sheets.Charts.ChartType` member names.
 */
export const CHART_PREVIEW_TYPE: Record<string, string> = {
  clusteredColumnChart: 'columnClustered',
  stackedColumnChart: 'columnStacked',
  stackedColumn100Chart: 'columnStacked100',
  clusteredBarChart: 'barClustered',
  stackedBarChart: 'barStacked',
  stackedBar100Chart: 'barStacked100',
  treemapChart: 'treemap',
  sunburstChart: 'sunburst',
  waterfallChart: 'waterfall',
  funnelChart: 'funnel',
  stockHLCChart: 'stockHLC',
  stockOHLCChart: 'stockOHLC',
  stockVHLCChart: 'stockVHLC',
  stockVOHLCChart: 'stockVOHLC',
  radarChart: 'radar',
  radarWithMarkersChart: 'radarMarkers',
  filledRadarChart: 'radarFilled',
  lineChart: 'line',
  lineStackedChart: 'lineStacked',
  lineStacked100Chart: 'lineStacked100',
  lineMarkersChart: 'lineMarkers',
  lineMarkersStackedChart: 'lineMarkersStacked',
  lineMarkersStacked100Chart: 'lineMarkersStacked100',
  areaChart: 'area',
  areaStackedChart: 'areaStacked',
  areaStacked100Chart: 'areaStacked100',
  pieChart: 'pie',
  doughnutChart: 'doughnut',
  scatterChart: 'xyScatter',
  scatterSmoothMarkersChart: 'xyScatterSmooth',
  scatterSmoothChart: 'xyScatterSmoothNoMarkers',
  scatterStraightMarkersChart: 'xyScatterLines',
  scatterStraightChart: 'xyScatterLinesNoMarkers',
  bubbleChart: 'bubble',
};

/**
 * The trial's combo presets, measured through the public charts API on the running
 * trial: the first TWO series of the data range go into the preset's first plot
 * group, every remaining series into the second one (`Chart 1` at 468,20 480x300 for
 * `A1:F5` — the same anchor the single-type gallery items use). `axisGroup` 1 puts
 * the second group on a secondary pair of axes (Clustered Column - Line On
 * Secondary Axis). Group order matches the trial's `chartGroups` array.
 */
export const COMBO_CHART_PLAN: Record<
  string,
  { first: string; second: string; axisGroup: number }
> = {
  comboChartColumnAndLine: {
    first: 'columnClustered',
    second: 'line',
    axisGroup: 0,
  },
  // Measured black-box (paired spec task65): the trial's secondary-axis preset puts
  // its second group on `lineMarkers` (ChartType 26), not plain `line`.
  comboChartColumnAndLineAxis: {
    first: 'columnClustered',
    second: 'lineMarkers',
    axisGroup: 1,
  },
  comboChartColumnAndArea: {
    first: 'areaStacked',
    second: 'columnClustered',
    axisGroup: 0,
  },
};

/** Every gallery item the seven Insert-tab chart-preview split buttons offer. */
export const chartPreviewCommands = [
  ...Object.keys(CHART_PREVIEW_TYPE),
  ...Object.keys(COMBO_CHART_PLAN),
];
