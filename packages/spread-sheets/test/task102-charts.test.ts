// @vitest-environment jsdom
/*
 * TASK 102 — Charts namespace burn-down: one unit test per member declared for
 * GC.Spread.Sheets.Charts (Chart 49, ChartCollection 7, ColorSchemes 17, SeriesCollection 4,
 * getColor). Charts are created through the real feature path (`worksheet.charts.add`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

// jsdom has no 2D backend: stub canvas painting the way task95-image.test.ts does so
// `toImageSrc` exercises the real offscreen painting path.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value() {
    const anything: unknown = new Proxy(
      function () {} as unknown as Record<string | symbol, unknown>,
      {
        get: (target, key) => {
          if (key === 'measureText')
            return (text: unknown) => ({
              width: String(text).length * 7,
              actualBoundingBoxAscent: 8,
              actualBoundingBoxDescent: 2,
            });
          if (
            key === 'createLinearGradient' ||
            key === 'createRadialGradient' ||
            key === 'createPattern'
          )
            return () => ({ addColorStop: () => undefined });
          if (key === 'getTransform') return () => ({ a: 1, d: 1 });
          return anything;
        },
        apply: () => anything,
        set: () => true,
      },
    );
    return anything as CanvasRenderingContext2D;
  },
  configurable: true,
});
Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
  value(this: HTMLCanvasElement) {
    return `data:image/png;base64,PROBE-${this.width}x${this.height}`;
  },
  configurable: true,
});

const { Workbook } = GC.Spread.Sheets;
const CH = GC.Spread.Sheets.Charts as unknown as {
  Chart: unknown;
  ChartCollection: unknown;
  ChartType: Record<string, number>;
  ColorSchemes: Record<string, [number, string[]]>;
  SeriesCollection: unknown;
  getColor: (scheme: unknown, index: number, count?: number) => string;
};

function sheetWithData() {
  const wb = new Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Cat', 'Value'],
    ['a', 1],
    ['b', 2],
    ['c', 3],
  ]);
  return { wb, sheet };
}

const addChart = (name = 'C1') => {
  const { sheet } = sheetWithData();
  return sheet.charts.add(
    name,
    CH.ChartType.columnClustered,
    0,
    0,
    400,
    300,
    'A1:B4',
  ) as unknown as Record<string, (...args: unknown[]) => unknown> & {
    typeName: string;
  };
};

describe('GC.Spread.Sheets.Charts namespace entry', () => {
  it('exposes the declared classes and functions', () => {
    for (const name of [
      'Chart',
      'ChartCollection',
      'ColorSchemes',
      'SeriesCollection',
      'getColor',
    ])
      expect(CH, name).toHaveProperty(name);
  });
});

describe('Chart (GC.Spread.Sheets.Charts.Chart)', () => {
  it('typeName answers the floating-object type of charts', () => {
    expect(addChart().typeName).toBe('2');
  });
  const geometry: [string, number][] = [
    ['x', 11],
    ['y', 12],
    ['width', 401],
    ['height', 301],
    ['startRow', 1],
    ['startColumn', 2],
    ['endRow', 3],
    ['endColumn', 4],
    ['startRowOffset', 5],
    ['startColumnOffset', 6],
    ['endRowOffset', 7],
    ['endColumnOffset', 8],
  ];
  it.each(geometry)('%s stores the value and chains', (name, value) => {
    const chart = addChart();
    expect(chart[name]!(value)).toBe(chart);
    expect(chart[name]()).toBe(value);
  });
  const flags: [string, boolean][] = [
    ['allowMove', false],
    ['allowResize', false],
    ['dynamicMove', false],
    ['dynamicSize', false],
    ['fixedPosition', true],
    ['isLocked', false],
    ['isSelected', true],
    ['isVisible', false],
    ['canPrint', false],
    ['ignoreHidden', true],
    ['displayNaAsBlank', true],
    ['useAnimation', false],
  ];
  it.each(flags)('%s stores the value and chains', (name, value) => {
    const chart = addChart();
    expect(chart[name]!(value)).toBe(chart);
    expect(chart[name]()).toBe(value);
  });
  it('name reads the chart name and stores updates', () => {
    const chart = addChart();
    expect(chart.name()).toBe('C1');
    chart.name('C2');
    expect(chart.name()).toBe('C2');
  });
  it('alt stores the accessibility text', () => {
    const chart = addChart();
    expect(chart.alt()).toBe('');
    chart.alt('Sales by category');
    expect(chart.alt()).toBe('Sales by category');
  });
  it('chartType reads the creation type and stores updates', () => {
    const chart = addChart();
    expect(chart.chartType()).toBe(CH.ChartType.columnClustered);
    chart.chartType(CH.ChartType.pie);
    expect(chart.chartType()).toBe(CH.ChartType.pie);
  });
  it('dataRange reads the normalized A1 reference and stores updates', () => {
    const chart = addChart();
    expect(String(chart.dataRange())).toContain('$B$4');
    chart.dataRange('A1:C4');
    expect(String(chart.dataRange())).toContain('$C$4');
  });
  it('title stores and answers the title settings', () => {
    const chart = addChart();
    chart.title({ text: 'Sales', fontSize: 14 });
    expect(chart.title()).toMatchObject({ text: 'Sales' });
  });
  it('legend stores and answers the legend settings', () => {
    const chart = addChart();
    chart.legend({ visible: true, position: 'b' });
    expect(chart.legend()).toMatchObject({ visible: true });
  });
  it('axes stores and answers the axis settings', () => {
    const chart = addChart();
    chart.axes({ primaryValue: { visible: false } });
    expect(
      (chart.axes() as { primaryValue: { visible: boolean } }).primaryValue
        .visible,
    ).toBe(false);
  });
  it('chartArea stores and answers the chart-area settings', () => {
    const chart = addChart();
    chart.chartArea({ border: { width: 3, color: '#ff0000' } });
    expect(
      (chart.chartArea() as { border: { width: number } }).border.width,
    ).toBe(3);
  });
  it('plotArea stores and answers the plot-area settings', () => {
    const chart = addChart();
    chart.plotArea({ layout: { x: 0.1, y: 0.2, width: 0.6, height: 0.5 } });
    expect(chart.plotArea()).toMatchObject({
      layout: { x: 0.1, y: 0.2, width: 0.6, height: 0.5 },
    });
  });
  it('dataLabels stores and answers the data-label settings', () => {
    const chart = addChart();
    chart.dataLabels({ position: 'outEnd', showValue: true });
    expect(chart.dataLabels()).toMatchObject({ showValue: true });
  });
  it('hoverStyle stores and answers the hover settings', () => {
    const chart = addChart();
    chart.hoverStyle({ color: '#123456' });
    expect(chart.hoverStyle()).toMatchObject({ color: '#123456' });
  });
  it('formatOvers stores and answers the format-overflow settings', () => {
    const chart = addChart();
    chart.formatOvers({ labelOverFlow: 'show' });
    expect(chart.formatOvers()).toMatchObject({ labelOverFlow: 'show' });
  });
  it('displayBlanksAs stores the blank-handling constant', () => {
    const chart = addChart();
    expect(chart.displayBlanksAs(0)).toBe(chart);
    expect(chart.displayBlanksAs()).toBe(0);
  });
  it('colorScheme reads the chart palette and stores updates', () => {
    const chart = addChart();
    expect(chart.colorScheme()).toBeTruthy();
    expect(chart.colorScheme(CH.ColorSchemes.colorfulPalette1)).toBe(chart);
  });
  it('series answers the chart SeriesCollection', () => {
    const series = addChart().series!() as Record<
      string,
      (...a: unknown[]) => unknown
    >;
    expect(typeof series.add).toBe('function');
    expect(typeof series.get).toBe('function');
    expect(typeof series.remove).toBe('function');
    expect(typeof series.set).toBe('function');
  });
  it('switchDataOrientation flips the series orientation and answers true', () => {
    const chart = addChart();
    const count = () => (chart.series!() as { all(): unknown[] }).all().length;
    const before = count();
    expect(chart.switchDataOrientation!()).toBe(true);
    expect(count()).not.toBe(before);
  });
  it('content answers the rendered host element', () => {
    expect(addChart().content()).toBeInstanceOf(HTMLElement);
  });
  it('cloneContent answers a detached copy of the content', () => {
    const chart = addChart();
    const clone = chart.cloneContent!() as HTMLElement;
    expect(clone).toBeInstanceOf(HTMLElement);
    expect(clone.parentNode).toBeNull();
  });
  it('refreshContent re-runs the paint without throwing', () => {
    expect(() => addChart().refreshContent!()).not.toThrow();
  });
  it('getFormula answers a string for a chart option path', () => {
    expect(typeof addChart().getFormula!('title')).toBe('string');
  });
  it('setFormula accepts a formula for a chart option path', () => {
    expect(() => addChart().setFormula!('title', '=$A$1')).not.toThrow();
  });
  it('getHost throws like the trial since 17.0.0 (use the legacy-charts plugin)', () => {
    expect(() => addChart().getHost!()).toThrow(
      /getHost method is not available/,
    );
  });
  it('toImageSrc paints offscreen and answers a PNG data URL', () => {
    expect(addChart().toImageSrc!()).toMatch(/^data:image\/png/);
  });
  it('toImageSrcAsync resolves to the same offscreen snapshot', async () => {
    const chart = addChart();
    await expect(chart.toImageSrcAsync!() as Promise<string>).resolves.toBe(
      chart.toImageSrc!(),
    );
  });
});

describe('ChartCollection (GC.Spread.Sheets.Charts.ChartCollection)', () => {
  it('add creates a chart of the requested type', () => {
    const { sheet } = sheetWithData();
    const chart = sheet.charts.add(
      'C1',
      CH.ChartType.barClustered,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    expect(chart.chartType()).toBe(CH.ChartType.barClustered);
    expect(sheet.charts.all().length).toBe(1);
  });
  it('all lists every chart on the sheet', () => {
    const { sheet } = sheetWithData();
    sheet.charts.add(
      'C1',
      CH.ChartType.columnClustered,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    sheet.charts.add('C2', CH.ChartType.line, 0, 0, 300, 200, 'A1:B4');
    expect(sheet.charts.all().map((c) => c.name())).toEqual(['C1', 'C2']);
  });
  it('get answers the chart by name or null', () => {
    const { sheet } = sheetWithData();
    const chart = sheet.charts.add(
      'C1',
      CH.ChartType.column,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    expect(sheet.charts.get('C1')).toBe(chart);
    expect(sheet.charts.get('Nope')).toBeNull();
  });
  it('remove drops the named chart', () => {
    const { sheet } = sheetWithData();
    sheet.charts.add(
      'C1',
      CH.ChartType.columnClustered,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    sheet.charts.remove('C1');
    expect(sheet.charts.all()).toEqual([]);
  });
  it('clear removes every chart', () => {
    const { sheet } = sheetWithData();
    sheet.charts.add(
      'C1',
      CH.ChartType.columnClustered,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    sheet.charts.add('C2', CH.ChartType.line, 0, 0, 300, 200, 'A1:B4');
    sheet.charts.clear();
    expect(sheet.charts.all()).toEqual([]);
  });
  it('zIndex reorders the charts and answers the current order', () => {
    const { sheet } = sheetWithData();
    sheet.charts.add(
      'C1',
      CH.ChartType.columnClustered,
      0,
      0,
      300,
      200,
      'A1:B4',
    );
    sheet.charts.add('C2', CH.ChartType.line, 0, 0, 300, 200, 'A1:B4');
    expect(sheet.charts.zIndex('C1')).toBe(0);
    sheet.charts.zIndex('C2', 0);
    expect(sheet.charts.all().map((c) => c.name())).toEqual(['C2', 'C1']);
    expect(sheet.charts.zIndex('Nope')).toBe(-1);
  });
  it('preserveUnsupportedChart stores the flag', () => {
    const { sheet } = sheetWithData();
    expect(sheet.charts.preserveUnsupportedChart(true)).toBe(true);
    expect(sheet.charts.preserveUnsupportedChart()).toBe(true);
    sheet.charts.preserveUnsupportedChart(false);
    expect(sheet.charts.preserveUnsupportedChart()).toBe(false);
  });
});

describe('SeriesCollection (GC.Spread.Sheets.Charts.SeriesCollection)', () => {
  const seriesOf = () =>
    addChart().series!() as {
      add(item: unknown): void;
      get(index?: number): unknown;
      remove(index: number): void;
      set(index: number, item: unknown): void;
      all(): unknown[];
    };
  it('get answers the chart series (all or by index)', () => {
    const series = seriesOf();
    const list = series.get() as unknown[];
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);
    expect(series.get(0)).toBeTruthy();
  });
  it('add appends a series definition', () => {
    const series = seriesOf();
    const before = series.all().length;
    series.add({ value: 'Sheet1!$A$2:$A$4' });
    expect(series.all().length).toBe(before + 1);
  });
  it('set replaces the series definition at an index', () => {
    const series = seriesOf();
    const original = series.get(0) as Record<string, unknown>;
    series.set(0, { ...original, name: '=$A$1' });
    expect((series.get(0) as Record<string, unknown>).name).toBe('=$A$1');
  });
  it('remove drops the series at an index', () => {
    const series = seriesOf();
    const before = series.all().length;
    series.remove(0);
    expect(series.all().length).toBe(before - 1);
  });
});

describe('ColorSchemes (GC.Spread.Sheets.Charts.ColorSchemes)', () => {
  const names = [
    'colorfulPalette1',
    'colorfulPalette2',
    'colorfulPalette3',
    'colorfulPalette4',
    'monochromaticPalette1',
    'monochromaticPalette2',
    'monochromaticPalette3',
    'monochromaticPalette4',
    'monochromaticPalette5',
    'monochromaticPalette6',
    'monochromaticPalette7',
    'monochromaticPalette8',
    'monochromaticPalette9',
    'monochromaticPalette10',
    'monochromaticPalette11',
    'monochromaticPalette12',
    'monochromaticPalette13',
  ];
  it.each(names)('%s answers a [rule, color list] palette', (name) => {
    const scheme = CH.ColorSchemes[name];
    expect(Array.isArray(scheme)).toBe(true);
    expect(typeof scheme![0]).toBe('number');
    expect(scheme![1].length).toBeGreaterThan(0);
  });
});

describe('getColor (GC.Spread.Sheets.Charts.getColor)', () => {
  it('answers the scheme color for an index', () => {
    const scheme = CH.ColorSchemes.colorfulPalette1;
    expect(CH.getColor(scheme, 0)).toBe(scheme![1][0]);
  });
  it('wraps around the scheme list', () => {
    const scheme = CH.ColorSchemes.colorfulPalette1;
    expect(CH.getColor(scheme, scheme![1].length)).toBe(scheme![1][0]);
  });
  it('falls back to the default palette without a scheme', () => {
    expect(typeof CH.getColor(undefined, 0)).toBe('string');
  });
});
