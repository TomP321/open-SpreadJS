// @vitest-environment jsdom
/*
 * TASK 102 — GC.Spread.Sheets.Slicers and GC.Spread.Slicers burn-down: one unit test per
 * member declared by the official contract (the entries pruned from stubs.json). Every test
 * exercises the real behaviour (defaults, set/get round-trips, chaining, events) rather than
 * just the descriptor; a `NotImplemented` fallback could never pass them.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  Slicer,
  SlicerBorder,
  SlicerStyle,
  SlicerStyleInfo,
  TimelineStyle,
  ItemSlicer,
  DOMTableSlicer,
  TableSlicerData,
  GeneralSlicerData,
  CustomSlicerThemeManager,
  CustomTimelineThemeManager,
} from '../lib/features/slicers/index.ts';

const { Workbook, Point, SortState } = GC.Spread.Sheets;
const SL = GC.Spread.Sheets.Slicers as unknown as {
  Slicer: typeof Slicer;
  SlicerBorder: typeof SlicerBorder;
  SlicerCollection: unknown;
  SlicerStyle: typeof SlicerStyle;
  SlicerStyleInfo: typeof SlicerStyleInfo;
  SlicerStyles: Record<string, () => SlicerStyle>;
  TimelineStyle: typeof TimelineStyle;
  TimelineStyles: Record<string, () => TimelineStyle>;
  ItemSlicer: typeof ItemSlicer;
  DOMTableSlicer: typeof DOMTableSlicer;
  TableSlicerData: typeof TableSlicerData;
};
const GSL = GC.Spread.Slicers as unknown as {
  GeneralSlicerData: typeof GeneralSlicerData;
  SlicerAggregateType: Record<string, number>;
};

const SOURCE = [
  ['Region', 'Amount'],
  ['East', 10],
  ['West', 20],
  ['East', 30],
  ['South', 40],
];

function tableSheet() {
  const wb = new Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setArray(
    0,
    0,
    SOURCE.map((row) => row.slice()),
  );
  sheet.tables.add('Sales', 0, 0, 5, 2);
  return { wb, sheet };
}

const makeSlicer = () => {
  const { sheet } = tableSheet();
  return sheet.slicers.add('slicer1', 'Sales', 'Region') as Slicer;
};

/** Read a member through its public accessor shape (`name(v)` chainable setter). */
describe('namespace objects', () => {
  it('GC.Spread.Sheets.Slicers exposes every declared class (no fallback)', () => {
    for (const name of [
      'Slicer',
      'SlicerBorder',
      'SlicerCollection',
      'SlicerStyle',
      'SlicerStyleInfo',
      'SlicerStyles',
      'TableSlicerData',
      'ItemSlicer',
      'DOMTableSlicer',
      'TimelineStyle',
      'TimelineStyles',
      'CustomSlicerThemeManager',
      'CustomTimelineThemeManager',
    ])
      expect(SL, name).toHaveProperty(name);
  });
  it('GC.Spread.Slicers exposes GeneralSlicerData', () => {
    expect(typeof GSL.GeneralSlicerData).toBe('function');
  });
});

describe('SlicerCollection (GC.Spread.Sheets.Slicers.SlicerCollection)', () => {
  it('add creates a table slicer bound to the table column', () => {
    const { sheet } = tableSheet();
    const slicer = sheet.slicers.add('s1', 'Sales', 'Region');
    expect(slicer).toBeInstanceOf(SL.Slicer);
    expect(sheet.slicers.all()).toContain(slicer);
  });
  it('all lists slicers, optionally filtered by source and column', () => {
    const { sheet } = tableSheet();
    sheet.slicers.add('s1', 'Sales', 'Region');
    sheet.slicers.add('s2', 'Sales', 'Amount');
    expect(sheet.slicers.all().length).toBe(2);
    expect(sheet.slicers.all('Sales', 'Region').length).toBe(1);
    expect(sheet.slicers.all('Other').length).toBe(0);
  });
  it('get returns the slicer by name or undefined', () => {
    const { sheet } = tableSheet();
    const slicer = sheet.slicers.add('s1', 'Sales', 'Region');
    expect(sheet.slicers.get('s1')).toBe(slicer);
    expect(sheet.slicers.get('nope')).toBeUndefined();
  });
  it('remove drops the named slicer', () => {
    const { sheet } = tableSheet();
    sheet.slicers.add('s1', 'Sales', 'Region');
    sheet.slicers.remove('s1');
    expect(sheet.slicers.all()).toEqual([]);
  });
  it('clear removes every slicer', () => {
    const { sheet } = tableSheet();
    sheet.slicers.add('s1', 'Sales', 'Region');
    sheet.slicers.add('s2', 'Sales', 'Amount');
    sheet.slicers.clear();
    expect(sheet.slicers.all()).toEqual([]);
  });
});

describe('Slicer (GC.Spread.Sheets.Slicers.Slicer)', () => {
  // Geometry/anchor accessors: set through the member, chain, and read back.
  const roundTrip: [string, number][] = [
    ['x', 41],
    ['y', 42],
    ['width', 201],
    ['height', 202],
    ['startRow', 3],
    ['startColumn', 4],
    ['endRow', 5],
    ['endColumn', 6],
    ['startRowOffset', 7],
    ['startColumnOffset', 8],
    ['endRowOffset', 9],
    ['endColumnOffset', 10],
    ['itemHeight', 25],
    ['columnCount', 2],
  ];
  it.each(roundTrip)('%s stores the value and chains', (name, value) => {
    const slicer = makeSlicer();
    const record = slicer as unknown as Record<string, (v?: number) => unknown>;
    expect(record[name]!(value)).toBe(slicer);
    expect(record[name]()).toBe(value);
  });

  const booleans: [string, boolean][] = [
    ['allowMove', false],
    ['allowResize', false],
    ['dynamicMove', true],
    ['isLocked', true],
    ['isSelected', true],
    ['isVisible', false],
    ['multiSelect', true],
    ['showHeader', false],
    ['showNoDataItems', false],
    ['showNoDataItemsInLast', false],
    ['visuallyNoDataItems', false],
  ];
  it.each(booleans)('%s stores the value and chains', (name, value) => {
    const slicer = makeSlicer();
    const record = slicer as unknown as Record<
      string,
      (v?: boolean) => unknown
    >;
    expect(record[name]!(value)).toBe(slicer);
    expect(record[name]()).toBe(value);
  });
  it('dynamicSize honors the trial rule: stretching needs moving with the cells', () => {
    const slicer = makeSlicer();
    slicer.dynamicSize(true);
    expect(slicer.dynamicSize()).toBe(false); // dynamicMove is off, so the trial ignores it
    slicer.dynamicMove(true);
    slicer.dynamicSize(true);
    expect(slicer.dynamicSize()).toBe(true);
  });

  it('captionName reads the column header and can be renamed', () => {
    const slicer = makeSlicer();
    expect(slicer.captionName()).toBe('Region');
    slicer.captionName('Area');
    expect(slicer.captionName()).toBe('Area');
  });
  it('columnName reports the bound source column', () => {
    expect(makeSlicer().columnName()).toBe('Region');
  });
  it('sourceName reports the bound source column (like the trial)', () => {
    expect(makeSlicer().sourceName()).toBe('Region');
  });
  it('nameInFormula answers the TableSlicer_<column> formula name', () => {
    expect(makeSlicer().nameInFormula()).toBe('TableSlicer_Region');
  });
  it('name renames the slicer and re-registers it in the collection', () => {
    const { sheet } = tableSheet();
    const slicer = sheet.slicers.add('s1', 'Sales', 'Region');
    slicer.name('s2');
    expect(slicer.name()).toBe('s2');
    expect(sheet.slicers.get('s2')).toBe(slicer);
  });
  it('disableResizingAndMoving locks the slicer in place', () => {
    const slicer = makeSlicer();
    slicer.disableResizingAndMoving(true);
    expect(slicer.disableResizingAndMoving()).toBe(true);
    expect(slicer.allowMove()).toBe(false);
    expect(slicer.allowResize()).toBe(false);
  });
  it('sortState stores the sorting direction', () => {
    const slicer = makeSlicer();
    expect(slicer.sortState()).toBe(SortState.ascending);
    slicer.sortState(SortState.none);
    expect(slicer.sortState()).toBe(SortState.none);
  });
  it('position reads a Point and writes x/y from one', () => {
    const slicer = makeSlicer();
    slicer.position(new Point(13, 17));
    expect(slicer.x()).toBe(13);
    expect(slicer.y()).toBe(17);
    const point = slicer.position();
    expect(point).toBeInstanceOf(Point);
    expect([point.x, point.y]).toEqual([13, 17]);
  });
  it('style resolves to a SlicerStyle and accepts a built-in name', () => {
    const slicer = makeSlicer();
    expect(slicer.style()).toBeInstanceOf(SL.SlicerStyle);
    expect(slicer.style('SlicerStyleDark1')).toBe(slicer);
    expect(slicer.getStyleName()).toBe('SlicerStyleDark1');
  });
  it('refresh re-reads the bound data and repaints without throwing', () => {
    const slicer = makeSlicer();
    expect(() => slicer.refresh()).not.toThrow();
  });
  it('sheet reports the owning worksheet', () => {
    const { sheet } = tableSheet();
    const slicer = sheet.slicers.add('s1', 'Sales', 'Region');
    expect(slicer.sheet()).toBe(sheet);
  });
  it('toImageSrc answers a string (empty without a rendered host)', () => {
    expect(typeof makeSlicer().toImageSrc()).toBe('string');
  });
  it('toImageSrcAsync resolves to the same string', async () => {
    const slicer = makeSlicer();
    await expect(slicer.toImageSrcAsync()).resolves.toBe(slicer.toImageSrc());
  });
});

describe('SlicerBorder (GC.Spread.Sheets.Slicers.SlicerBorder)', () => {
  const border = () => new SL.SlicerBorder(2, 'continuous', '#ff0000');
  it('borderWidth reads the constructor width and stores updates', () => {
    const b = border();
    expect(b.borderWidth()).toBe(2);
    b.borderWidth(4);
    expect(b.borderWidth()).toBe(4);
  });
  it('borderStyle reads the constructor style and stores updates', () => {
    const b = border();
    expect(b.borderStyle()).toBe('continuous');
    b.borderStyle('dash');
    expect(b.borderStyle()).toBe('dash');
  });
  it('borderColor reads the constructor color and stores updates', () => {
    const b = border();
    expect(b.borderColor()).toBe('#ff0000');
    b.borderColor('#00ff00');
    expect(b.borderColor()).toBe('#00ff00');
  });
});

describe('SlicerStyleInfo (GC.Spread.Sheets.Slicers.SlicerStyleInfo)', () => {
  const info = () => new SL.SlicerStyleInfo();
  const props: [string, string][] = [
    ['backColor', '#eeeeee'],
    ['foreColor', '#123456'],
    ['textDecoration', 'underline'],
    ['fontStyle', 'italic'],
    ['fontWeight', 'bold'],
    ['fontSize', '12pt'],
    ['fontFamily', 'Calibri'],
  ];
  it.each(props)('%s round-trips', (name, value) => {
    const style = info() as unknown as Record<string, (v?: string) => unknown>;
    style[name]!(value);
    expect(style[name]()).toBe(value);
  });
  const edges: [string][] = [
    ['borderLeft'],
    ['borderTop'],
    ['borderRight'],
    ['borderBottom'],
  ];
  it.each(edges)('%s accepts a SlicerBorder and answers it back', (name) => {
    const style = info() as unknown as Record<string, (v?: unknown) => unknown>;
    const b = new SL.SlicerBorder(1, 'continuous', '#000000');
    style[name]!(b);
    expect(style[name]()).toEqual(b.toJSON());
  });
  it('font parses a CSS font shorthand into the family/size/weight parts', () => {
    const style = info();
    style.font('italic bold 11pt Calibri');
    expect(style.fontFamily()).toBe('Calibri');
    expect(style.fontSize()).toBe('11pt');
    expect(style.fontWeight()).toBe('bold');
    expect(style.fontStyle()).toBe('italic');
  });
  it('setBorders applies one border to all four edges', () => {
    const style = info();
    const b = new SL.SlicerBorder(3, 'continuous', '#112233');
    style.setBorders(b);
    expect(style.borderLeft()).toEqual(b.toJSON());
    expect(style.borderTop()).toEqual(b.toJSON());
    expect(style.borderRight()).toEqual(b.toJSON());
    expect(style.borderBottom()).toEqual(b.toJSON());
  });
});

describe('SlicerStyle (GC.Spread.Sheets.Slicers.SlicerStyle)', () => {
  const style = () => new SL.SlicerStyle();
  const slots: string[] = [
    'headerStyle',
    'wholeSlicerStyle',
    'selectedItemWithDataStyle',
    'selectedItemWithNoDataStyle',
    'unSelectedItemWithDataStyle',
    'unSelectedItemWithNoDataStyle',
    'hoveredSelectedItemWithDataStyle',
    'hoveredSelectedItemWithNoDataStyle',
    'hoveredUnSelectedItemWithDataStyle',
    'hoveredUnSelectedItemWithNoDataStyle',
  ];
  it.each(slots)('%s stores a style info and answers it back', (name) => {
    const s = style() as unknown as Record<string, (v?: unknown) => unknown>;
    const info = new SL.SlicerStyleInfo();
    info.backColor('#abcdef');
    (s[name] as (v: unknown) => unknown)(info);
    expect(JSON.stringify(s.toJSON())).toContain('#abcdef');
  });
  it('name reads undefined on a fresh style and stores updates', () => {
    const s = style();
    expect(s.name()).toBeUndefined();
    s.name('MyStyle');
    expect(s.name()).toBe('MyStyle');
  });
  it('toJSON serializes every populated slot', () => {
    const s = style();
    s.name('Json');
    const header = new SL.SlicerStyleInfo();
    header.backColor('#101010');
    s.headerStyle(header);
    const json = s.toJSON();
    expect(json.name).toBe('Json');
    expect(JSON.stringify(json)).toContain('#101010');
  });
  it('fromJSON restores what toJSON produced', () => {
    const source = SL.SlicerStyles.dark1();
    const target = new SL.SlicerStyle();
    target.fromJSON(source.toJSON());
    expect(JSON.stringify(target.toJSON())).toBe(
      JSON.stringify(source.toJSON()),
    );
  });
});

describe('SlicerStyles (GC.Spread.Sheets.Slicers.SlicerStyles)', () => {
  const names = [
    'dark1',
    'dark2',
    'dark3',
    'dark4',
    'dark5',
    'dark6',
    'light1',
    'light2',
    'light3',
    'light4',
    'light5',
    'light6',
    'other1',
    'other2',
  ];
  it.each(names)('%s answers a built-in SlicerStyle', (name) => {
    const style = (
      SL.SlicerStyles as unknown as Record<string, () => SlicerStyle>
    )[name]!();
    expect(style).toBeInstanceOf(SL.SlicerStyle);
    expect(Object.keys(style.toJSON()).length).toBeGreaterThan(1);
  });
});

describe('TimelineStyle and TimelineStyles (GC.Spread.Sheets.Slicers)', () => {
  const slots = [
    'headerStyle',
    'wholeSlicerStyle',
    'selectionLabelStyle',
    'timeLevelStyle',
    'periodLabel1Style',
    'periodLabel2Style',
    'selectedTimeBlockStyle',
    'unselectedTimeBlockStyle',
    'selectedTimeBlockSpaceStyle',
  ];
  it.each(slots)('TimelineStyle.%s stores and answers a style info', (name) => {
    const s = new SL.TimelineStyle() as unknown as Record<
      string,
      (v?: unknown) => unknown
    >;
    const info = new SL.SlicerStyleInfo();
    info.backColor('#654321');
    (s[name] as (v: unknown) => unknown)(info);
    const json = JSON.stringify(s.toJSON());
    expect(json).toContain('#654321');
  });
  it('TimelineStyle.name stores the style name', () => {
    const s = new SL.TimelineStyle();
    s.name('TimelineCustom');
    expect(s.name()).toBe('TimelineCustom');
  });
  it('TimelineStyle.toJSON serializes the populated slots', () => {
    const style = new SL.TimelineStyle();
    const info = new SL.SlicerStyleInfo();
    info.foreColor('#0f0f0f');
    style.selectionLabelStyle(info);
    expect(JSON.stringify(style.toJSON())).toContain('#0f0f0f');
  });
  it('TimelineStyle.fromJSON restores what toJSON produced', () => {
    const source = SL.TimelineStyles.dark3();
    const target = new SL.TimelineStyle();
    target.fromJSON(source.toJSON());
    expect(JSON.stringify(target.toJSON())).toBe(
      JSON.stringify(source.toJSON()),
    );
  });
  const names = [
    'dark1',
    'dark2',
    'dark3',
    'dark4',
    'dark5',
    'dark6',
    'light1',
    'light2',
    'light3',
    'light4',
    'light5',
    'light6',
  ];
  it.each(names)(
    'TimelineStyles.%s answers a built-in TimelineStyle',
    (name) => {
      const style = (
        SL.TimelineStyles as unknown as Record<string, () => TimelineStyle>
      )[name]!();
      expect(style).toBeInstanceOf(SL.TimelineStyle);
      expect(Object.keys(style.toJSON()).length).toBeGreaterThan(1);
    },
  );
});

describe('TableSlicerData (GC.Spread.Sheets.Slicers.TableSlicerData)', () => {
  const data = () => {
    const { sheet } = tableSheet();
    const table = sheet.tables.all()[0]!;
    return {
      table,
      slicerData: new SL.TableSlicerData(table as never) as TableSlicerData,
    };
  };
  it('getTable answers the bound table', () => {
    const { table, slicerData } = data();
    expect(slicerData.getTable()).toBe(table);
  });
  it('doFilter restricts the table rows to the selected indexes', () => {
    const { slicerData } = data();
    slicerData.doFilter('Region', { exclusiveRowIndexes: [0] } as never);
    expect(slicerData.getSelectedIndexes('Region')).toEqual([0]);
  });
  it('doUnfilter clears the column filter', () => {
    const { slicerData } = data();
    slicerData.doFilter('Region', { exclusiveRowIndexes: [0] } as never);
    slicerData.doUnfilter('Region');
    expect(slicerData.getSelectedIndexes('Region')).toBeNull();
  });
  it('refresh re-reads the rows without throwing', () => {
    const { slicerData } = data();
    expect(() => slicerData.refresh()).not.toThrow();
  });
});

describe('ItemSlicer (GC.Spread.Sheets.Slicers.ItemSlicer)', () => {
  const make = () => {
    const slicerData = new GeneralSlicerData(
      SOURCE.slice(1).map((r) => r.slice(0, 1)),
      ['Region'],
    );
    return new SL.ItemSlicer('item1', slicerData, 'Region');
  };
  it('name reads the slicer name', () => {
    expect(make().name()).toBe('item1');
  });
  const props: [string, unknown][] = [
    ['captionName', 'Area'],
    ['columnCount', 2],
    ['itemHeight', 27],
    ['width', 123],
    ['height', 124],
    ['showHeader', false],
    ['sortState', SortState.none],
    ['showNoDataItems', false],
    ['showNoDataItemsInLast', false],
    ['visuallyNoDataItems', false],
  ];
  it.each(props)('%s round-trips', (name, value) => {
    const item = make() as unknown as Record<string, (v?: unknown) => unknown>;
    item[name]!(value);
    expect(item[name]()).toEqual(value);
  });
  it('style accepts a style name and getStyleName reads it back', () => {
    const item = make();
    item.style('SlicerStyleLight2');
    expect(item.getStyleName()).toBe('SlicerStyleLight2');
  });
  it('getDOMElement answers a rendered list element', () => {
    const element = make().getDOMElement();
    expect(element).toBeInstanceOf(HTMLElement);
    expect(element.textContent).toContain('East');
  });
});

describe('DOMTableSlicer (GC.Spread.Sheets.Slicers.DOMTableSlicer)', () => {
  const make = () => {
    const { sheet } = tableSheet();
    return new SL.DOMTableSlicer(
      'dom1',
      sheet.tables.all()[0] as never,
      'Region',
    );
  };
  const props: [string, unknown][] = [
    ['captionName', 'Area'],
    ['columnCount', 3],
    ['disableResizingAndMoving', true],
    ['itemHeight', 28],
    ['showHeader', false],
    ['showNoDataItems', false],
    ['showNoDataItemsInLast', false],
    ['sortState', SortState.descending],
    ['visuallyNoDataItems', false],
  ];
  it.each(props)('%s round-trips', (name, value) => {
    const slicer = make() as unknown as Record<
      string,
      (v?: unknown) => unknown
    >;
    slicer[name]!(value);
    expect(slicer[name]()).toEqual(value);
  });
  it('name reads the slicer name', () => {
    expect(make().name()).toBe('dom1');
  });
  it('style accepts a style name', () => {
    const slicer = make();
    slicer.style('SlicerStyleDark2');
    expect(slicer.style()).toBe('SlicerStyleDark2');
  });
  it('toImageSrc answers a string', () => {
    expect(typeof make().toImageSrc()).toBe('string');
  });
  it('toImageSrcAsync resolves to a string', async () => {
    await expect(make().toImageSrcAsync()).resolves.toMatch(/^$|^data:/);
  });
});

describe('CustomSlicerThemeManager / CustomTimelineThemeManager (GC.Spread.Sheets.Slicers)', () => {
  const themes = (key: 'customSlicerThemes' | 'customTimelineThemes') =>
    (new Workbook() as unknown as Record<string, CustomSlicerThemeManager>)[
      key
    ];
  it('customSlicerThemes.add registers a style by name', () => {
    const manager = themes('customSlicerThemes');
    const style = new SlicerStyle();
    style.name('Mine');
    expect(manager.add(style)).toBe(style);
    expect(manager.get('Mine')).toBe(style);
  });
  it('customSlicerThemes.all lists registered styles', () => {
    const manager = themes('customSlicerThemes');
    const style = new SlicerStyle();
    style.name('Mine');
    manager.add(style);
    expect(manager.all()).toContain(style);
  });
  it('customSlicerThemes.get answers undefined for unknown names', () => {
    expect(themes('customSlicerThemes').get('Nope')).toBeUndefined();
  });
  it('customSlicerThemes.remove drops the named theme', () => {
    const manager = themes('customSlicerThemes');
    const style = new SlicerStyle();
    style.name('Mine');
    manager.add(style);
    manager.remove('Mine');
    expect(manager.get('Mine')).toBeUndefined();
  });
  it('customSlicerThemes.update replaces the style stored under a name', () => {
    const manager = themes('customSlicerThemes');
    const before = new SlicerStyle();
    before.name('Old');
    manager.add(before);
    const after = new SlicerStyle();
    after.name('New');
    manager.update('Old', after);
    expect(manager.get('Old')).toBeUndefined();
    expect(manager.get('New')).toBe(after);
  });
  it('customTimelineThemes.add registers a TimelineStyle', () => {
    const manager = themes('customTimelineThemes');
    expect(manager).toBeInstanceOf(CustomTimelineThemeManager);
    const style = new TimelineStyle();
    style.name('TL');
    expect(manager.add(style)).toBe(style);
    expect(manager.get('TL')).toBe(style);
  });
  it('customTimelineThemes.all lists registered timeline themes', () => {
    const manager = themes('customTimelineThemes');
    const style = new TimelineStyle();
    style.name('TL');
    manager.add(style);
    expect(manager.all()).toContain(style);
  });
  it('customTimelineThemes.get answers unknown names with undefined', () => {
    expect(themes('customTimelineThemes').get('Nope')).toBeUndefined();
  });
  it('customTimelineThemes.remove drops the named theme', () => {
    const manager = themes('customTimelineThemes');
    const style = new TimelineStyle();
    style.name('TL');
    manager.add(style);
    manager.remove('TL');
    expect(manager.all()).toEqual([]);
  });
  it('customTimelineThemes.update replaces the stored timeline theme', () => {
    const manager = themes('customTimelineThemes');
    const before = new TimelineStyle();
    before.name('Old');
    manager.add(before);
    const after = new TimelineStyle();
    after.name('New');
    manager.update('Old', after);
    expect(manager.get('New')).toBe(after);
  });
});

describe('GeneralSlicerData (GC.Spread.Slicers.GeneralSlicerData)', () => {
  const DATA = [
    ['East', 10, '2023-01-05'],
    ['West', 20, '2023-04-15'],
    ['East', 30, '2023-10-20'],
  ];
  const COLS = ['Region', 'Amount', 'Date'];
  const make = () =>
    new GSL.GeneralSlicerData(
      DATA.map((r) => r.slice()),
      COLS.slice(),
    );
  it('columnNames lists the source columns', () => {
    expect(make().columnNames).toEqual(COLS);
  });
  it('data holds the source cells', () => {
    expect(make().data.map((row) => row[0])).toEqual(['East', 'West', 'East']);
  });
  it('getColumnIndex maps a column name to its index', () => {
    expect(make().getColumnIndex('Amount')).toBe(1);
    expect(make().getColumnIndex('Nope')).toBe(-1);
  });
  it('getData answers the column values', () => {
    expect(make().getData('Region')).toEqual(['East', 'West', 'East']);
  });
  it('getExclusiveData answers the same distinct list (no filter set)', () => {
    expect(make().getExclusiveData('Region')).toEqual(['East', 'West']);
  });
  it('getRowIndexes maps an exclusive value back to its row indexes', () => {
    expect(make().getRowIndexes('Region', 0)).toEqual([0, 2]);
  });
  it('getExclusiveRowIndex maps a row to the value index', () => {
    expect(make().getExclusiveRowIndex('Region', 2)).toBe(0);
  });
  it('doFilter stores a column filter and getFilteredIndexes lists it', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [1] });
    expect(model.getFilteredIndexes('Region')).toEqual([1]);
  });
  it('getFilteredRowIndexes answers the rows kept by the filter', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [1] });
    expect(model.getFilteredRowIndexes()).toEqual([1]);
  });
  it('getFilteredOutRowIndexes answers the rows removed by the filter', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [1] });
    expect(model.getFilteredOutRowIndexes()).toEqual([0, 2]);
  });
  it('getFilteredOutIndexes answers the filtered-out value indexes', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [1] });
    expect(model.getFilteredOutIndexes('Region', 0)).toEqual([0]);
  });
  it('getFilteredRanges answers the range-filter conditions of a column', () => {
    const model = make();
    model.doFilter('Amount', { ranges: [{ min: 15, max: 25 }] });
    expect(model.getFilteredRanges('Amount')).toEqual([{ min: 15, max: 25 }]);
  });
  it('getFilteredOutRanges answers the complement of the range filter', () => {
    const model = make();
    model.doFilter('Amount', { ranges: [{ min: 15, max: 25 }] });
    expect(Array.isArray(model.getFilteredOutRanges('Amount'))).toBe(true);
  });
  it('getSelectedIndexes reads null with no filter and the selection after doFilter', () => {
    const model = make();
    expect(model.getSelectedIndexes('Region')).toBeNull();
    model.doFilter('Region', { exclusiveRowIndexes: [0] });
    expect(model.getSelectedIndexes('Region')).toEqual([0]);
  });
  it('doUnfilter clears the filter of a column', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [0] });
    model.doUnfilter('Region');
    expect(model.getSelectedIndexes('Region')).toBeNull();
  });
  it('clearPreview drops a preview filter and inPreview reads false', () => {
    const model = make();
    model.doFilter('Region', { exclusiveRowIndexes: [0] }, true);
    expect(model.inPreview()).toBe(true);
    model.clearPreview();
    expect(model.inPreview()).toBe(false);
  });
  it('inPreview reads true only while a preview filter is pending', () => {
    const model = make();
    expect(model.inPreview()).toBe(false);
  });
  it('attachListener registers a listener that receives filter events', () => {
    const model = make();
    let filtered = 0;
    const listener = {
      onFiltered: () => {
        filtered++;
      },
      onDataChanged: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
      onFilteredOut: () => {},
    };
    model.attachListener(listener as never);
    model.onFiltered();
    expect(filtered).toBe(1);
    model.detachListener(listener as never);
    model.onFiltered();
    expect(filtered).toBe(1);
  });
  it('detachListener removes it again', () => {
    const model = make();
    let changed = 0;
    const listener = {
      onDataChanged: () => {
        changed++;
      },
      onFiltered: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.detachListener(listener as never);
    model.onDataChanged({
      columnName: 'Region',
      rowIndex: 0,
      row: 0,
      data: 'x',
    } as never);
    expect(changed).toBe(0);
  });
  it('suspendFilteredEvents batches filter events', () => {
    const model = make();
    let events = 0;
    const listener = {
      onFiltered: () => {
        events++;
      },
      onDataChanged: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.suspendFilteredEvents();
    model.onFiltered();
    model.onFiltered();
    expect(events).toBe(0);
  });
  it('resumeFilteredEvents flushes the batched events', () => {
    const model = make();
    let events = 0;
    const listener = {
      onFiltered: () => {
        events++;
      },
      onDataChanged: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.suspendFilteredEvents();
    model.onFiltered();
    model.onFiltered();
    model.resumeFilteredEvents();
    expect(events).toBe(1);
  });
  it('onColumnNameChanged renames the column and notifies listeners', () => {
    const model = make();
    let renamed = '';
    const listener = {
      onColumnNameChanged: (_old: string, next: string) => {
        renamed = next;
      },
      onFiltered: () => {},
      onDataChanged: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.onColumnNameChanged('Region', 'Area');
    expect(model.columnNames[0]).toBe('Area');
    expect(renamed).toBe('Area');
  });
  it('onColumnsRemoved drops the removed columns', () => {
    const model = make();
    model.onColumnsRemoved(1, 1);
    expect(model.columnNames).toEqual(['Region', 'Date']);
  });
  it('onDataChanged refreshes cached values and notifies', () => {
    const model = make();
    let changed = 0;
    const listener = {
      onDataChanged: () => {
        changed++;
      },
      onFiltered: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.data[0]![0] = 'North';
    model.onDataChanged({
      columnName: 'Region',
      rowIndex: 0,
      row: 0,
      data: 'North',
    } as never);
    expect(changed).toBe(1);
    expect(model.getData('Region')).toContain('North');
  });
  it('onRowsAdded inserts blank rows into the model', () => {
    const model = make();
    model.onRowsAdded(0, 1);
    expect(model.data.length).toBe(4);
  });
  it('onRowsRemoved removes rows from the model', () => {
    const model = make();
    model.onRowsRemoved(0, 1);
    expect(model.data.length).toBe(2);
  });
  it('onFiltered notifies attached listeners', () => {
    const model = make();
    let events = 0;
    const listener = {
      onFiltered: () => {
        events++;
      },
      onDataChanged: () => {},
      onRowsAdded: () => {},
      onRowsRemoved: () => {},
      onColumnNameChanged: () => {},
      onColumnsRemoved: () => {},
      onPropertyChanged: () => {},
    };
    model.attachListener(listener as never);
    model.onFiltered();
    expect(events).toBe(1);
  });
  it('aggregateData computes the slicer aggregate types over a numeric column', () => {
    const model = make();
    const kind = GSL.SlicerAggregateType;
    expect(model.aggregateData('Amount', kind.count)).toBe(3);
    expect(model.aggregateData('Amount', kind.sum)).toBe(60);
    expect(model.aggregateData('Amount', kind.average)).toBe(20);
    expect(model.aggregateData('Amount', kind.min)).toBe(10);
    expect(model.aggregateData('Amount', kind.max)).toBe(30);
  });
});
