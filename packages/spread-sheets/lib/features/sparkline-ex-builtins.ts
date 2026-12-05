import { sparklineClass } from './sparkline-ex-base.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
/** Formula chart for a filled series with positive/negative colors, optional bounds and reference lines. */
export const AreaSparkline = sparklineClass('AREASPARKLINE');
/** Formula distribution chart; its value record includes quartiles, median and population deviation. */
export const BoxPlotSparkline = sparklineClass('BOXPLOTSPARKLINE');
/** Formula chart comparing a measure and target on a maximum scale with optional performance bands. */
export const BulletSparkline = sparklineClass('BULLETSPARKLINE');
/** Formula chart for changes in a running total, using a point index and optional labels and item types. */
export const CascadeSparkline = sparklineClass('CASCADESPARKLINE');
/** Formula column chart using a row or column of values and optional JSON settings; date metadata does not change spacing. */
export const ColumnSparkline = sparklineClass('COLUMNSPARKLINE');
/** Formula gauge comparing current and target values within a minimum and maximum, with labels and range options. */
export const GaugeKPISparkline = sparklineClass('GAUGEKPISPARKLINE');
/** Formula horizontal bar; the painter clamps the fraction to [-1, 1] and uses its magnitude as bar length. */
export const HBarSparkline = sparklineClass('HBARSPARKLINE');
/** Formula histogram that bins numeric data and carries bar and label appearance settings. */
export const HistogramSparkline = sparklineClass('HISTOGRAMSPARKLINE');
/** Formula chart identity for IMAGE. Its createFunction returns null; this constructor does not implement image evaluation or painting. */
export const ImageSparkline = sparklineClass('IMAGE');
/** Formula line chart using a row or column of values and optional JSON settings; date metadata does not change spacing. */
export const LineSparkline = sparklineClass('LINESPARKLINE');
/** Formula chart comparing indexed planned and actual series, with variance and reference settings. */
export const LollipopVariSparkline = sparklineClass('LOLLIPOPVARISPARKLINE');
/** Formula calendar chart arranging dated values into the selected year and month with color settings. */
export const MonthSparkline = sparklineClass('MONTHSPARKLINE');
/** Formula chart for an indexed contribution from a series, with cumulative targets and highlight options. */
export const ParetoSparkline = sparklineClass('PARETOSPARKLINE');
/** Formula pie chart; numeric arguments supply slice magnitudes and string arguments supply colors. */
export const PieSparkline = sparklineClass('PIESPARKLINE');
/** Formula progress indicator; finite progress values are clamped to [0, 1]. */
export const ProgressSparkline = sparklineClass('PROGRESSSPARKLINE');
/** Context-sensitive formula chart that captures a template range and binding value for evaluation during drawing. */
export const RangeBlockSparkline = sparklineClass('RANGEBLOCKSPARKLINE');
/** Formula plot of up to two point matrices with bounds, reference lines and symbol options. */
export const ScatterSparkline = sparklineClass('SCATTERSPARKLINE');
/** Formula distribution chart that computes frequencies from a value series. */
export const SpreadSparkline = sparklineClass('SPREADSPARKLINE');
/** Formula stacked bar using a point series, optional labels/colors, and target positions. */
export const StackedSparkline = sparklineClass('STACKEDSPARKLINE');
/** Formula variance indicator with a scalar variance, reference and optional scale limits. */
export const VariSparkline = sparklineClass('VARISPARKLINE');
/** Formula vertical bar; the painter clamps the fraction to [-1, 1] and uses its magnitude as bar height. */
export const VBarSparkline = sparklineClass('VBARSPARKLINE');
/** Formula chart using the sign of each nonzero value; date metadata does not change spacing. */
export const WinlossSparkline = sparklineClass('WINLOSSSPARKLINE');
/** Formula calendar chart aligning dated values to the selected year. */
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
