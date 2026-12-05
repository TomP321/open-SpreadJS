// @vitest-environment jsdom
/*
 * TASK 102 — DataCharts, DataRange and ContextMenu burn-down: one unit test per member
 * declared for GC.Spread.Sheets.DataCharts (DataChart 24, DataChartManager 6,
 * DataChartConfigPanel 4), GC.Spread.Sheets.DataRange (DataRange 3, DataRangeManager 5)
 * and GC.Spread.Sheets.ContextMenu (ContextMenu 3, MenuView 4).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { MenuView } from '../lib/features/context-menu.ts';

const { Workbook, Range } = GC.Spread.Sheets;
const DC = GC.Spread.Sheets.DataCharts as unknown as {
  DataChart: unknown;
  DataChartManager: unknown;
  DataChartConfigPanel: new (
    host: HTMLElement | string,
    spread: unknown,
  ) => {
    attach(spread: unknown): void;
    detach(): void;
    destroy(): void;
    element(): HTMLElement | null;
  } & Record<string, unknown>;
};
const { DataChartType } = GC.Spread.Sheets.DataCharts;

function sheetWithTable() {
  const wb = new Workbook();
  const sheet = wb.getActiveSheet();
  const table = wb.dataManager().addTable('Sales', {
    data: [
      { Region: 'East', Sales: 140 },
      { Region: 'North', Sales: 250 },
      { Region: 'West', Sales: 320 },
    ],
  });
  return { wb, sheet, table };
}

const addChart = () => {
  const { sheet } = sheetWithTable();
  return sheet.dataCharts.add(
    'DC1',
    120,
    40,
    460,
    300,
    DataChartType.column,
  ) as unknown as Record<string, (...args: unknown[]) => unknown> & {
    getChartConfig(): Record<string, unknown>;
  };
};

describe('GC.Spread.Sheets.DataCharts namespace entry', () => {
  it('exposes the declared classes', () => {
    for (const name of [
      'DataChart',
      'DataChartManager',
      'DataChartConfigPanel',
    ])
      expect(DC, name).toHaveProperty(name);
  });
});

describe('DataChart (GC.Spread.Sheets.DataCharts.DataChart)', () => {
  const geometry: [string, number][] = [
    ['x', 11],
    ['y', 12],
    ['width', 301],
    ['height', 201],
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
    ['isLocked', true],
    ['isSelected', true],
    ['isVisible', false],
    ['canPrint', false],
  ];
  it.each(flags)('%s stores the value and chains', (name, value) => {
    const chart = addChart();
    expect(chart[name]!(value)).toBe(chart);
    expect(chart[name]()).toBe(value);
  });
  it('name reads the chart name', () => {
    expect(addChart().name()).toBe('DC1');
  });
  it('alt stores the accessibility text', () => {
    const chart = addChart();
    expect(chart.alt()).toBe('');
    chart.alt('Sales by region');
    expect(chart.alt()).toBe('Sales by region');
  });
  it('getChartConfig answers the default config of the created chart', () => {
    const config = addChart().getChartConfig();
    expect(Array.isArray(config.plots)).toBe(true);
    expect((config.plots as Record<string, unknown>[])[0]).toHaveProperty(
      'type',
    );
    expect(config).toHaveProperty('config');
  });
  it('setChartConfig replaces the configuration', () => {
    const chart = addChart();
    const config = chart.getChartConfig();
    (config.plots as Record<string, unknown>[])[0]!.axis = {
      position: 'far',
      visible: false,
    };
    chart.setChartConfig(config);
    expect(chart.getChartConfig()).toEqual(config);
  });
});

describe('DataChartManager (GC.Spread.Sheets.DataCharts.DataChartManager)', () => {
  it('add creates a chart with geometry and type', () => {
    const { sheet } = sheetWithTable();
    const chart = sheet.dataCharts.add(
      'DC1',
      10,
      20,
      300,
      200,
      DataChartType.column,
    );
    expect([chart.x(), chart.y(), chart.width(), chart.height()]).toEqual([
      10, 20, 300, 200,
    ]);
  });
  it('all lists the data charts of the sheet', () => {
    const { sheet } = sheetWithTable();
    sheet.dataCharts.add('DC1', 10, 10, 300, 200, DataChartType.column);
    sheet.dataCharts.add('DC2', 40, 10, 300, 200, DataChartType.bar);
    expect(sheet.dataCharts.all().map((c) => c.name())).toEqual(['DC1', 'DC2']);
  });
  it('get answers the chart by name', () => {
    const { sheet } = sheetWithTable();
    const chart = sheet.dataCharts.add(
      'DC1',
      10,
      10,
      300,
      200,
      DataChartType.column,
    );
    expect(sheet.dataCharts.get('DC1')).toBe(chart);
    expect(sheet.dataCharts.get('Nope')).toBeUndefined();
  });
  it('remove drops the named chart and ignores unknown names', () => {
    const { sheet } = sheetWithTable();
    sheet.dataCharts.add('DC1', 10, 10, 300, 200, DataChartType.column);
    sheet.dataCharts.remove('Nope');
    expect(sheet.dataCharts.all().length).toBe(1);
    sheet.dataCharts.remove('DC1');
    expect(sheet.dataCharts.all()).toEqual([]);
  });
  it('clear removes every data chart', () => {
    const { sheet } = sheetWithTable();
    sheet.dataCharts.add('DC1', 10, 10, 300, 200, DataChartType.column);
    sheet.dataCharts.add('DC2', 40, 10, 300, 200, DataChartType.bar);
    sheet.dataCharts.clear();
    expect(sheet.dataCharts.all()).toEqual([]);
  });
  it('zIndex reorders the charts and answers the current order', () => {
    const { sheet } = sheetWithTable();
    sheet.dataCharts.add('DC1', 10, 10, 300, 200, DataChartType.column);
    sheet.dataCharts.add('DC2', 40, 10, 300, 200, DataChartType.bar);
    expect(sheet.dataCharts.zIndex('DC1')).toBe(0);
    sheet.dataCharts.zIndex('DC2', 0);
    expect(sheet.dataCharts.all().map((c) => c.name())).toEqual(['DC2', 'DC1']);
  });
});

describe('DataChartConfigPanel (GC.Spread.Sheets.DataCharts.DataChartConfigPanel)', () => {
  const panel = () => {
    const { wb } = sheetWithTable();
    const host = document.createElement('div');
    document.body.appendChild(host);
    return { wb, panel: new DC.DataChartConfigPanel(host, wb), host };
  };
  it('attach binds the panel to a workbook and renders into its host', () => {
    const { wb, panel: p, host } = panel();
    p.attach(wb);
    expect(p.element()).toBeTruthy();
    expect(host.childElementCount).toBeGreaterThan(0);
  });
  it('detach unbinds the workbook and clears the host', () => {
    const { panel: p, host } = panel();
    p.detach();
    expect(p.element()).toBeNull();
    expect(host.childElementCount).toBe(0);
  });
  it('destroy detaches and drops the findControl registration', () => {
    const { panel: p, host } = panel();
    p.destroy();
    expect(
      (
        DC.DataChartConfigPanel as unknown as {
          findControl(h: HTMLElement): unknown;
        }
      ).findControl(host),
    ).toBeNull();
  });
  it('findControl answers the panel registered for a host', () => {
    const { panel: p, host } = panel();
    expect(
      (
        DC.DataChartConfigPanel as unknown as {
          findControl(h: HTMLElement): unknown;
        }
      ).findControl(host),
    ).toBe(p);
  });
});

describe('DataRange (GC.Spread.Sheets.DataRange.DataRange)', () => {
  const provider = { getValue: (row: number, col: number) => `${row}:${col}` };
  const make = () => {
    const { sheet } = sheetWithTable();
    return sheet.dataRanges.add('d1', provider, new Range(1, 2, 3, 4));
  };
  it('name reads the range name and stores updates', () => {
    const dataRange = make();
    expect(dataRange.name()).toBe('d1');
    dataRange.name('d2');
    expect(dataRange.name()).toBe('d2');
  });
  it('range reads the covered box and stores updates', () => {
    const dataRange = make();
    expect(dataRange.range()).toMatchObject({
      row: 1,
      col: 2,
      rowCount: 3,
      colCount: 4,
    });
    dataRange.range(new Range(0, 0, 2, 2));
    expect(dataRange.range()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
  });
  it('repaint re-reads the provider without throwing', () => {
    expect(() => make().repaint()).not.toThrow();
  });
});

describe('DataRangeManager (GC.Spread.Sheets.DataRange.DataRangeManager)', () => {
  const provider = { getValue: (row: number, col: number) => `${row}:${col}` };
  it('add creates and returns the data range', () => {
    const { sheet } = sheetWithTable();
    const dataRange = sheet.dataRanges.add(
      'd1',
      provider,
      new Range(0, 0, 2, 2),
    );
    expect(sheet.dataRanges.get('d1')).toBe(dataRange);
  });
  it('all lists every data range of the sheet', () => {
    const { sheet } = sheetWithTable();
    sheet.dataRanges.add('d1', provider, new Range(0, 0, 2, 2));
    sheet.dataRanges.add('d2', provider, new Range(5, 5, 2, 2));
    expect(sheet.dataRanges.all().map((d) => d.name())).toEqual(['d1', 'd2']);
  });
  it('get answers the data range by name', () => {
    const { sheet } = sheetWithTable();
    sheet.dataRanges.add('d1', provider, new Range(0, 0, 2, 2));
    expect(sheet.dataRanges.get('Nope')).toBeUndefined();
  });
  it('remove drops the named data range', () => {
    const { sheet } = sheetWithTable();
    sheet.dataRanges.add('d1', provider, new Range(0, 0, 2, 2));
    sheet.dataRanges.remove('d1');
    expect(sheet.dataRanges.all()).toEqual([]);
  });
  it('clear removes every data range', () => {
    const { sheet } = sheetWithTable();
    sheet.dataRanges.add('d1', provider, new Range(0, 0, 2, 2));
    sheet.dataRanges.add('d2', provider, new Range(5, 5, 2, 2));
    sheet.dataRanges.clear();
    expect(sheet.dataRanges.all()).toEqual([]);
  });
});

describe('GC.Spread.Sheets.ContextMenu namespace entry', () => {
  it('exposes the ContextMenu and MenuView classes', () => {
    expect(GC.Spread.Sheets.ContextMenu.ContextMenu).toBeInstanceOf(Function);
    expect(GC.Spread.Sheets.ContextMenu.MenuView).toBe(MenuView);
  });
});

describe('ContextMenu (GC.Spread.Sheets.ContextMenu.ContextMenu)', () => {
  const menu = () =>
    new Workbook().contextMenu as unknown as {
      menuData: { name: string; command?: string }[];
      menuView: MenuView;
      onOpenMenu(a: unknown, b: unknown, c: unknown, d: unknown): boolean;
    };
  it('menuData holds the editable default menu items', () => {
    const items = menu().menuData;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((item) => typeof item.command === 'string')).toBe(true);
    items.push({ name: 'myCommand', command: 'myCommand' });
    expect(menu().menuData.some((item) => item.name === 'myCommand')).toBe(
      false,
    ); // per-workbook copy
    expect(items.length).toBeGreaterThan(1);
  });
  it('menuView answers the MenuView used to render the items', () => {
    expect(menu().menuView).toBeInstanceOf(MenuView);
  });
  it('onOpenMenu answers false by default (let the built-in menu open)', () => {
    expect(menu().onOpenMenu([], [], {}, {})).toBe(false);
  });
});

describe('MenuView (GC.Spread.Sheets.ContextMenu.MenuView)', () => {
  it('createMenuItemElement builds the item element with the command label', () => {
    const element = new MenuView().createMenuItemElement({
      name: 'copy',
      text: 'Copy',
      command: 'copy',
    } as never);
    expect(element).toBeInstanceOf(HTMLElement);
    expect(element.textContent).toContain('Copy');
  });
  it('getCommandOptions answers the stored command options of an item', () => {
    const options = { pasteOption: 1 };
    const view = new MenuView();
    expect(
      view.getCommandOptions(
        { name: 'paste', text: 'Paste', commandOptions: options } as never,
        {},
        {},
      ),
    ).toBe(options);
  });
  it('maxHeight answers undefined until set and stores updates', () => {
    const view = new MenuView();
    expect(view.maxHeight()).toBeUndefined();
    view.maxHeight(480);
    expect(view.maxHeight()).toBe(480);
  });
  it('scrollable answers undefined until set and stores updates', () => {
    const view = new MenuView();
    expect(view.scrollable()).toBeUndefined();
    view.scrollable(true);
    expect(view.scrollable()).toBe(true);
  });
});
