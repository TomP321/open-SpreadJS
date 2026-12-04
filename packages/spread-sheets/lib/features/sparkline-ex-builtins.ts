import { sparklineClass } from './sparkline-ex-base.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
export const AreaSparkline = sparklineClass('AREASPARKLINE');
export const BoxPlotSparkline = sparklineClass('BOXPLOTSPARKLINE');
export const BulletSparkline = sparklineClass('BULLETSPARKLINE');
export const CascadeSparkline = sparklineClass('CASCADESPARKLINE');
export const ColumnSparkline = sparklineClass('COLUMNSPARKLINE');
export const GaugeKPISparkline = sparklineClass('GAUGEKPISPARKLINE');
export const HBarSparkline = sparklineClass('HBARSPARKLINE');
export const HistogramSparkline = sparklineClass('HISTOGRAMSPARKLINE');
/** The trial's IMAGE class has no calc function (`createFunction()` null). */
export const ImageSparkline = sparklineClass('IMAGE');
export const LineSparkline = sparklineClass('LINESPARKLINE');
export const LollipopVariSparkline = sparklineClass('LOLLIPOPVARISPARKLINE');
export const MonthSparkline = sparklineClass('MONTHSPARKLINE');
export const ParetoSparkline = sparklineClass('PARETOSPARKLINE');
export const PieSparkline = sparklineClass('PIESPARKLINE');
export const ProgressSparkline = sparklineClass('PROGRESSSPARKLINE');
export const RangeBlockSparkline = sparklineClass('RANGEBLOCKSPARKLINE');
export const ScatterSparkline = sparklineClass('SCATTERSPARKLINE');
export const SpreadSparkline = sparklineClass('SPREADSPARKLINE');
export const StackedSparkline = sparklineClass('STACKEDSPARKLINE');
export const VariSparkline = sparklineClass('VARISPARKLINE');
export const VBarSparkline = sparklineClass('VBARSPARKLINE');
export const WinlossSparkline = sparklineClass('WINLOSSSPARKLINE');
export const YearSparkline = sparklineClass('YEARSPARKLINE', {
  /** Static day tables of the YEARSPARKLINE helper class (trial-observed). */
  daysOfMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  dayInYear: [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365],
});

const classFor = new Map<string, new () => SparklineExObject>([
  ['AREASPARKLINE', AreaSparkline], ['BOXPLOTSPARKLINE', BoxPlotSparkline], ['BULLETSPARKLINE', BulletSparkline],
  ['CASCADESPARKLINE', CascadeSparkline], ['COLUMNSPARKLINE', ColumnSparkline], ['GAUGEKPISPARKLINE', GaugeKPISparkline],
  ['HBARSPARKLINE', HBarSparkline], ['HISTOGRAMSPARKLINE', HistogramSparkline], ['IMAGE', ImageSparkline],
  ['LINESPARKLINE', LineSparkline], ['LOLLIPOPVARISPARKLINE', LollipopVariSparkline], ['MONTHSPARKLINE', MonthSparkline],
  ['PARETOSPARKLINE', ParetoSparkline], ['PIESPARKLINE', PieSparkline], ['PROGRESSSPARKLINE', ProgressSparkline],
  ['RANGEBLOCKSPARKLINE', RangeBlockSparkline], ['SCATTERSPARKLINE', ScatterSparkline], ['SPREADSPARKLINE', SpreadSparkline],
  ['STACKEDSPARKLINE', StackedSparkline], ['VARISPARKLINE', VariSparkline], ['VBARSPARKLINE', VBarSparkline],
  ['WINLOSSSPARKLINE', WinlossSparkline], ['YEARSPARKLINE', YearSparkline],
]);
const shared = new Map<string, SparklineExObject>();
export function sparklineFor(name: string): SparklineExObject | undefined {
  const key = String(name).toUpperCase();
  let sparkline = shared.get(key);
  if (!sparkline) {
    const Ctor = classFor.get(key);
    if (!Ctor) return undefined;
    sparkline = new Ctor();
    shared.set(key, sparkline);
  }
  return sparkline;
}
