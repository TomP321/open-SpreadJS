import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export function addGalleryGroups(tabSpecs: Record<string, Spec>): void {
  /* TASK 75: the gallery group captions are real entries of the trial's command registry
   * (`getCommand('areaChartGroup')` answers); register the same labels. */
  for (const name of [
    'areaChartGroup',
    'barChartGroup',
    'bubbleChartGroup',
    'columnChartGroup',
    'comboChartGroup',
    'doughnutChartGroup',
    'funnelChartGroup',
    'lineChartGroup',
    'pieChartGroup',
    'radarChartGroup',
    'scatterChartGroup',
    'stockChartGroup',
    'sunburstChartGroup',
    'treemapChartGroup',
    'waterfallChartGroup',
    'barSparklineGroup',
    'calendarSparklineGroup',
    'lineSparklineGroup',
    'otherSparklineGroup',
    'pieSparklineGroup',
    'scatterSparklineGroup',
    'pivotTableOptionsList',
  ]) {
    tabSpecs[name] = { title: rc(name) };
  }
  tabSpecs.pivotTableStyleListContent = {
    title: rc('pivotTableStyleListContent'),
    type: 'listContent',
  };
}
