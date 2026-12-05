// @vitest-environment jsdom
/**
 * TASK 101 (4): GC.Spread.Sheets.Tables — one unit test per member declared in
 * the public contract (Table 44, TableColumn 9, TableManager 10, TableStyle 14,
 * TableTheme 20, TableThemes 84 statics, CustomTableThemeManager 5); the
 * stubs.json entries were burned down (the concrete theme manager now owns its
 * `all`/`get`/`update` instead of inheriting the base copies).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  CustomTableThemeManager,
  Table,
  TableStyle,
  TableTheme,
  TableThemes,
  TableColumn,
} from '../lib/features/tables.ts';
import { Style } from '../lib/primitives.ts';
import type { Worksheet } from '../lib/model.ts';

const SS = GC.Spread.Sheets;

let sheet: Worksheet;
beforeEach(() => {
  const workbook = new SS.Workbook();
  workbook.setSheetCount(1);
  sheet = workbook.getActiveSheet() as Worksheet;
});
const table = () => sheet.tables.add('Table1', 1, 0, 3, 2);

describe('Table (declared members)', () => {
  const toggles: [string, boolean][] = [
    ['showHeader', true],
    ['showFooter', false],
    ['useFooterDropDownList', false],
    ['showResizeHandle', false],
    ['bandRows', true],
    ['bandColumns', false],
    ['highlightFirstColumn', false],
    ['highlightLastColumn', false],
    ['allowAutoExpand', true],
    ['autoGenerateColumns', true],
    ['expandBoundRows', false],
  ];
  for (const [option, initial] of toggles) {
    it(`${option}(): trial default ${initial}, settable and chainable`, () => {
      const t = table();
      const accessor = (
        t as unknown as Record<string, (value?: boolean) => unknown>
      )[option];
      expect(accessor.call(t)).toBe(initial);
      expect(accessor.call(t, !initial)).toBe(t);
      expect(accessor.call(t)).toBe(!initial);
    });
  }
  it('name(): reports the table name, renames and rejects invalid names', () => {
    const t = table();
    expect(t.name()).toBe('Table1');
    expect(t.name('Renamed')).toBe(t);
    expect(t.name()).toBe('Renamed');
    expect(() => t.name('1bad')).toThrow('The table name is not valid.');
  });
  it('range(): the full table range (the add() rectangle includes the header row)', () => {
    expect(table().range()).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 3,
      colCount: 2,
    });
  });
  it('dataRange(): the data rows below the header', () => {
    expect(table().dataRange()).toMatchObject({
      row: 2,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
  });
  it('headerIndex(): the header row while the header is shown', () => {
    expect(table().headerIndex()).toBe(1);
  });
  it('footerIndex(): -1 without a footer, the row right of the data with one', () => {
    const t = table();
    expect(t.footerIndex()).toBe(-1);
    t.showFooter(true);
    expect(t.footerIndex()).toBe(4);
  });
  it('bindingPath(): empty until bound', () => {
    const t = table();
    expect(t.bindingPath()).toBe('');
    expect(t.bindingPath('items')).toBe(t);
    expect(t.bindingPath()).toBe('items');
  });
  it('style(): accepts a built-in theme name and chains', () => {
    const t = table();
    expect(t.style('light16')).toBe(t);
  });
  it('getStyleName(): the applied theme name (the trial reports it lower-cased)', () => {
    const t = table();
    t.style('light16');
    expect(t.getStyleName()).toBe('light16');
  });
  it('filterButtonVisible(): per-column reads and a whole-table boolean write', () => {
    const t = table();
    expect(t.filterButtonVisible(0)).toBe(true);
    t.filterButtonVisible(0, false);
    expect(t.filterButtonVisible(0)).toBe(false);
    expect(t.filterButtonVisible(true)).toBe(t);
    expect(t.filterButtonVisible(0)).toBe(true);
  });
  it('rowFilter(): the table HideRowFilter', () => {
    expect(table().rowFilter()).toBeInstanceOf(SS.Filter.HideRowFilter);
  });
  it('getColumnName(): the header name of a table column', () => {
    const t = table();
    expect(typeof t.getColumnName(0)).toBe('string');
  });
  it('setColumnName(): renames the column and chains', () => {
    const t = table();
    expect(t.setColumnName(0, 'Price')).toBe(t);
    expect(t.getColumnName(0)).toBe('Price');
  });
  it('getColumnDataField(): the binding field of a column', () => {
    const t = table();
    expect(t.getColumnDataField(0)).toBeDefined();
  });
  it('setColumnDataField(): sets the binding field and chains', () => {
    const t = table();
    expect(t.setColumnDataField(0, 'price')).toBe(t);
    expect(t.getColumnDataField(0)).toBe('price');
  });
  it('getColumnFormula(): empty while no formula is set', () => {
    expect(table().getColumnFormula(0)).toBe('');
  });
  it('setColumnFormula(): stores the footer formula and chains', () => {
    const t = table();
    expect(t.setColumnFormula(0, '=SUM([@Price])')).toBe(t);
    expect(t.getColumnFormula(0)).toBe('SUM([@Price])'); // stored without the leading `=`
  });
  it('setColumnDataFormula(): writes a per-column data formula, null clears it', () => {
    const t = table();
    expect(t.setColumnDataFormula(0, '=2*[@Price]')).toBe(t);
    t.writeDataFormulas();
    expect(String(sheet.getFormula(t.dataRange().row, 0))).toContain('2');
    expect(t.setColumnDataFormula(0, null)).toBe(t);
    expect(() => t.writeDataFormulas()).not.toThrow();
  });
  it('getColumnValue(): null until a footer value object is stored', () => {
    expect(table().getColumnValue(0)).toBeNull();
  });
  it('setColumnValue(): stores a plain footer value object and chains', () => {
    const t = table();
    expect(t.setColumnValue(0, { sum: 7 })).toBe(t);
    expect(t.getColumnValue(0)).toEqual({ sum: 7 });
  });
  it('columnLayoutStyle(): {} per column until written', () => {
    const t = table();
    expect(t.columnLayoutStyle(0)).toEqual({});
    expect(t.columnLayoutStyle(0, { bindTo: 'price' })).toBe(t);
    expect(t.columnLayoutStyle(0)).toMatchObject({ bindTo: 'price' });
  });
  it('layoutStyle(): the column-indexed layout record', () => {
    const t = table();
    expect(t.layoutStyle()).toEqual({});
    t.columnLayoutStyle(1, { bindTo: 'b' });
    expect(t.layoutStyle()).toEqual({ 1: { bindTo: 'b' } });
    expect(t.layoutStyle({ 2: { bindTo: 'c' } })).toBe(t);
    expect(t.columnLayoutStyle(2)).toMatchObject({ bindTo: 'c' });
  });
  it('bind(): binds a record source and a binding path', () => {
    const t = table();
    const data = [{ price: 2 }, { price: 3 }];
    expect(t.bind([new TableColumn(1, 'price', 'Price')], 'items', data)).toBe(
      t,
    );
  });
  it('getBindingSource(): the bound source, null while unbound', () => {
    const t = table();
    expect(t.getBindingSource()).toBeNull();
    t.bind([new TableColumn(1, 'price', 'Price')], undefined, [{ price: 2 }]);
    expect(t.getBindingSource()).not.toBeNull();
  });
  it('bindColumns(): replaces the column set', () => {
    const t = table();
    t.bindColumns([new TableColumn(1, 'a', 'A'), new TableColumn(2, 'b', 'B')]);
    expect(t.getColumnName(0)).toBe('A');
    expect(t.getColumnName(1)).toBe('B');
  });
  it('adjustTableRangeForBind(): re-syncs the bound range without throwing', () => {
    const t = table();
    expect(t.adjustTableRangeForBind()).toBeUndefined();
  });
  it('insertColumns(): widens the table', () => {
    const t = table();
    t.insertColumns(0, 1);
    expect(t.dataRange().colCount).toBe(3);
  });
  it('deleteColumns(): shrinks the table', () => {
    const t = table();
    t.insertColumns(0, 1);
    t.deleteColumns(0, 1);
    expect(t.dataRange().colCount).toBe(2);
  });
  it('insertRows(): grows the data range', () => {
    const t = table();
    t.insertRows(1, 2);
    expect(t.dataRange().rowCount).toBe(4);
  });
  it('deleteRows(): shrinks the data range', () => {
    const t = table();
    t.insertRows(1, 2);
    t.deleteRows(1, 2);
    expect(t.dataRange().rowCount).toBe(2);
  });
  it('getDirtyRows(): no pending changes on a fresh table', () => {
    expect(table().getDirtyRows()).toEqual([]);
  });
  it('clearPendingChanges(): answers nothing', () => {
    expect(table().clearPendingChanges()).toBeUndefined();
  });
  it('isTableLayoutDirty(): false on a fresh table', () => {
    expect(table().isTableLayoutDirty()).toBe(false);
  });
  it('getSlicerData(): the shared slicer-data model', () => {
    const t = table();
    expect(typeof t.getSlicerData()).toBe('object');
    expect(t.getSlicerData()).toBe(t.getSlicerData());
  });
  it('writeHeaderValues()/writeFooterValues()/writeDataFormulas(): helpers answer nothing', () => {
    const t = table();
    expect(t.writeHeaderValues()).toBeUndefined();
    expect(t.writeFooterValues()).toBeUndefined();
    expect(t.writeDataFormulas()).toBeUndefined();
  });
});

describe('TableColumn (declared members)', () => {
  it('id(): the column id from the constructor, settable', () => {
    const c = new TableColumn(3);
    expect(c.id()).toBe(3);
    expect(c.id(4)).toBe(c);
    expect(c.id()).toBe(4);
  });
  it('dataField(): the bound field name', () => {
    const c = new TableColumn(1, 'price');
    expect(c.dataField()).toBe('price');
    c.dataField('cost');
    expect(c.dataField()).toBe('cost');
  });
  it('name(): the display name', () => {
    const c = new TableColumn(1, 'price', 'Price');
    expect(c.name()).toBe('Price');
  });
  it('formatter(): the format string', () => {
    const c = new TableColumn(1);
    expect(c.formatter()).toBeUndefined();
    c.formatter('0.00');
    expect(c.formatter()).toBe('0.00');
  });
  it('cellType(): the column cell type', () => {
    const c = new TableColumn(1);
    c.cellType(new SS.CellTypes.Text());
    expect(c.cellType()).toBeInstanceOf(SS.CellTypes.Text);
  });
  it('value(): the footer aggregate function', () => {
    const c = new TableColumn(1);
    const sum = () => 7;
    c.value(sum);
    expect(c.value()).toBe(sum);
  });
  it('headerStyle(): the header style name or Style', () => {
    const c = new TableColumn(1);
    c.headerStyle('bold 12px Arial');
    expect(c.headerStyle()).toBe('bold 12px Arial');
  });
  it('dataStyle(): the data-area style', () => {
    const c = new TableColumn(1);
    c.dataStyle(new Style());
    expect(c.dataStyle()).toBeInstanceOf(Style);
  });
  it('footerStyle(): the footer style', () => {
    const c = new TableColumn(1);
    c.footerStyle('gray');
    expect(c.footerStyle()).toBe('gray');
  });
});

describe('TableManager (declared members)', () => {
  it('add(): creates and registers a table', () => {
    const t = table();
    expect(t).toBeInstanceOf(Table);
    expect(sheet.tables.all()).toHaveLength(1);
  });
  it('addFromDataSource(): a bound table with the records written into the sheet', () => {
    const t = sheet.tables.addFromDataSource('Bound', 1, 0, [
      { price: 2 },
      { price: 3 },
    ]);
    expect(t.getBindingSource()).not.toBeNull();
    expect(sheet.getValue(2, 0)).toBe(2);
    expect(t.getColumnName(0)).toBe('price');
  });
  it('all(): the registered tables', () => {
    table();
    expect(sheet.tables.all().map((t) => t.name())).toEqual(['Table1']);
  });
  it('find(): the table covering a cell, null outside any table', () => {
    const t = table();
    expect(sheet.tables.find(1, 0)).toBe(t);
    expect(sheet.tables.find(99, 99)).toBeNull();
  });
  it('findByName(): case-insensitive lookup', () => {
    const t = table();
    expect(sheet.tables.findByName('table1')).toBe(t);
    expect(sheet.tables.findByName('nope')).toBeNull();
  });
  it('remove(): unregisters the table and its option bits control the cleanup', () => {
    table();
    sheet.setValue(1, 0, 'kept');
    expect(sheet.tables.remove('Table1', 1)).not.toBeNull(); // bit 1: keep the values
    expect(sheet.getValue(1, 0)).toBe('kept');
    expect(sheet.tables.all()).toEqual([]);
  });
  it('resize(): applies a new table rectangle through the resizing events', () => {
    const t = table();
    sheet.tables.resize(t, new SS.Range(0, 0, 5, 3));
    expect(t.range()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
  });
  it('move(): re-anchors the table at the new top-left (the header slot)', () => {
    const t = table();
    sheet.tables.move('Table1', 10, 4);
    expect(t.range()).toMatchObject({ row: 10, col: 4 });
  });
  it('convertFromDataTable()/convertToDataTable(): trial identity conversions (the Table itself)', () => {
    const t = table();
    expect(sheet.tables.convertFromDataTable(t)).toBe(t);
    expect(sheet.tables.convertToDataTable('Table1')).toBe(t);
  });
});

describe('TableStyle (declared members)', () => {
  const slots = [
    'backColor',
    'foreColor',
    'borderLeft',
    'borderTop',
    'borderRight',
    'borderBottom',
    'borderHorizontal',
    'borderVertical',
    'textDecoration',
  ] as const;
  for (const slot of slots) {
    it(`${slot}: own data slot, null when unset and storable`, () => {
      const style = new TableStyle();
      expect((style as Record<string, unknown>)[slot]).toBeNull();
      (style as Record<string, unknown>)[slot] = slot.startsWith('border')
        ? new SS.LineBorder('red', 1)
        : 'red';
      expect((style as Record<string, unknown>)[slot]).toBeDefined();
      expect(Object.hasOwn(style, slot)).toBe(true);
    });
  }
  it('font: prototype accessor backed by hidden storage (never an own key)', () => {
    const style = new TableStyle(undefined, undefined, 'bold 12px Arial');
    expect(style.font).toBe('bold 12px Arial');
    expect(Object.hasOwn(style, 'font')).toBe(false);
  });
  it('fontStyle: accessor, the trial never stores the constructor argument', () => {
    const style = new TableStyle(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      'italic',
    );
    expect(style.fontStyle).toBeNull();
    style.fontStyle = 'italic';
    expect(style.fontStyle).toBe('italic');
  });
  it('fontWeight: parsed out of the font shorthand', () => {
    expect(
      new TableStyle(undefined, undefined, 'bold 12px Arial').fontWeight,
    ).toBe('bold');
  });
  it('fontSize: parsed out of the font shorthand', () => {
    expect(
      new TableStyle(undefined, undefined, 'bold 12px Arial').fontSize,
    ).toBe('12px');
  });
  it('fontFamily: parsed out of the font shorthand', () => {
    expect(
      new TableStyle(undefined, undefined, 'bold 12px Arial').fontFamily,
    ).toBe('Arial');
  });
});

describe('TableTheme (declared members)', () => {
  const styleKeys = [
    'headerRowStyle',
    'footerRowStyle',
    'wholeTableStyle',
    'firstRowStripStyle',
    'secondRowStripStyle',
    'firstColumnStripStyle',
    'secondColumnStripStyle',
    'firstHeaderCellStyle',
    'lastHeaderCellStyle',
    'firstFooterCellStyle',
    'lastFooterCellStyle',
    'highlightFirstColumnStyle',
    'highlightLastColumnStyle',
  ] as const;
  for (const key of styleKeys) {
    it(`${key}(): unset until assigned; the assignment chains and reads back a Style`, () => {
      const theme = new TableTheme();
      const accessor = (
        theme as unknown as Record<string, (value?: unknown) => unknown>
      )[key];
      expect(accessor.call(theme)).toBeUndefined();
      expect(accessor.call(theme, { backColor: 'red' })).toBe(theme);
      expect(accessor.call(theme)).toBeInstanceOf(Style);
    });
  }
  for (const key of [
    'firstRowStripSize',
    'secondRowStripSize',
    'firstColumnStripSize',
    'secondColumnStripSize',
  ] as const) {
    it(`${key}(): the stripe size round-trips as a number`, () => {
      const theme = new TableTheme();
      const accessor = (
        theme as unknown as Record<string, (value?: number) => unknown>
      )[key];
      expect(accessor.call(theme)).toBeUndefined();
      accessor.call(theme, 2);
      expect(Number(accessor.call(theme))).toBe(2);
    });
  }
  it('name(): the theme name, empty until set', () => {
    const theme = new TableTheme();
    expect(theme.name()).toBe('');
    theme.name('mine');
    expect(theme.name()).toBe('mine');
  });
  it('toJSON(): serializes the assigned slots', () => {
    const theme = new TableTheme();
    theme.name('mine');
    (
      theme as unknown as Record<string, (value: unknown) => unknown>
    ).headerRowStyle({ backColor: 'red' });
    expect(theme.toJSON()).toMatchObject({
      name: 'mine',
      headerRowStyle: { backColor: 'red' },
    });
  });
  it('fromJSON(): reads a serialized theme back', () => {
    const theme = new TableTheme();
    theme.fromJSON({ name: 'mine', firstRowStripSize: 3 });
    expect(theme.name()).toBe('mine');
    expect(
      Number(
        (theme as unknown as Record<string, () => unknown>).firstRowStripSize(),
      ),
    ).toBe(3);
  });
});

describe('TableThemes (84 declared static themes)', () => {
  const names: string[] = [];
  for (let i = 1; i <= 21; i++) {
    names.push(`light${i}`);
    if (i <= 11) names.push(`dark${i}`);
    names.push(`medium${i}`);
  }
  for (let i = 22; i <= 28; i++) names.push(`medium${i}`);
  for (let i = 1; i <= 24; i++) names.push(`professional${i}`);
  expect(names).toHaveLength(84);
  for (const name of names) {
    it(`TableThemes.${name}: a built-in TableTheme under its trial name`, () => {
      const theme = (TableThemes as Record<string, TableTheme>)[name];
      expect(theme, name).toBeInstanceOf(TableTheme);
      expect(theme.name(), name).not.toBe('');
      expect(theme.toJSON().name, name).toBe(theme.name());
    });
  }
});

describe('CustomTableThemeManager (declared members)', () => {
  const manager = () =>
    new SS.Workbook().customTableThemes as unknown as CustomTableThemeManager;
  it('add(name): registers a new empty theme, duplicates answer undefined', () => {
    const m = manager();
    expect(m.add('my theme')!.name()).toBe('my theme');
    expect(m.add('my theme')).toBeUndefined();
  });
  it('all(): every registered theme', () => {
    const m = manager();
    m.add('a');
    m.add('b');
    expect(
      m
        .all()
        .map((t) => t.name())
        .sort(),
    ).toEqual(['a', 'b']);
  });
  it('get(): case-insensitive lookup', () => {
    const m = manager();
    m.add('Alpha');
    expect(m.get('alpha')?.name()).toBe('Alpha');
    expect(m.get('zz')).toBeUndefined();
  });
  it('remove(): drops a theme, unknown names do nothing', () => {
    const m = manager();
    m.add('a');
    m.remove('a');
    expect(m.all()).toEqual([]);
    expect(() => m.remove('nope')).not.toThrow();
  });
  it('update(old, newTheme): replaces the old entry and keys the new theme by its own name', () => {
    const m = manager();
    m.add('old');
    const replacement = new TableTheme();
    replacement.name('fresh');
    m.update('old', replacement);
    expect(m.get('old')).toBeUndefined();
    expect(m.get('fresh')?.name()).toBe('fresh');
  });
  it('the concrete manager owns its all/get/update members (no inherited fallback copies)', () => {
    for (const key of ['all', 'get', 'update'])
      expect(Object.hasOwn(CustomTableThemeManager.prototype, key), key).toBe(
        true,
      );
  });
});
