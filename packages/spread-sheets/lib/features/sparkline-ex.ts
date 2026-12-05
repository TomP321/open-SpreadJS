/**
 * SparklineEx: the small-chart formula classes of
 * `GC.Spread.Sheets.Sparklines` (trial-observed shapes). Each class has a
 * zero-argument constructor, an own `typeName` data field (empty string on the
 * trial), and `name()`/`toJSON()`/`fromJSON()`/`createFunction()`/`paint()`.
 * `createFunction()` returns a calc-engine function object carrying the class's
 * formula name and arity; the base `SparklineEx` answers `null` there and paints
 * nothing — custom subclasses override `createFunction`/`paint` instead.
 *
 * The value records below reproduce the key set the 19.2.5 trial stores in the
 * cell (`sheet.getValue()`), observed through the public API: option slots keep
 * the formula order, an unspecified argument reports `null`, and the statistics
 * the trial computes itself (box-plot quartiles, histogram bins, spread
 * frequencies, the month/year day alignment) are computed here too.
 */
export { SPARKLINE_FUNCTION_SPECS } from './sparkline-ex-specs.ts';
export type { SparklineExObject } from './sparkline-ex-types.ts';
export { SparklineExBase, SparklineEx } from './sparkline-ex-base.ts';
export {
  AreaSparkline,
  BoxPlotSparkline,
  BulletSparkline,
  CascadeSparkline,
  ColumnSparkline,
  GaugeKPISparkline,
  HBarSparkline,
  HistogramSparkline,
  ImageSparkline,
  LineSparkline,
  LollipopVariSparkline,
  MonthSparkline,
  ParetoSparkline,
  PieSparkline,
  ProgressSparkline,
  RangeBlockSparkline,
  ScatterSparkline,
  SpreadSparkline,
  StackedSparkline,
  VariSparkline,
  VBarSparkline,
  WinlossSparkline,
  YearSparkline,
  sparklineFor,
} from './sparkline-ex-builtins.ts';
export type { SparklineFunctionEntry } from './sparkline-ex-registry.ts';
export {
  addSparklineExTo,
  removeSparklineExFrom,
  registeredSparklineExs,
  registeredSparklineFor,
  serializedSparklineExs,
  workbookSparklineOf,
} from './sparkline-ex-registry.ts';
