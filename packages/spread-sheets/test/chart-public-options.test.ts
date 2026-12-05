import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { resolveRefValues } from '../lib/features/charts/data.ts';
import { dashArray } from '../lib/features/charts/paint-decoration-dash.ts';

const { Workbook, Charts } = GC.Spread.Sheets;

function fixture() {
  const workbook = new Workbook();
  const sheet = workbook.getSheet(0);
  sheet.setArray(0, 0, [
    ['', 'Q1', 'Q2', 'Q3'],
    ['Sales', 2, null, 4],
    ['Costs', 1, 2, 3],
  ]);
  const chart = sheet.charts.add(
    'Sales',
    Charts.ChartType.lineMarkers,
    0,
    0,
    300,
    200,
    'A1:D3',
    Charts.RowCol.rows,
  );
  return { workbook, sheet, chart };
}

it('uses explicit row orientation, then rebuilds series from columns', () => {
  const { chart } = fixture();
  expect(chart.series().all()).toHaveLength(2);
  expect(chart.switchDataOrientation()).toBe(true);
  expect(chart.series().all()).toHaveLength(3);
  expect(Charts.RowCol.columns).toBe(1);
});

it('round-trips axis settings, including metadata that is not painted', () => {
  const { chart } = fixture();
  chart.axes({
    primaryValue: {
      crossPoint: Charts.AxisCrossPoint.maximum,
      scaling: { orientation: Charts.AxisOrientation.maxMin },
      tickLabelPosition: Charts.TickLabelPosition.none,
      majorTickPosition: Charts.TickMark.cross,
    },
  });
  expect(chart.axes()).toMatchObject({
    primaryValue: {
      crossPoint: Charts.AxisCrossPoint.maximum,
      scaling: { orientation: Charts.AxisOrientation.maxMin },
      tickLabelPosition: Charts.TickLabelPosition.none,
      majorTickPosition: Charts.TickMark.cross,
    },
  });
});

it('normalizes label positions by family and applies the series marker and stroke codes', () => {
  const { chart } = fixture();
  chart.series().set(0, {
    dataLabels: {
      showValue: true,
      position: Charts.DataLabelPosition.outsideEnd,
    },
    symbol: { shape: Charts.SymbolShape.diamond, size: 6 },
    border: { color: 'accent 1 0', width: 2, lineType: Charts.LineType.dash },
  });
  expect(chart.series().get(0)).toMatchObject({
    dataLabels: { showValue: true, position: Charts.DataLabelPosition.center },
    symbol: { shape: Charts.SymbolShape.diamond, size: 6 },
    border: { lineType: Charts.LineType.dash },
  });
  expect(dashArray(Charts.LineType.dash)).toEqual([4, 3]);
});

it('distinguishes zero substitution from missing numeric samples', () => {
  const { sheet, chart } = fixture();
  chart.displayBlanksAs(Charts.DisplayBlanksAs.zero);
  expect(chart.displayBlanksAs()).toBe(Charts.DisplayBlanksAs.zero);
  expect(resolveRefValues(sheet, 'B2:D2', Charts.DisplayBlanksAs.zero)).toEqual(
    [2, 0, 4],
  );
  expect(
    resolveRefValues(sheet, 'B2:D2', Charts.DisplayBlanksAs.connected),
  ).toEqual([2, null, 4]);
  expect(resolveRefValues(sheet, 'B2:D2', Charts.DisplayBlanksAs.gaps)).toEqual(
    [2, null, 4],
  );
});

it('uses palette cycling and reverses a within-color tint ramp', () => {
  const colors = ['accent 1', 'accent 2'];
  expect(Charts.getColor([Charts.ColorRule.cycle, colors], 3, 4)).toBe(
    'accent 2',
  );
  expect(Charts.getColor([Charts.ColorRule.withinLinear, colors], 0, 3)).toBe(
    'accent 1 -35',
  );
  expect(
    Charts.getColor([Charts.ColorRule.withinLinearReversed, colors], 0, 3),
  ).toBe('accent 1 35');
});

it('exposes the configuration-only chart codes without implying rendering support', () => {
  expect(Charts.DisplayUnit.thousands).toBe('thousands');
  expect(Charts.PatternType.wave).toBe(48);
  expect(Charts.TextDirection.vert270).toBe(2);
  expect(Charts.TextUnderlineType.single).toBe(1);
  expect(Charts.TimeUnit.months).toBe(1);
});
