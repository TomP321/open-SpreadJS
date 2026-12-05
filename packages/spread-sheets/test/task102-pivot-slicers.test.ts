// @vitest-environment jsdom
/*
 * TASK 102 — pivot-table slicer and timeline burn-down: one unit test per member declared
 * for GC.Spread.Pivot.PivotTableItemSlicer (42) and GC.Spread.Pivot.PivotTableTimelineSlicer (41).
 * Objects are created through the real feature path (pivot table over a bound table,
 * `worksheet.slicers.add(..., SlicerType.pivotTable|pivotTimeline)`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  PivotTableItemSlicer,
  PivotTableTimelineSlicer,
} from '../lib/features/slicers/pivot-slicer.ts';

const { Workbook, Point, SortState } = GC.Spread.Sheets;
const { SlicerType, TimelineLevel } = GC.Spread.Sheets.Slicers as unknown as {
  SlicerType: { pivotTable: string; pivotTimeline: string };
  TimelineLevel: {
    years: number;
    quarters: number;
    months: number;
    days: number;
  };
};
const Layout = (
  GC.Spread.Pivot as unknown as { PivotTableLayoutType: { compact: number } }
).PivotTableLayoutType.compact;

const SALES = [
  ['Date', 'Buyer', 'Type', 'Amount'],
  [new Date(2022, 0, 5), 'Mom', 'Fuel', 74],
  [new Date(2022, 3, 15), 'Dad', 'Food', 235],
  [new Date(2022, 10, 20), 'Kelly', 'Books', 125],
  [new Date(2023, 1, 3), 'Mom', 'Fuel', 96],
  [new Date(2023, 5, 18), 'Dad', 'Books', 310],
];

function build() {
  const wb = new Workbook(undefined, { sheetCount: 2 });
  const data = wb.getSheet(0);
  data.name('Data');
  data.setArray(
    0,
    0,
    SALES.map((row) => row.slice()),
  );
  data.tables.add('sourceData', 0, 0, SALES.length, SALES[0]!.length);
  const sheet = wb.getSheet(1);
  sheet.name('Pivot');
  sheet.pivotTables.add(
    'pivot1',
    'sourceData' as never,
    1,
    1,
    Layout,
    'Medium2',
  );
  return { wb, data, sheet };
}

const item = (): PivotTableItemSlicer =>
  build().sheet.slicers.add(
    'slicer1',
    'pivot1',
    'Buyer',
    undefined,
    SlicerType.pivotTable,
  ) as PivotTableItemSlicer;
const timeline = (): PivotTableTimelineSlicer =>
  build().sheet.slicers.add(
    'timeline1',
    'pivot1',
    'Date',
    undefined,
    SlicerType.pivotTimeline,
  ) as PivotTableTimelineSlicer;

const call = (obj: object, name: string, ...args: unknown[]): unknown =>
  (obj as Record<string, (...a: unknown[]) => unknown>)[name]!(...args);

describe('GC.Spread.Pivot.PivotTable namespace entry', () => {
  it('exposes the two pivot slicer classes', () => {
    expect(GC.Spread.Pivot.PivotTableItemSlicer).toBe(PivotTableItemSlicer);
    expect(GC.Spread.Pivot.PivotTableTimelineSlicer).toBe(
      PivotTableTimelineSlicer,
    );
  });
});

describe('PivotTableItemSlicer (42 declared members)', () => {
  // Anchor/geometry accessors inherited from the floating-object surface.
  const geometry: [string, number][] = [
    ['x', 31],
    ['y', 32],
    ['width', 181],
    ['height', 182],
    ['startRow', 2],
    ['startColumn', 3],
    ['endRow', 4],
    ['endColumn', 5],
    ['startRowOffset', 6],
    ['startColumnOffset', 7],
    ['endRowOffset', 8],
    ['endColumnOffset', 9],
  ];
  it.each(geometry)('%s stores the value and chains', (name, value) => {
    const slicer = item();
    expect(call(slicer, name, value)).toBe(slicer);
    expect(call(slicer, name)).toBe(value);
  });

  const flags: [string, boolean][] = [
    ['allowMove', false],
    ['allowResize', false],
    ['isLocked', true],
    ['isSelected', true],
    ['isVisible', false],
    ['showHeader', false],
    ['dynamicMove', false],
  ];
  it.each(flags)('%s stores the value and chains', (name, value) => {
    const slicer = item();
    expect(call(slicer, name, value)).toBe(slicer);
    expect(call(slicer, name)).toBe(value);
  });

  const options: [string, unknown, unknown][] = [
    ['columnCount', 2, 2],
    ['itemHeight', 26, 26],
    ['multiSelect', true, true],
    ['showNoDataItems', false, false],
    ['showNoDataItemsInLast', false, false],
    ['visuallyNoDataItems', false, false],
    ['sortState', SortState.descending, SortState.descending],
  ];
  it.each(options)('%s stores the option and chains', (name, value) => {
    const slicer = item();
    expect(call(slicer, name, value)).toBe(slicer);
    expect(call(slicer, name)).toEqual(value);
  });

  it('captionName reads the pivot field and can be renamed', () => {
    const slicer = item();
    expect(slicer.captionName()).toBe('Buyer');
    slicer.captionName('Customer');
    expect(slicer.captionName()).toBe('Customer');
  });
  it('disableResizingAndMoving locks the slicer anchors', () => {
    const slicer = item();
    slicer.disableResizingAndMoving(true);
    expect(slicer.disableResizingAndMoving()).toBe(true);
    expect(slicer.allowMove()).toBe(false);
  });
  it('dynamicSize stores the flag once moving with the cells is on', () => {
    const slicer = item(); // pivot slicers track anchors by default (dynamicMove true)
    expect(slicer.dynamicMove()).toBe(true);
    slicer.dynamicSize(true);
    expect(slicer.dynamicSize()).toBe(true);
  });
  it('connectPivotTable attaches another pivot of the sheet', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'pivot2',
      'sourceData' as never,
      12,
      1,
      Layout,
      'Medium2',
    );
    const slicer = sheet.slicers.add(
      's1',
      'pivot1',
      'Buyer',
      undefined,
      SlicerType.pivotTable,
    ) as PivotTableItemSlicer;
    slicer.connectPivotTable('pivot2');
    expect(slicer.isConnectedPivotTable('pivot2')).toBe(true);
  });
  it('disconnectPivotTable drops the stored connection', () => {
    const slicer = item();
    slicer.disconnectPivotTable('pivot1');
    expect(slicer.isConnectedPivotTable('pivot1')).toBe(false);
  });
  it('getAllConnectedPivotTables answers the live pivot objects', () => {
    const slicer = item();
    const names = (
      slicer.getAllConnectedPivotTables() as { name(): string }[]
    ).map((p) => p.name());
    expect(names).toContain('pivot1');
  });
  it('getAllPivotTables answers every pivot of the slicer sheet', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'pivot2',
      'sourceData' as never,
      12,
      1,
      Layout,
      'Medium2',
    );
    const slicer = sheet.slicers.add(
      's1',
      'pivot1',
      'Buyer',
      undefined,
      SlicerType.pivotTable,
    ) as PivotTableItemSlicer;
    const names = (slicer.getAllPivotTables() as { name(): string }[]).map(
      (p) => p.name(),
    );
    expect(names.sort()).toEqual(['pivot1', 'pivot2']);
  });
  it('getConnectedPivotTableNameList answers the connected pivot names', () => {
    const slicer = item();
    expect(slicer.getConnectedPivotTableNameList()).toEqual(['pivot1']);
  });
  it('getStyleName answers the slicer style name', () => {
    const slicer = item();
    expect(typeof slicer.getStyleName()).toBe('string');
  });
  it('isConnectedPivotTable reads the stored connection state', () => {
    expect(item().isConnectedPivotTable('pivot1')).toBe(true);
    expect(item().isConnectedPivotTable('nope')).toBe(false);
  });
  it('name renames the slicer in its collection', () => {
    const { sheet } = build();
    const slicer = sheet.slicers.add(
      's1',
      'pivot1',
      'Buyer',
      undefined,
      SlicerType.pivotTable,
    ) as PivotTableItemSlicer;
    slicer.name('s2');
    expect(slicer.name()).toBe('s2');
    expect(sheet.slicers.get('s2')).toBe(slicer);
  });
  it('nameInFormula answers the SlicerCache_ formula name of the field', () => {
    expect(item().nameInFormula()).toBe('SlicerCache_Buyer');
  });
  it('position reads a Point and writes x/y from one', () => {
    const slicer = item();
    slicer.position(new Point(21, 22));
    expect([slicer.x(), slicer.y()]).toEqual([21, 22]);
    expect(slicer.position()).toBeInstanceOf(Point);
  });
  it('refresh re-reads the pivot data without throwing', () => {
    expect(() => item().refresh()).not.toThrow();
  });
  it('sheet reports the worksheet the slicer lives on', () => {
    const { sheet } = build();
    const slicer = sheet.slicers.add(
      's1',
      'pivot1',
      'Buyer',
      undefined,
      SlicerType.pivotTable,
    ) as PivotTableItemSlicer;
    expect(slicer.sheet()).toBe(sheet);
  });
  it('sourceName reports the bound pivot field', () => {
    expect(item().sourceName()).toBe('Buyer');
  });
  it('style accepts a style name and resolves to a SlicerStyle', () => {
    const slicer = item();
    expect(slicer.style('SlicerStyleDark1')).toBe(slicer);
    expect(slicer.getStyleName()).toBe('SlicerStyleDark1');
    expect(slicer.style()).toBeInstanceOf(
      (
        GC.Spread.Sheets.Slicers as unknown as {
          SlicerStyle: new () => unknown;
        }
      ).SlicerStyle,
    );
  });
});

describe('PivotTableTimelineSlicer (41 declared members)', () => {
  const geometry: [string, number][] = [
    ['x', 33],
    ['y', 34],
    ['width', 335],
    ['height', 151],
    ['startRow', 2],
    ['startColumn', 3],
    ['endRow', 4],
    ['endColumn', 5],
    ['startRowOffset', 6],
    ['startColumnOffset', 7],
    ['endRowOffset', 8],
    ['endColumnOffset', 9],
  ];
  it.each(geometry)('%s stores the value and chains', (name, value) => {
    const bar = timeline();
    expect(call(bar, name, value)).toBe(bar);
    expect(call(bar, name)).toBe(value);
  });

  const flags: [string, boolean][] = [
    ['allowMove', false],
    ['allowResize', false],
    ['isLocked', true],
    ['isSelected', true],
    ['isVisible', false],
    ['showHeader', false],
    ['dynamicMove', false],
    ['showTimeLevel', false],
    ['showSelectionLabel', false],
    ['showHorizontalScrollbar', false],
  ];
  it.each(flags)('%s stores the value and chains', (name, value) => {
    const bar = timeline();
    expect(call(bar, name, value)).toBe(bar);
    expect(call(bar, name)).toBe(value);
  });

  it('captionName reads the date field and can be renamed', () => {
    const bar = timeline();
    expect(bar.captionName()).toBe('Date');
    bar.captionName('Period');
    expect(bar.captionName()).toBe('Period');
  });
  it('disableResizingAndMoving locks the timeline anchors', () => {
    const bar = timeline();
    bar.disableResizingAndMoving(true);
    expect(bar.disableResizingAndMoving()).toBe(true);
    expect(bar.allowMove()).toBe(false);
  });
  it('dynamicSize stores the flag once moving with the cells is on', () => {
    const bar = timeline();
    expect(bar.dynamicMove()).toBe(true);
    bar.dynamicSize(true);
    expect(bar.dynamicSize()).toBe(true);
  });
  it('connectPivotTable attaches another pivot of the sheet', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'pivot2',
      'sourceData' as never,
      12,
      1,
      Layout,
      'Medium2',
    );
    const bar = sheet.slicers.add(
      't1',
      'pivot1',
      'Date',
      undefined,
      SlicerType.pivotTimeline,
    ) as PivotTableTimelineSlicer;
    bar.connectPivotTable('pivot2');
    expect(bar.isConnectedPivotTable('pivot2')).toBe(true);
  });
  it('disconnectPivotTable drops the stored connection', () => {
    const bar = timeline();
    bar.disconnectPivotTable('pivot1');
    expect(bar.isConnectedPivotTable('pivot1')).toBe(false);
  });
  it('getAllConnectedPivotTables answers the live pivot objects', () => {
    const names = (
      timeline().getAllConnectedPivotTables() as { name(): string }[]
    ).map((p) => p.name());
    expect(names).toContain('pivot1');
  });
  it('getAllPivotTables answers every pivot of the timeline sheet', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'pivot2',
      'sourceData' as never,
      12,
      1,
      Layout,
      'Medium2',
    );
    const bar = sheet.slicers.add(
      't1',
      'pivot1',
      'Date',
      undefined,
      SlicerType.pivotTimeline,
    ) as PivotTableTimelineSlicer;
    const names = (bar.getAllPivotTables() as { name(): string }[]).map((p) =>
      p.name(),
    );
    expect(names.sort()).toEqual(['pivot1', 'pivot2']);
  });
  it('getConnectedPivotTableNameList answers the connected pivot names', () => {
    expect(timeline().getConnectedPivotTableNameList()).toEqual(['pivot1']);
  });
  it('getStyleName answers the timeline style name', () => {
    expect(timeline().getStyleName()).toBe('TimeSlicerStyleLight1');
  });
  it('isConnectedPivotTable reads the stored connection state', () => {
    expect(timeline().isConnectedPivotTable('pivot1')).toBe(true);
    expect(timeline().isConnectedPivotTable('nope')).toBe(false);
  });
  it('level defaults to months and stores the four timeline levels', () => {
    const bar = timeline();
    expect(bar.level()).toBe(TimelineLevel.months);
    for (const value of [
      TimelineLevel.years,
      TimelineLevel.quarters,
      TimelineLevel.days,
    ]) {
      expect(bar.level(value)).toBe(bar);
      expect(bar.level()).toBe(value);
    }
  });
  it('level ignores values outside the four timeline levels (trial)', () => {
    const bar = timeline();
    bar.level(99);
    expect(bar.level()).toBe(TimelineLevel.months);
  });
  it('name renames the timeline in its collection', () => {
    const { sheet } = build();
    const bar = sheet.slicers.add(
      't1',
      'pivot1',
      'Date',
      undefined,
      SlicerType.pivotTimeline,
    ) as PivotTableTimelineSlicer;
    bar.name('t2');
    expect(bar.name()).toBe('t2');
    expect(sheet.slicers.get('t2')).toBe(bar);
  });
  it('nameInFormula answers the NativeTimelineCache_ formula name', () => {
    expect(timeline().nameInFormula()).toBe('NativeTimelineCache_Date');
  });
  it('position reads a Point and writes x/y from one', () => {
    const bar = timeline();
    bar.position(new Point(23, 24));
    expect([bar.x(), bar.y()]).toEqual([23, 24]);
    expect(bar.position()).toBeInstanceOf(Point);
  });
  it('refresh re-reads the pivot dates without throwing', () => {
    expect(() => timeline().refresh()).not.toThrow();
  });
  it('scrollPosition reports undefined until set and answers the Date after', () => {
    const bar = timeline();
    expect(bar.scrollPosition()).toBeUndefined();
    const when = new Date(2022, 6, 1);
    expect(bar.scrollPosition(when)).toBe(bar);
    expect((bar.scrollPosition() as Date).getTime()).toBe(when.getTime());
  });
  it('sheet reports the worksheet the timeline lives on', () => {
    const { sheet } = build();
    const bar = sheet.slicers.add(
      't1',
      'pivot1',
      'Date',
      undefined,
      SlicerType.pivotTimeline,
    ) as PivotTableTimelineSlicer;
    expect(bar.sheet()).toBe(sheet);
  });
  it('sourceName reports the bound date field', () => {
    expect(timeline().sourceName()).toBe('Date');
  });
  it('style accepts a timeline style name', () => {
    const bar = timeline();
    expect(bar.style('TimeSlicerStyleDark1')).toBe(bar);
    expect(bar.getStyleName()).toBe('TimeSlicerStyleDark1');
  });
});
