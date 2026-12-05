/**
 * DataCharts feature entry: public classes for `GC.Spread.Sheets.DataCharts`
 * (registered into the namespace by src/index.ts next to the generated enums).
 */
export {
  DataChart,
  defaultChartConfig,
  DEFAULT_PALETTE,
  SHAPE_TYPE,
  resolveType,
} from './data-chart.ts';
export { DataChartManager, isDataChartShapeJson } from './manager.ts';
export { DataChartConfigPanel } from './config-panel.ts';
export type { IDataChartConfig, IPlotOption, IConfigOption } from './types.ts';
