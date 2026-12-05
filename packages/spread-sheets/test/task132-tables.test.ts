/**
 * TASK 132 — tables bound to data (scenario 3). Expected values measured against the
 * official 19.2.5 trial through the public API on the designer-compare page
 * (`?side=official`, probe ids `t132-d*`/`t132-g5`); nothing was read from official sources.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;
const { TableColumn } = GC.Spread.Sheets.Tables;
const SheetArea = GC.Spread.Sheets.SheetArea;
type Sheet = ReturnType<InstanceType<typeof Workbook>['getActiveSheet']>;
const columnNames = (table: { toJSON(): unknown }): string[] =>
  ((table.toJSON() as { columns?: { name?: string }[] }).columns ?? []).map(
    (c) => String(c.name),
  );

describe('tables.addFromDataSource (t132-d1/d2/d8)', () => {
  let sheet: Sheet;
  let data: { id: number; n: string }[];
  beforeEach(() => {
    sheet = new Workbook().getActiveSheet();
    data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
  });

  it('binds the records, materializes nothing into the cell store', () => {
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    expect([
      table.dataRange().row,
      table.dataRange().col,
      table.dataRange().rowCount,
      table.dataRange().colCount,
    ]).toEqual([2, 1, 3, 2]);
    // Header cells read virtual through the binding (trial values).
    expect([1, 2].map((c) => sheet.getValue(1, c))).toEqual(['id', 'n']);
    expect(
      [2, 3, 4].map((r) => [1, 2].map((c) => sheet.getValue(r, c))),
    ).toEqual([
      [1, 'B'],
      [2, 'A'],
      [3, 'C'],
    ]);
    expect(table.getBindingSource()).toBe(data);
    expect(table.autoGenerateColumns()).toBe(true);
    expect(table.toJSON().columns).toEqual([
      { id: 1, name: 'id', dataField: 'id' },
      { id: 2, name: 'n', dataField: 'n' },
    ]);
    // Bound values stay out of the sheet JSON (trial `t132-d8` restore answers null).
    expect(
      ((sheet.toJSON().data ?? {}) as Record<string, unknown>).dataTable,
    ).toBeUndefined();
  });

  it('bindColumns renames the header cells in place and a formatter styles the data rows', () => {
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    table.bindColumns([
      new TableColumn(1, 'id', 'ID'),
      new TableColumn(2, 'n', 'Name', '0.0'),
    ]);
    expect([1, 2].map((c) => sheet.getValue(1, c))).toEqual(['ID', 'Name']);
    expect([2, 3].map((r) => sheet.getFormatter(r, 2))).toEqual(['0.0', '0.0']);
    expect(table.toJSON().columns).toEqual([
      { id: 1, name: 'ID', dataField: 'id' },
      { id: 2, name: 'Name', dataField: 'n', dataStyle: { formatter: '0.0' } },
    ]);
  });
});

describe('bound-table dirty items (t132-d4)', () => {
  it('getDirtyRows reports { row, originalItem, item } in data-row space with the trial key order', () => {
    const sheet = new Workbook().getActiveSheet();
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    expect(table.getDirtyRows()).toEqual([]);
    sheet.setValue(3, 2, 'Z');
    const dirty = table.getDirtyRows() as {
      row: number;
      originalItem: object;
      item: object;
    }[];
    expect(dirty.length).toBe(1);
    expect(Object.keys(dirty[0]!)).toEqual(['row', 'originalItem', 'item']);
    expect(dirty[0]!.row).toBe(1); // grid row 3 minus the data range start 2
    expect(dirty[0]!.originalItem).toEqual({ id: 2, n: 'A' });
    expect(dirty[0]!.item).toEqual({ id: 2, n: 'Z' });
    // The sheet-level list keeps its plain `{ row, item: null }` shape on a table sheet.
    expect(sheet.getDirtyRows()).toEqual([{ row: 3, item: null }]);
    table.clearPendingChanges();
    expect([table.getDirtyRows(), sheet.getDirtyRows()]).toEqual([[], []]);
  });

  it('dirty entries follow their records through table row inserts and deletes (t132-q)', () => {
    const sheet = new Workbook().getActiveSheet();
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const table = sheet.tables.addFromDataSource('TableQ', 1, 1, data);
    sheet.setValue(3, 2, 'Z');
    expect(table.getDirtyRows().map((r: { row: number }) => r.row)).toEqual([
      1,
    ]);
    table.insertRows(0, 1);
    const afterInsert = table.getDirtyRows() as {
      row: number;
      originalItem: object;
      item: object;
    }[];
    expect(afterInsert.map((r) => [r.row, r.item])).toEqual([
      [2, { id: 2, n: 'Z' }],
    ]);
    expect(afterInsert[0]!.originalItem).toEqual({ id: 2, n: 'A' });
    // The sheet-level list keeps its grid row untouched (trial probe).
    expect(sheet.getDirtyRows()).toEqual([{ row: 3, item: null }]);
    table.deleteRows(0, 1);
    expect(table.getDirtyRows().map((r) => [r.row, r.item])).toEqual([
      [1, { id: 2, n: 'Z' }],
    ]);
  });
});

describe('bound-table row operations (t132-d5/d6/g5)', () => {
  let sheet: Sheet;
  let data: Record<string, unknown>[];
  beforeEach(() => {
    sheet = new Workbook().getActiveSheet();
    data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
  });

  it('insertRows splices an empty record into the source and grows the data range', () => {
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    table.insertRows(0, 1);
    expect(table.dataRange().rowCount).toBe(4);
    expect(data.length).toBe(4);
    expect(data[0]).toEqual({});
    expect([2, 3, 4, 5].map((r) => sheet.getValue(r, 1))).toEqual([
      null,
      1,
      2,
      3,
    ]);
    expect(sheet.getInsertRows()).toEqual([]);
    expect(table.getDirtyRows()).toEqual([]);
  });

  it('deleteRows removes records and shrinks the data range', () => {
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    table.insertRows(0, 1);
    table.deleteRows(1, 1);
    expect(table.dataRange().rowCount).toBe(3);
    expect(data.length).toBe(3);
    expect(data.map((item) => item.n)).toEqual([undefined, 'A', 'C']);
    expect(sheet.getDeletedRows()).toEqual([]);
    expect(table.getDirtyRows()).toEqual([]);
  });

  it('a grid write just below the table does not auto-expand a bound table (t132-g6)', () => {
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, data);
    sheet.setValue(5, 1, 'NEW');
    expect(table.dataRange().rowCount).toBe(3);
    expect(data.length).toBe(3);
    expect(sheet.getValue(5, 1)).toBe('NEW');
  });
});

describe('table header writes (t132-unbound/afterWrite/afterNull/f40ba-live)', () => {
  it('a fresh unbound table virtualizes its default header labels', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.add('TabH', 1, 1, 2, 2);
    expect([1, 2].map((c) => sheet.getValue(1, c))).toEqual([
      'Column1',
      'Column2',
    ]);
    expect(
      ((sheet.toJSON().data ?? {}) as Record<string, unknown>).dataTable,
    ).toBeUndefined();
    expect(sheet.getDirtyRows()).toEqual([]);
    void table;
  });

  it('writing a header cell renames the column; a duplicate renames the WRITTEN column to value+position', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.add('TabW', 12, 0, 4, 3);
    for (let r = 12; r < 16; r++)
      for (let c = 0; c < 3; c++) sheet.setValue(r, c, (r - 11) * 10);
    // The trial resolves header collisions at write time: 10,10,10 -> 10,102,103.
    expect(columnNames(table)).toEqual(['10', '102', '103']);
    expect([0, 1, 2].map((c) => sheet.getValue(12, c))).toEqual([
      '10',
      '102',
      '103',
    ]);
    table.insertColumns(1, 1);
    expect(columnNames(table)).toEqual(['10', '11', '102', '103']);
    expect([0, 1, 2, 3].map((c) => sheet.getValue(12, c))).toEqual([
      '10',
      '11',
      '102',
      '103',
    ]);
  });

  it('a blank header write renames the column to `Column<id>`', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.add('TabN', 1, 1, 2, 2);
    sheet.setValue(1, 1, 'renamed');
    expect(columnNames(table)).toEqual(['renamed', 'Column2']);
    expect(sheet.getValue(1, 1)).toBe('renamed');
    sheet.setValue(1, 1, null);
    expect(columnNames(table)).toEqual(['Column1', 'Column2']);
    expect(sheet.getValue(1, 1)).toBe('Column1');
  });
});

describe('sortRange over a bound table (t132-d3)', () => {
  it('reports success but reorders neither the grid nor the source', () => {
    const sheet = new Workbook().getActiveSheet();
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    sheet.tables.addFromDataSource('Table1', 1, 1, data);
    expect(
      sheet.sortRange(2, 1, 3, 2, true, [{ index: 1, ascending: true }]),
    ).toBe(true);
    expect(data.map((item) => item.n)).toEqual(['B', 'A', 'C']);
    expect([2, 3, 4].map((r) => sheet.getValue(r, 1))).toEqual([1, 2, 3]);
    expect(sheet.getDirtyRows()).toEqual([]);
  });

  it('a sheet-level row filter is not available while a bound table owns the range', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.addFromDataSource('Table1', 1, 1, [
      { id: 1, n: 'B' },
    ]);
    expect(sheet.rowFilter()).toBeNull();
    expect(table.rowFilter()).not.toBeNull();
  });
});

describe('header-area value answers (t132-q5/q11/q11b/q12)', () => {
  it('the row-header area answers its row number as a value, column 0 only', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getValue(0, 0, SheetArea.rowHeader)).toBe(1);
    expect(sheet.getValue(0, 1, SheetArea.rowHeader)).toBeNull();
    expect(sheet.getValue(1, 0, SheetArea.rowHeader)).toBe(2);
    expect(sheet.getCell(0, 0, SheetArea.rowHeader).text()).toBe('1');
    expect(sheet.getCell(0, 1, SheetArea.rowHeader).text()).toBe('');
    expect(sheet.getCell(1, 1, SheetArea.rowHeader).text()).toBe('');
  });

  it('the column-header area answers letters, or the bound name, as a value', () => {
    const plain = new Workbook().getActiveSheet();
    expect(
      [0, 1, 2].map((c) => plain.getValue(0, c, SheetArea.colHeader)),
    ).toEqual(['A', 'B', 'C']);
    const bound = new Workbook().getActiveSheet();
    bound.setDataSource([{ id: 1, n: 'x' }]);
    expect(
      [0, 1, 3, 5, 10].map((c) => bound.getValue(0, c, SheetArea.colHeader)),
    ).toEqual(['id', 'n', 'D', 'F', 'K']);
    expect(
      [0, 1, 3, 5].map((c) => bound.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['id', 'n', 'D', 'F']);
    const tableSheet = new Workbook().getActiveSheet();
    tableSheet.tables.addFromDataSource('HdrCh3', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
      { id: 2, name: 'b', price: 20 },
    ]);
    expect(
      [0, 1, 2, 3].map((c) => tableSheet.getValue(0, c, SheetArea.colHeader)),
    ).toEqual(['A', 'B', 'C', 'D']);
    expect(
      [0, 1, 2, 3].map((c) =>
        tableSheet.getCell(0, c, SheetArea.colHeader).text(),
      ),
    ).toEqual(['A', 'B', 'C', 'D']);
    expect([0, 1, 2].map((c) => tableSheet.getValue(0, c))).toEqual([
      'id',
      'name',
      'price',
    ]);
  });

  it('unsetting a header cell falls back to the letter; a stored empty string wins (t132-q16)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, undefined, SheetArea.colHeader);
    expect(sheet.getValue(0, 0, SheetArea.colHeader)).toBe('A');
    sheet.setValue(0, 1, '', SheetArea.colHeader);
    expect(sheet.getValue(0, 1, SheetArea.colHeader)).toBe('');
    expect(sheet.getCell(0, 1, SheetArea.colHeader).text()).toBe('');
  });
});

describe('bindColumns merge semantics (t132-q7/q8/q10)', () => {
  it('replaces the columns matched by id in place and keeps untouched bindings', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.addFromDataSource('RebindC', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
      { id: 2, name: 'b', price: 20 },
    ]);
    table.bindColumns([
      new TableColumn(1, 'name', 'Label'),
      new TableColumn(2, 'price', 'Price', '0.00'),
    ]);
    expect(table.toJSON().columns).toEqual([
      { id: 1, name: 'Label', dataField: 'name' },
      {
        id: 2,
        name: 'Price',
        dataField: 'price',
        dataStyle: { formatter: '0.00' },
      },
      { id: 3, name: 'price', dataField: 'price' },
    ]);
    expect([0, 1, 2].map((c) => sheet.getValue(0, c))).toEqual([
      'Label',
      'Price',
      'price',
    ]);
    expect([1, 2, 3].map((r) => sheet.getFormatter(r, 1))).toEqual([
      '0.00',
      '0.00',
      '0.00',
    ]);
  });

  it('an out-of-order id match lands on the matched column position', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.addFromDataSource('MatchId', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
    ]);
    table.bindColumns([new TableColumn(3, 'name', 'LabelX')]);
    expect(table.toJSON().columns).toEqual([
      { id: 1, name: 'id', dataField: 'id' },
      { id: 2, name: 'name', dataField: 'name' },
      { id: 3, name: 'LabelX', dataField: 'name' },
    ]);
    expect([0, 1, 2].map((c) => sheet.getValue(0, c))).toEqual([
      'id',
      'name',
      'LabelX',
    ]);
  });

  it('a full rebind keeps every record resolving through its column', () => {
    const sheet = new Workbook().getActiveSheet();
    const table = sheet.tables.addFromDataSource('FullRebind', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
    ]);
    table.bindColumns([
      new TableColumn(1, 'id', 'ID'),
      new TableColumn(2, 'name', 'NM'),
      new TableColumn(3, 'price', 'PR'),
    ]);
    expect([0, 1, 2].map((c) => sheet.getValue(0, c))).toEqual([
      'ID',
      'NM',
      'PR',
    ]);
    expect(
      [1, 2].map((r) => [0, 1, 2].map((c) => sheet.getValue(r, c))),
    ).toEqual([
      [3, 'c', 30],
      [1, 'a', 10],
    ]);
  });
});

describe('Table.sort (t132-q4b/p2/p3/q9)', () => {
  it('exists, answers undefined and reorders nothing — bound or unbound', () => {
    const bound = new Workbook().getActiveSheet();
    const records = [{ n: 'c' }, { n: 'a' }, { n: 'b' }];
    const boundTable = bound.tables.addFromDataSource('BoundS', 0, 0, records);
    expect(boundTable.sort([{ index: 0, ascending: true }])).toBeUndefined();
    expect(records.map((r) => r.n)).toEqual(['c', 'a', 'b']);

    const plain = new Workbook().getActiveSheet();
    plain.setArray(0, 0, [
      ['h1', 'h2'],
      ['b', 'a'],
      ['c', 'd'],
    ]);
    const plainTable = plain.tables.add('PlainS', 0, 0, 3, 2);
    expect(plainTable.sort([{ index: 0, ascending: true }])).toBeUndefined();
    expect(
      [0, 1, 2].map((r) => [0, 1].map((c) => plain.getValue(r, c))),
    ).toEqual([
      ['h1', 'h2'],
      ['b', 'a'],
      ['c', 'd'],
    ]);
  });
});
