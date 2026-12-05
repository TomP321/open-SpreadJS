/**
 * DataCharts public config types (GC.Spread.Sheets.DataCharts).
 *
 * These mirror the shape of the public IDataChartConfig family documented in
 * the API reference: a data chart binds to a GC.Data table (`tableName`) and
 * draws one or more `plots`, each with `encodings` (field-based channels) and
 * optional `config`. Written from the public contract only.
 */

export type {
  Aggregate,
  AnimationEasing,
  AxisPosition,
  AxisType,
  ComparisonOperator,
  DataChartType,
  DateMode,
  FontStyle,
  FormatType,
  FunnelType,
  HAlign,
  LegendPosition,
  LegendType,
  LineAspect,
  LogicalOperation,
  OrderType,
  Orientation,
  OverlappingLabels,
  StringOperator,
  SymbolShape,
  TextOverflow,
  TextPosition,
  TickMark,
  ValueOptionType,
  ValueScaleType,
  VAlign,
} from './type-enums.ts';
export type {
  ICssColorOptions,
  ColorOptions,
  ColorString,
  DataValueType,
  IPaddingOption,
  IStyleOption,
  ILineStyle,
} from './type-style.ts';
export type {
  IValueOption,
  IValueScaleOption,
  IAxisUnitOption,
  IFormatOption,
  IAxisOption,
} from './type-axis.ts';
export type {
  ITextStyleOption,
  ILabelStyleOption,
  ITitleStyleOption,
  ITextDecorationOption,
  IToolTipStyleOption,
  IToolTipTextStyleOption,
} from './type-text.ts';
export type {
  ISymbolStyleOption,
  IBorderRadius,
  IBarStyleOption,
  IDataPointStyleOption,
  IQuadrangleStyleOption,
  IConnectingLineStyle,
  IAnimationOption,
} from './type-marks.ts';
export type {
  IConfigLegendOption,
  ILegendOptions,
  IPlotAreaOption,
  IPlotAreaLayoutOption,
  IHeaderOption,
  IPaletteItemOption,
  IConfigOption,
} from './type-layout.ts';
export type {
  IFieldBasicOption,
  ISortEncodingOption,
  ICategoryEncodingOption,
  IColorEncodingOption,
  IContentEncodingOption,
  IValueEncodingOption,
  IRangeVectorsOption,
  IRangeValueEncodingOption,
  IStockVectorsOption,
  IStockValueEncodingOption,
  ITrellisEncodingOption,
  IPlotEncodingsOption,
} from './type-encodings.ts';
export type {
  IValueFilter,
  IValueFilterGroup,
  IFilterOption,
} from './type-filters.ts';
export type {
  IPlotConfigTextOption,
  IPlotConfigTooltipOption,
  IPlotConfigTrellisOption,
  IFunnelOption,
  IWaterfallOption,
  ITreemapHeaderOption,
  ITreemapOption,
  IPlotConfigOption,
} from './type-plot-options.ts';
export type { IPlotOption, IDataChartConfig, JsonAny } from './type-config.ts';
export { isFilterGroup } from './type-filters.ts';
