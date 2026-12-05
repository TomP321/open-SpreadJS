import type { Spec } from './spec.ts';

const chartTypeRes = (key: string): string =>
  `\${res.ribbon.insert.chartTypes.${key}}`;

export function addChartSpecs(tabSpecs: Record<string, Spec>): void {
  for (const name of [
    'clusteredColumnChart',
    'stackedColumnChart',
    'stackedColumn100Chart',
    'clusteredBarChart',
    'stackedBarChart',
    'stackedBar100Chart',
    'treemapChart',
    'sunburstChart',
    'waterfallChart',
    'funnelChart',
    'stockHLCChart',
    'stockOHLCChart',
    'stockVHLCChart',
    'stockVOHLCChart',
    'radarChart',
    'radarWithMarkersChart',
    'filledRadarChart',
    'lineChart',
    'lineStackedChart',
    'lineStacked100Chart',
    'lineMarkersChart',
    'lineMarkersStackedChart',
    'lineMarkersStacked100Chart',
    'areaChart',
    'areaStackedChart',
    'areaStacked100Chart',
    'pieChart',
    'doughnutChart',
    'comboChartColumnAndLine',
    'comboChartColumnAndArea',
    'comboChartColumnAndLineAxis',
    'scatterChart',
    'scatterSmoothMarkersChart',
    'scatterSmoothChart',
    'scatterStraightMarkersChart',
    'scatterStraightChart',
    'bubbleChart',
  ]) {
    // TASK 60 item 2: the trial names each preview through resources ("Clustered Column",
    // "High-Low-Close", ...); never a humanised config key.
    tabSpecs[name] = {
      title: chartTypeRes(name),
      iconClass: 'ribbon-button-chart',
    };
  }
}
