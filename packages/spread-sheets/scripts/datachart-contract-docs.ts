import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione delle classi e degli enum dei grafici collegati a tabelle. */
export function dataChartContractDocs(): Map<string, string> {
  const sources = {
    'datacharts/data-chart.ts': ['DataChart'],
    'datacharts/manager.ts': ['DataChartManager'],
    'datacharts/config-panel.ts': ['DataChartConfigPanel'],
    'generated/enums.ts': [
      'Aggregate',
      'AnimationEasing',
      'AxisPosition',
      'AxisType',
      'ComparisonOperator',
      'DataChartType',
      'DateMode',
      'EncodingField',
      'FontStyle',
      'FormatType',
      'FunnelType',
      'HAlign',
      'LegendPosition',
      'LegendType',
      'LineAspect',
      'LogicalOperation',
      'OrderType',
      'Orientation',
      'OverlappingLabels',
      'StringOperator',
      'SymbolShape',
      'TextOverflow',
      'TextPosition',
      'TickMark',
      'ValueOptionType',
      'ValueScaleType',
      'VAlign',
    ],
  };
  const docs = new Map<string, string>();
  for (const [file, names] of Object.entries(sources)) {
    for (const name of names) {
      const declaration =
        file === 'generated/enums.ts'
          ? `GC.Spread.Sheets.DataCharts.${name}`
          : name;
      docs.set(
        `GC.Spread.Sheets.DataCharts.${name}`,
        originalDeclarationDoc(declaration, file),
      );
    }
  }
  return docs;
}
