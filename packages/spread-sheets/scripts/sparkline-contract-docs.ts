import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione delle dichiarazioni dei minigrafici classici e da formula e dei relativi enum. */
export function sparklineContractDocs(): Map<string, string> {
  const sources = {
    'features/sparkline-model.ts': ['Sparkline', 'SparklineGroup'],
    'features/sparkline-setting.ts': ['SparklineSetting'],
    'features/sparkline-ex-base.ts': ['SparklineEx'],
    'features/sparkline-ex-builtins.ts': [
      'AreaSparkline',
      'BoxPlotSparkline',
      'BulletSparkline',
      'CascadeSparkline',
      'ColumnSparkline',
      'GaugeKPISparkline',
      'HBarSparkline',
      'HistogramSparkline',
      'ImageSparkline',
      'LineSparkline',
      'LollipopVariSparkline',
      'MonthSparkline',
      'ParetoSparkline',
      'PieSparkline',
      'ProgressSparkline',
      'RangeBlockSparkline',
      'ScatterSparkline',
      'SpreadSparkline',
      'StackedSparkline',
      'VariSparkline',
      'VBarSparkline',
      'WinlossSparkline',
      'YearSparkline',
    ],
    'generated/enums.ts': [
      'DataOrientation',
      'EmptyValueStyle',
      'SparklineAxisMinMax',
      'SparklineType',
    ],
  };
  const docs = new Map<string, string>();
  for (const [file, names] of Object.entries(sources)) {
    for (const name of names) {
      docs.set(
        `GC.Spread.Sheets.Sparklines.${name}`,
        originalDeclarationDoc(name, file),
      );
    }
  }
  return docs;
}
