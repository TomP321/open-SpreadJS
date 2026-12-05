import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie i JSDoc delle dichiarazioni dei grafici dalla nostra implementazione runtime. */
export function chartContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  const prefix = 'GC.Spread.Sheets.Charts.';
  const declarations = {
    Chart: 'chart.ts',
    ChartCollection: 'collection.ts',
    SeriesCollection: 'series.ts',
    ColorSchemes: 'color-scheme-palettes.ts',
    getColor: 'color-scheme-tints.ts',
  };
  for (const [name, file] of Object.entries(declarations)) {
    docs.set(
      prefix + name,
      originalDeclarationDoc(name, 'features/charts/' + file),
    );
  }
  for (const name of [
    'AxisCrossPoint',
    'AxisGroup',
    'AxisOrientation',
    'ChartType',
    'ColorRule',
    'DataLabelPosition',
    'DisplayBlanksAs',
    'DisplayUnit',
    'ErrorBarType',
    'ErrorBarValueType',
    'LegendPosition',
    'LineType',
    'PatternType',
    'RowCol',
    'SymbolShape',
    'TextDirection',
    'TextUnderlineType',
    'TickLabelPosition',
    'TickMark',
    'TimeUnit',
    'TrendlineType',
  ]) {
    docs.set(
      prefix + name,
      originalDeclarationDoc(prefix + name, 'generated/enums.ts'),
    );
  }
  return docs;
}
