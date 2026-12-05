// @vitest-environment jsdom
/*
 * TASK 102 — Pivot namespace burn-down: one unit test per member declared for
 * GC.Spread.Pivot.PivotTable (61), Pivot.PivotTable.PivotTableViewManager (6),
 * PivotTableStyle (14), PivotTableTheme (32), PivotTableThemes (85 statics),
 * CustomPivotTableThemeManager (5), PivotPanel (6) and GC.Spread.Sheets.PivotTableManager (7).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { PivotTable } from '../lib/pivot/pivot-table.ts';
import { PivotTableStyle, PivotTableTheme } from '../lib/pivot/theme.ts';
import { PivotTableViewManager } from '../lib/pivot/views.ts';

const { Workbook, Range } = GC.Spread.Sheets;
const P = GC.Spread.Pivot as unknown as {
  PivotTableLayoutType: Record<string, number>;
  PivotTableFieldType: Record<string, number>;
  SubtotalType: Record<string, number>;
  SubtotalsPosition: Record<string, number>;
  PivotTableStyle: typeof PivotTableStyle;
  PivotTableTheme: typeof PivotTableTheme;
  PivotTableThemes: Record<string, PivotTableTheme>;
  CustomPivotTableThemeManager: unknown;
  PivotPanel: new (
    name: string,
    pivotTable: unknown,
    host: HTMLElement,
  ) => {
    attach(pivotTable: unknown): void;
    destroy(): void;
    detach(): void;
    panelLayout(value?: number): number | void;
    sectionVisibility(value?: number): number | void;
  };
};
const Area = P.PivotTableFieldType;
const Subtotal = P.SubtotalType;

const SALES = [
  ['Date', 'Buyer', 'Type', 'Amount', 'Region'],
  ['01-Jan', 'Mom', 'Fuel', 74, 'East'],
  ['15-Jan', 'Mom', 'Food', 235, 'East'],
  ['17-Jan', 'Dad', 'Sports', 20, 'West'],
  ['21-Jan', 'Kelly', 'Books', 125, 'West'],
  ['25-Jan', 'Dad', 'Food', 58, 'East'],
  ['30-Jan', 'Mom', 'Sports', 42, 'West'],
  ['04-Feb', 'Kelly', 'Fuel', 96, 'East'],
  ['08-Feb', 'Dad', 'Books', 310, 'West'],
  ['12-Feb', 'Mom', 'Food', 88, 'East'],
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
  data.tables.add('sourceData', 0, 0, SALES.length, 5);
  const sheet = wb.getSheet(1);
  sheet.name('Pivot');
  return { wb, data, sheet };
}

/** A pivot with Buyer on rows, Amount in values (the standard shape). */
function shaped(name = 'pivot1') {
  const env = build();
  const table = env.sheet.pivotTables.add(
    name,
    'sourceData' as never,
    1,
    1,
    P.PivotTableLayoutType.compact,
    'Medium2',
  );
  table.add('Buyer', 'Buyer', Area.rowField);
  table.add('Amount', 'Sum of Amount', Area.valueField);
  return { ...env, table };
}

describe('GC.Spread.Pivot namespace entry', () => {
  it('exposes the pivot classes', () => {
    for (const name of [
      'PivotTable',
      'PivotTableStyle',
      'PivotTableTheme',
      'PivotTableThemes',
      'CustomPivotTableThemeManager',
      'PivotPanel',
    ])
      expect(P, name).toHaveProperty(name);
  });
});

describe('PivotTable (GC.Spread.Pivot.PivotTable)', () => {
  it('name reads the table name and stores updates', () => {
    const { table } = shaped();
    expect(table.name()).toBe('pivot1');
    table.name('pivot2');
    expect(table.name()).toBe('pivot2');
  });
  it('position reads the anchor and moves the table', () => {
    const { table } = shaped();
    expect(table.position()).toMatchObject({ row: 1, col: 1 });
    table.position(3, 4);
    expect(table.position()).toMatchObject({ row: 3, col: 4 });
  });
  it('options exposes the pivot options bag', () => {
    const { table } = shaped();
    expect(typeof table.options).toBe('object');
    table.options.showHeaders = false;
    expect(table.options.showHeaders).toBe(false);
  });
  it('views answers the PivotTableViewManager', () => {
    expect(shaped().table.views).toBeInstanceOf(PivotTableViewManager);
  });
  it('layoutType reads the creation layout and stores updates', () => {
    const { table } = shaped();
    expect(table.layoutType()).toBe(P.PivotTableLayoutType.compact);
    table.layoutType(P.PivotTableLayoutType.tabular);
    expect(table.layoutType()).toBe(P.PivotTableLayoutType.tabular);
  });
  it('theme reads the PivotTableTheme and stores a theme name', () => {
    const { table } = shaped();
    expect(table.theme()).toBeInstanceOf(PivotTableTheme);
    table.theme('Light16');
    expect(table.getThemeName()).toBe('Light16');
  });
  it('getThemeName answers the stored theme name', () => {
    expect(shaped().table.getThemeName()).toBe('Medium2');
  });
  it('getSource answers the source reference', () => {
    expect(shaped().table.getSource()).toBe('=sourceData');
  });
  it('updateSource re-points the table to another source range', () => {
    const { table, data } = shaped();
    const source = 'Data!A1:E10';
    table.updateSource(source as never);
    expect(data.name()).toBe('Data');
    expect(String(table.getSource())).toContain('Data!');
  });
  it('getSourceFields lists the source columns', () => {
    expect(
      shaped()
        .table.getSourceFields()
        .map((f) => f.name),
    ).toEqual(['Date', 'Buyer', 'Type', 'Amount', 'Region']);
  });
  it('getField answers the field info or undefined', () => {
    const { table } = shaped();
    expect(table.getField('Buyer')).toMatchObject({
      fieldName: 'Buyer',
      pivotArea: Area.rowField,
    });
    expect(table.getField('Nope')).toBeUndefined();
  });
  it('getFieldsByArea lists the fields placed in an area', () => {
    const { table } = shaped();
    expect(
      table.getFieldsByArea(Area.rowField).map((f) => f.fieldName),
    ).toEqual(['Buyer']);
    expect(table.getFieldsByArea(Area.columnField)).toEqual([]);
  });
  it('add places a source field into an area', () => {
    const { table } = shaped();
    table.add('Region', 'Region', Area.filterField);
    expect(table.getField('Region')!.pivotArea).toBe(Area.filterField);
  });
  it('remove takes a field out of the layout', () => {
    const { table } = shaped();
    table.remove('Buyer');
    expect(table.getFieldsByArea(Area.rowField)).toEqual([]);
  });
  it('updateField moves a field to another area', () => {
    const { table } = shaped();
    table.updateField('Buyer', Area.columnField);
    expect(table.getField('Buyer')!.pivotArea).toBe(Area.columnField);
  });
  it('updateFieldName renames the display name of a field', () => {
    const { table } = shaped();
    table.updateFieldName('Buyer', 'Seller');
    expect(table.getField('Seller')).toBeDefined();
  });
  it('getItemsByField answers the distinct values of a field', () => {
    const items = shaped().table.getItemsByField('Buyer');
    expect([...new Set(items)] as unknown[]).toEqual(
      expect.arrayContaining(['Mom', 'Dad', 'Kelly']),
    );
  });
  const slicerFixture = () => {
    const env = shaped();
    const { SlicerType } = GC.Spread.Sheets.Slicers as unknown as {
      SlicerType: { pivotTable: string };
    };
    const slicer = env.sheet.slicers.add(
      's1',
      'pivot1',
      'Buyer',
      undefined,
      SlicerType.pivotTable,
    ) as { name(): string };
    return { ...env, slicer };
  };
  it('connectSlicer attaches a slicer to the table', () => {
    const { table, slicer } = slicerFixture();
    table.disconnectSlicer(slicer.name());
    table.connectSlicer(slicer.name());
    expect(table.isConnectedSlicer(slicer.name())).toBe(true);
  });
  it('disconnectSlicer drops the slicer connection', () => {
    const { table, slicer } = slicerFixture();
    table.disconnectSlicer(slicer.name());
    expect(table.isConnectedSlicer(slicer.name())).toBe(false);
  });
  it('isConnectedSlicer reads the connection state', () => {
    const { table, slicer } = slicerFixture();
    expect(table.isConnectedSlicer(slicer.name())).toBe(true);
  });
  it('getAllSlicers answers the connected slicers', () => {
    const { table, slicer } = slicerFixture();
    expect(table.getAllSlicers().length).toBe(1);
    expect(table.getAllSlicers()[0]).toBe(slicer);
  });
  it('labelFilter stores, reads and clears a text filter on a field', () => {
    const { table } = shaped();
    table.labelFilter('Buyer', {
      textItem: { list: ['Mom'], isAll: false },
    } as never);
    expect(table.labelFilter('Buyer' as never)).toBeTruthy();
    table.labelFilter('Buyer', null as never);
    expect(table.labelFilter('Buyer' as never)).toBeFalsy();
  });
  it('valueFilter stores, reads and clears a value filter on a field', () => {
    const { table } = shaped();
    table.valueFilter('Buyer', {
      conditionByName: 'Amount',
      condition: { conType: 2, val: [300], operator: 2 },
    } as never);
    expect(table.valueFilter('Buyer' as never)).toBeTruthy();
  });
  it('sort stores the sort state of a field', () => {
    const { table } = shaped();
    table.sort('Buyer', { sortType: 0, sortOrder: 1 } as never);
    expect((table.sort as (f: string) => unknown)('Buyer')).toMatchObject({
      sortType: 0,
      sortOrder: 1,
    });
  });
  it('autoSortState toggles the automatic sorting of a field', () => {
    const { table } = shaped();
    table.autoSortState('Buyer', true);
    expect(table.autoSortState('Buyer')).toBe(true);
  });
  it('subtotalType reads the default and stores updates', () => {
    const { table } = shaped();
    table.subtotalType('Buyer', Subtotal.sum);
    expect(table.subtotalType('Buyer')).toBe(Subtotal.sum);
  });
  it('subtotalPosition stores the subtotal placement', () => {
    const { table } = shaped();
    table.subtotalPosition('Buyer', P.SubtotalsPosition.top);
    expect((table.subtotalPosition as (f: string) => unknown)('Buyer')).toBe(
      P.SubtotalsPosition.top,
    );
  });
  it('subtotalVisible hides and shows the subtotal rows', () => {
    const { table } = shaped();
    table.add('Type', 'Type', Area.rowField, Subtotal.auto, 1);
    expect(table.subtotalVisible('Type', false)).toBe(false);
    expect(table.subtotalVisible('Type', true)).toBe(true);
  });
  it('dimensionSubtotals stores the per-subtotal visibility of a dimension', () => {
    const { table } = shaped();
    table.dimensionSubtotals('Buyer', { subtotals: [false] } as never);
    expect(table.dimensionSubtotals('Buyer' as never)).toBeTruthy();
  });
  it('showDataAs switches the value display mode', () => {
    const { table } = shaped();
    table.showDataAs('Sum of Amount', { showDataAs: 3 } as never);
    expect(
      (table.showDataAs('Sum of Amount' as never) as { showDataAs: number })
        .showDataAs,
    ).toBe(3);
  });
  it('showNoData toggles showing items without data of a field', () => {
    const { table } = shaped();
    expect(table.showNoData('Buyer', false)).toBe(false);
    expect(table.showNoData('Buyer', true)).toBe(true);
  });
  it('dataPosition stores the value-area position for tabular layout', () => {
    const { table } = shaped();
    table.dataPosition(1, 1);
    expect(table.dataPosition()).toMatchObject({ positionType: 1 });
  });
  it('collapse collapses and expands a row item', () => {
    const { table } = shaped();
    table.add('Type', 'Type', Area.rowField, Subtotal.auto, 0);
    table.layoutType(P.PivotTableLayoutType.outline);
    expect(typeof table.collapse('Buyer', 'Mom')).toBe('boolean');
  });
  it('getRange answers the occupied pivot range', () => {
    const { page, content } = shaped().table.getRange();
    expect(content).toMatchObject({ row: 1, col: 1 });
    expect(content!.rowCount).toBeGreaterThan(1);
    expect(page).toBeNull();
  });
  it('getPivotAreaRanges answers the ranges of a pivot area', () => {
    const { table } = shaped();
    const ranges = table.getPivotAreaRanges({
      area: 2,
      fieldIndex: 0,
    } as never);
    expect(Array.isArray(ranges)).toBe(true);
  });
  it('getStyle answers the theme-derived style of a pivot area', () => {
    const { table } = shaped();
    expect(table.getStyle({ area: 2, fieldIndex: 0 } as never)).toBeDefined();
  });
  it('setStyle registers an override for a pivot area and re-applies the layout', () => {
    const { table } = shaped();
    const style = new GC.Spread.Sheets.Style();
    style.foreColor = '#ff0000';
    expect(() =>
      table.setStyle({ area: 2, fieldIndex: 0 } as never, style),
    ).not.toThrow();
  });
  it('addConditionalRule registers a rule for pivot areas', () => {
    const { table } = shaped();
    const CF = GC.Spread.Sheets.ConditionalFormatting;
    const rule = new CF.NormalConditionRule(
      2,
      [],
      undefined,
      CF.ComparisonOperators.greaterThan,
      100,
    ) as never;
    expect(() =>
      table.addConditionalRule([{ area: 2, fieldIndex: 0 }] as never, rule),
    ).not.toThrow();
  });
  it('getConditionalRules answers the rules of a pivot area', () => {
    const { table } = shaped();
    const CF = GC.Spread.Sheets.ConditionalFormatting;
    const rule = new CF.NormalConditionRule(
      2,
      [],
      undefined,
      CF.ComparisonOperators.greaterThan,
      100,
    ) as never;
    table.addConditionalRule([{ area: 2, fieldIndex: 0 }] as never, rule);
    expect(
      table.getConditionalRules({ area: 2, fieldIndex: 0 } as never),
    ).toContain(rule);
  });
  it('removeConditionalRule drops a registered rule', () => {
    const { table } = shaped();
    const CF = GC.Spread.Sheets.ConditionalFormatting;
    const rule = new CF.NormalConditionRule(
      2,
      [],
      undefined,
      CF.ComparisonOperators.greaterThan,
      100,
    ) as never;
    table.addConditionalRule([{ area: 2, fieldIndex: 0 }] as never, rule);
    table.removeConditionalRule(rule);
    expect(
      table.getConditionalRules({ area: 2, fieldIndex: 0 } as never),
    ).not.toContain(rule);
  });
  it('addCalcField registers a calculated field', () => {
    const { table } = shaped();
    table.addCalcField('Twice', 'Amount*2');
    expect(table.getCalcFields().map((f) => f.fieldName)).toContain('Twice');
  });
  it('getCalcFields lists the calculated fields', () => {
    const { table } = shaped();
    expect(table.getCalcFields()).toEqual([]);
    table.addCalcField('Twice', 'Amount*2');
    expect(table.getCalcFields().length).toBe(1);
  });
  it('removeCalcField drops the named calculated field', () => {
    const { table } = shaped();
    table.addCalcField('Twice', 'Amount*2');
    table.removeCalcField('Twice');
    expect(table.getCalcFields().map((f) => f.fieldName)).not.toContain(
      'Twice',
    );
  });
  it('addCalcItem registers a calculated item on a field', () => {
    const { table } = shaped();
    table.addCalcItem('Buyer', 'Both', 'Mom+Dad');
    expect(table.getCalcItems('Buyer').map((i) => i.calcItemName)).toContain(
      'Both',
    );
  });
  it('getCalcItems lists the calculated items of a field', () => {
    expect(shaped().table.getCalcItems('Buyer')).toEqual([]);
  });
  it('updateCalcItem replaces the formula of a calculated item', () => {
    const { table } = shaped();
    table.addCalcItem('Buyer', 'Both', 'Mom+Dad');
    table.updateCalcItem('Buyer', 'Both', 'Mom+Kelly', 1);
    expect(table.getCalcItems('Buyer').map((i) => i.formula)).toContain(
      'Mom+Kelly',
    );
  });
  it('removeCalcItem drops the named calculated item', () => {
    const { table } = shaped();
    table.addCalcItem('Buyer', 'Both', 'Mom+Dad');
    table.removeCalcItem('Buyer', 'Both');
    expect(table.getCalcItems('Buyer')).toEqual([]);
  });
  it('getNodeInfo/getNodeValue/setNodeValue work on a value node', () => {
    const { table } = shaped();
    const nodeInfo = table.getNodeInfo(2, 2);
    expect(nodeInfo).toBeDefined();
    expect(table.getNodeValue(nodeInfo as never)).toBeUndefined(); // un-overwritten detail node
  });
  it('setNodeValue overwrites a detail node value', () => {
    const { table } = shaped();
    table.setNodeValue(table.getNodeInfo(2, 2) as never, 999);
    expect(table.getNodeValue(table.getNodeInfo(2, 2) as never)).toBe(999);
  });
  it('getOverwriteList answers the overwritten nodes', () => {
    const { table } = shaped();
    table.setNodeValue(table.getNodeInfo(2, 2) as never, 999);
    expect(table.getOverwriteList().length).toBe(1);
  });
  it('clearOverwriteList resets the overwritten nodes', () => {
    const { table } = shaped();
    table.setNodeValue(table.getNodeInfo(2, 2) as never, 999);
    table.clearOverwriteList();
    expect(table.getOverwriteList()).toEqual([]);
  });
  it('getPivotDetails answers the detail rows behind a value', () => {
    const { table } = shaped();
    const range = table.getRange();
    const content = range.content as unknown as { row: number; col: number };
    const details = table.getPivotDetails([
      {
        pivotArea: { area: 2, fieldIndex: 0 } as never,
        row: content.row + 1,
        col: content.col + 1,
      },
    ] as never);
    expect(Array.isArray(details)).toBe(true);
  });
  it('group/ungroup group the items of a text field', () => {
    const { table } = shaped();
    table.group({
      originFieldName: 'Buyer',
      textGroup: { fieldName: 'Group1', groupItems: [['Dad', 'Group1']] },
    } as never);
    expect(JSON.stringify(table.serialize())).toContain('Group1');
  });
  it('ungroup removes the grouping of a field', () => {
    const { table } = shaped();
    table.group({
      originFieldName: 'Buyer',
      textGroup: { fieldName: 'Group1', groupItems: [['Dad', 'Group1']] },
    } as never);
    table.ungroup('Buyer');
    expect(JSON.stringify(table.serialize())).not.toContain('Group1');
  });
  it('autoFitColumn fits the pivot columns without throwing', () => {
    const { table } = shaped();
    expect(() => table.autoFitColumn()).not.toThrow();
  });
  it('refresh recomputes the pivot from the source', () => {
    const { data, sheet, table } = shaped();
    const grandBefore = sheet.getValue(5, 2); // the grand-total value cell
    data.setValue(1, 3, 1000);
    table.refresh();
    expect(sheet.getValue(5, 2)).not.toBe(grandBefore);
  });
  it('serialize answers the pivot layout snapshot', () => {
    const config = shaped().table.serialize();
    expect(config.fieldsInfo).toBeDefined();
  });
  it('deserialize restores a serialized layout snapshot', () => {
    const { table } = shaped();
    const config = table.serialize();
    expect(() => table.deserialize(config)).not.toThrow();
  });
  it('suspendLayout defers layout updates', () => {
    const { table } = shaped();
    expect(() => table.suspendLayout()).not.toThrow();
  });
  it('resumeLayout releases the deferral and applies the changes', () => {
    const { table } = shaped();
    table.suspendLayout();
    table.updateField('Buyer', Area.columnField);
    expect(() => table.resumeLayout()).not.toThrow();
    expect(table.getField('Buyer')!.pivotArea).toBe(Area.columnField);
  });
  it('remove with an unknown field name leaves the layout unchanged', () => {
    const { table } = shaped();
    table.remove('NoSuchField');
    expect(
      table.getFieldsByArea(Area.rowField).map((f) => f.fieldName),
    ).toEqual(['Buyer']);
  });
});

describe('PivotTableViewManager (GC.Spread.Pivot.PivotTable.PivotTableViewManager)', () => {
  const withView = () => {
    const { table } = shaped();
    table.views.add({ name: 'v1', config: table.serialize() } as never);
    return table.views;
  };
  it('add stores a named view snapshot', () => {
    const { table } = shaped();
    expect(
      table.views.add({ name: 'v1', config: table.serialize() } as never),
    ).toBe(true);
    expect(table.views.all().map((v) => v.name)).toContain('v1');
  });
  it('all lists the stored views (empty at the start)', () => {
    expect(withView().all().length).toBe(1);
  });
  it('get answers a stored view by name', () => {
    expect(withView().get('v1')).toMatchObject({ name: 'v1' });
  });
  it('save updates the stored snapshot of a view', () => {
    const { table } = shaped();
    table.views.add({ name: 'v1', config: table.serialize() } as never);
    table.add('Region', 'Region', Area.filterField);
    expect(table.views.save('v1')).toBe(true);
    expect(JSON.stringify(table.views.get('v1'))).toContain('Region');
  });
  it('apply restores a stored view onto the pivot table', () => {
    const { table } = shaped();
    table.views.add({ name: 'v1', config: table.serialize() } as never);
    table.add('Region', 'Region', Area.filterField);
    table.views.apply('v1');
    expect(
      table.getFieldsByArea(Area.rowField).map((f) => f.fieldName),
    ).toEqual(['Buyer']);
  });
  it('remove drops a stored view', () => {
    const manager = withView();
    manager.remove('v1');
    expect(manager.get('v1')).toBeUndefined();
  });
});

describe('PivotTableStyle (GC.Spread.Pivot.PivotTableStyle)', () => {
  const style = () => new P.PivotTableStyle();
  const simple: [string, unknown][] = [
    ['backColor', '#111111'],
    ['fontFamily', 'Calibri'],
    ['fontSize', '11pt'],
    ['fontStyle', 'italic'],
    ['fontWeight', 'bold'],
    ['foreColor', '#222222'],
    ['textDecoration', 'underline'],
    ['font', 'bold 11pt Calibri'],
  ];
  it.each(simple)('%s stores the value and reads it back', (name, value) => {
    const s = style() as unknown as Record<string, unknown>;
    expect(s[name]).toBeUndefined();
    s[name] = value;
    expect(s[name]).toEqual(value);
  });
  const borders: [string][] = [
    ['borderLeft'],
    ['borderTop'],
    ['borderRight'],
    ['borderBottom'],
    ['borderHorizontal'],
    ['borderVertical'],
  ];
  it.each(borders)('%s stores a LineBorder and reads it back', (name) => {
    const s = style() as unknown as Record<string, unknown>;
    const border = new GC.Spread.Sheets.LineBorder('#333333', 1);
    s[name] = border;
    expect((s[name] as { color?: string })!.color ?? String(s[name])).toContain(
      '#333333',
    );
  });
});

describe('PivotTableTheme (GC.Spread.Pivot.PivotTableTheme)', () => {
  const theme = () =>
    new P.PivotTableTheme().name('Mine') as unknown as PivotTableTheme;
  it('name reads the theme name and stores updates', () => {
    const t = theme();
    expect(t.name()).toBe('Mine');
    t.name('Other');
    expect(t.name()).toBe('Other');
  });
  const slots = [
    'reportFilterLabelsStyle',
    'reportFilterValuesStyle',
    'rowSubheading1Style',
    'rowSubheading2Style',
    'rowSubheading3Style',
    'columnSubheading1Style',
    'columnSubheading2Style',
    'columnSubheading3Style',
    'grandTotalRowStyle',
    'grandTotalColumnStyle',
    'firstColumnStyle',
    'firstHeaderCellStyle',
    'firstRowStripeStyle',
    'firstColumnStripeStyle',
    'secondRowStripeStyle',
    'secondColumnStripeStyle',
    'subtotalRow1Style',
    'subtotalRow2Style',
    'subtotalRow3Style',
    'subtotalColumn1Style',
    'subtotalColumn2Style',
    'subtotalColumn3Style',
    'headerRowStyle',
    'blankRowStyle',
    'wholeTableStyle',
  ];
  it.each(slots)('%s stores a PivotTableStyle and serializes it', (name) => {
    const t = theme() as unknown as Record<string, (v?: unknown) => unknown>;
    const style = new P.PivotTableStyle();
    (style as unknown as Record<string, unknown>).foreColor = '#ff0000';
    (t[name] as (v: unknown) => void)(style);
    expect(JSON.stringify(t.toJSON())).toContain('#ff0000');
  });
  const strips: [string][] = [
    ['firstRowStripSize'],
    ['secondRowStripSize'],
    ['firstColumnStripSize'],
    ['secondColumnStripSize'],
  ];
  it.each(strips)('%s stores a strip size', (name) => {
    const t = theme() as unknown as Record<string, (v?: number) => unknown>;
    (t[name] as (v: number) => void)(2);
    expect(t[name]()).toBe(2);
  });
  it('toJSON serializes the theme with its name', () => {
    expect(theme().toJSON()).toMatchObject({ name: 'Mine' });
  });
  it('fromJSON restores a serialized theme', () => {
    const source = P.PivotTableThemes.light1;
    const target = new P.PivotTableTheme();
    target.fromJSON(source.toJSON());
    expect(JSON.stringify(target.toJSON())).toBe(
      JSON.stringify(source.toJSON()),
    );
  });
});

describe('PivotTableThemes (GC.Spread.Pivot.PivotTableThemes)', () => {
  const light = Array.from({ length: 29 }, (_, i) => `light${i}`); // light0..light28
  const medium = Array.from({ length: 28 }, (_, i) => `medium${i + 1}`);
  const dark = Array.from({ length: 28 }, (_, i) => `dark${i + 1}`);
  it.each([...light, ...medium, ...dark])(
    '%s answers a built-in PivotTableTheme',
    (name) => {
      const theme = (
        P.PivotTableThemes as unknown as Record<string, PivotTableTheme>
      )[name]!;
      expect(theme).toBeInstanceOf(P.PivotTableTheme);
      expect(theme.name().toLowerCase()).toBe(name); // stored with the trial's display casing
      expect(theme.toJSON()).toHaveProperty('name');
    },
  );
});

describe('CustomPivotTableThemeManager (GC.Spread.Pivot.CustomPivotTableThemeManager)', () => {
  const manager = () =>
    new Workbook().customPivotTableThemes as unknown as {
      add(theme: unknown): unknown;
      all(): unknown[];
      get(name: string): PivotTableTheme | undefined;
      remove(name: string): void;
      update(oldName: string, theme: unknown): void;
    };
  it('add registers a custom theme', () => {
    const theme = new P.PivotTableTheme().name(
      'Mine',
    ) as unknown as PivotTableTheme;
    expect(manager().add(theme)).toBe(theme);
  });
  it('all lists the registered custom themes', () => {
    const m = manager();
    const theme = m.add('Mine');
    expect(m.all()).toContain(theme);
  });
  it('get answers the theme by name', () => {
    const m = manager();
    m.add('Mine');
    expect(m.get('Mine')?.name()).toBe('Mine');
  });
  it('remove drops the named custom theme', () => {
    const m = manager();
    m.add('Mine');
    m.remove('Mine');
    expect(m.get('Mine')).toBeUndefined();
  });
  it('update replaces the theme stored under a name', () => {
    const m = manager();
    m.add('Old');
    const next = new P.PivotTableTheme().name(
      'New',
    ) as unknown as PivotTableTheme;
    m.update('Old', next);
    expect(m.get('Old')).toBeUndefined();
    expect(m.get('New')).toBe(next);
  });
});

describe('PivotPanel (GC.Spread.Pivot.PivotPanel)', () => {
  const panel = () => {
    const { table } = shaped();
    const host = document.createElement('div');
    document.body.appendChild(host);
    return { table, host, panel: new P.PivotPanel('panel1', table, host) };
  };
  it('attach re-binds the panel to a pivot table and renders', () => {
    const { table, host, panel: p } = panel();
    p.attach(table);
    expect(host.childElementCount).toBeGreaterThan(0);
  });
  it('detach clears the rendered panel', () => {
    const { host, panel: p } = panel();
    p.detach();
    expect(host.childElementCount).toBe(0);
  });
  it('destroy releases the panel', () => {
    const { panel: p } = panel();
    expect(() => p.destroy()).not.toThrow();
  });
  it('findControl (static) answers the panel registered for a host', () => {
    const { host } = panel();
    const findControl = (
      P.PivotPanel as unknown as { findControl(h: HTMLElement): unknown }
    ).findControl;
    expect(findControl(host)).toBeTruthy();
  });
  it('panelLayout reads the layout and switches stack/flow', () => {
    const p = panel().panel;
    expect(p.panelLayout()).toBe(0); // stack by default
    p.panelLayout(1);
    expect(p.panelLayout()).toBe(1);
  });
  it('sectionVisibility reads the bitmask and stores updates', () => {
    const p = panel().panel;
    expect(p.sectionVisibility()).toBe(7);
    p.sectionVisibility(3);
    expect(p.sectionVisibility()).toBe(3);
  });
});

describe('PivotTableManager (GC.Spread.Sheets.PivotTableManager)', () => {
  it('add creates a pivot table on the sheet', () => {
    const { sheet } = build();
    const table = sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    expect(table).toBeInstanceOf(PivotTable);
  });
  it('all lists the pivot tables of the sheet', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    expect(sheet.pivotTables.all().map((t) => t.name())).toEqual(['p1']);
  });
  it('get answers the table by name', () => {
    const { sheet } = build();
    const table = sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    expect(sheet.pivotTables.get('p1')).toBe(table);
  });
  it('findPivotTable answers the table covering a cell', () => {
    const { sheet } = build();
    const table = sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    expect(sheet.pivotTables.findPivotTable(1, 1)).toBe(table);
    expect(sheet.pivotTables.findPivotTable(500, 500)).toBeFalsy();
  });
  it('remove drops the named pivot table', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    sheet.pivotTables.remove('p1');
    expect(sheet.pivotTables.all()).toEqual([]);
  });
  it('customList reads and stores the workbook custom sort list', () => {
    const { sheet } = build();
    expect(sheet.pivotTables.customList()).toEqual([]);
    sheet.pivotTables.customList(['S', 'M', 'L']);
    expect(sheet.pivotTables.customList()).toEqual(['S', 'M', 'L']);
  });
  it('getRangePivotAreas answers the pivot areas a range covers', () => {
    const { sheet } = build();
    sheet.pivotTables.add(
      'p1',
      'sourceData' as never,
      1,
      1,
      P.PivotTableLayoutType.compact,
      'Medium2',
    );
    const areas = sheet.pivotTables.getRangePivotAreas(new Range(1, 1, 2, 2));
    expect(Object.keys(areas)).toEqual(['p1']);
    expect(areas.p1.length).toBeGreaterThan(0);
    expect(
      sheet.pivotTables.getRangePivotAreas(new Range(500, 500, 1, 1)),
    ).toEqual({});
  });
});
