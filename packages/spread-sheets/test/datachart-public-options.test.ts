import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { bindPlot } from '../lib/datacharts/binding.ts';
import { applyNumberFormat } from '../lib/datacharts/paint-text.ts';
import { font } from '../lib/datacharts/paint-style.ts';
import type { IDataChartConfig } from '../lib/datacharts/types.ts';

const { Workbook, DataCharts } = GC.Spread.Sheets;
const {
  Aggregate,
  AnimationEasing,
  AxisPosition,
  AxisType,
  ComparisonOperator,
  DataChartType,
  DateMode,
  EncodingField,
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
} = DataCharts;

it('groups, filters, aggregates and sorts table data using the public chart enum values', () => {
  const plot = {
    type: DataChartType.column,
    encodings: {
      values: [
        { field: 'sales', aggregate: Aggregate.sum },
        { field: 'qty', aggregate: Aggregate.max },
      ],
      category: {
        field: 'date',
        dateMode: DateMode.month,
        sort: {
          field: EncodingField.valueNames,
          aggregate: Aggregate.sum,
          order: OrderType.descending,
        },
      },
      color: { field: EncodingField.valueNames },
      filter: {
        operate: LogicalOperation.and,
        conditions: [
          { field: 'region', operate: StringOperator.startsWith, value: 'N' },
          { field: 'sales', operate: ComparisonOperator.greaterThan, value: 0 },
        ],
      },
    },
  };
  const bound = bindPlot(plot, [
    { date: new Date(2026, 0, 3), region: 'North', sales: 4, qty: 3 },
    { date: new Date(2026, 0, 4), region: 'North', sales: 5, qty: 1 },
    { date: new Date(2026, 1, 1), region: 'North', sales: 12, qty: 2 },
    { date: new Date(2026, 1, 2), region: 'South', sales: 100, qty: 99 },
    { date: new Date(2026, 1, 3), region: 'North', sales: -5, qty: 99 },
  ]);
  expect(bound.categories).toEqual(['2026-02', '2026-01']);
  expect(bound.legend).toEqual(['sales', 'qty']);
  expect(
    bound.series.map((series) => series.points.map((point) => point.value)),
  ).toEqual([
    [12, 9],
    [2, 3],
  ]);
});

it('applies the public format divisor and font slant to painted text', () => {
  expect(
    applyNumberFormat(1250, { type: FormatType.thousands, value: 'k' }),
  ).toBe('1.25k');
  expect(
    font({ fontStyle: FontStyle.italic, fontSize: 14, fontFamily: 'Arial' }),
  ).toBe('italic 14px Arial');
});

it('preserves chart options, including configuration-only enum values, through snapshot and workbook JSON', () => {
  const workbook = new Workbook();
  const chart = workbook
    .getActiveSheet()
    .dataCharts.add('Pipeline', 10, 20, 300, 200, DataChartType.funnel);
  const config: IDataChartConfig = {
    plots: [
      {
        type: DataChartType.funnel,
        config: {
          updateAnimation: { easing: AnimationEasing.easeInQuad },
          funnel: {
            funnelType: FunnelType.pyramid,
            orientation: Orientation.horizontal,
          },
          lineAspect: LineAspect.spline,
          text: [
            {
              overlappingLabels: OverlappingLabels.hide,
              position: TextPosition.outside,
            },
          ],
          style: { symbol: { symbolShape: SymbolShape.diamond } },
        },
      },
    ],
    config: {
      header: {
        textStyle: { alignment: HAlign.right, overflow: TextOverflow.ellipsis },
      },
      plotAreas: [
        {
          axes: [
            {
              type: AxisType.y,
              position: AxisPosition.far,
              majorTicks: TickMark.cross,
              max: { type: ValueOptionType.number, value: 50 },
              scale: { type: ValueScaleType.linear },
            },
          ],
          legends: [
            {
              type: LegendType.size,
              position: LegendPosition.bottom,
              vAlign: VAlign.top,
            },
          ],
        },
      ],
    },
  };
  chart.setChartConfig(config);
  const snapshot = chart.getChartConfig();
  expect(snapshot).toEqual(config);
  snapshot.plots[0].type = DataChartType.line;
  expect(chart.getChartConfig()).toEqual(config);
  const restored = new Workbook();
  restored.fromJSON(workbook.toJSON());
  expect(
    restored.getActiveSheet().dataCharts.get('Pipeline')?.getChartConfig(),
  ).toEqual(config);
});
