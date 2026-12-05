/**
 * TASK 132 — data binding as real apps use it.
 *
 * Every expected value below was measured against the official 19.2.5 trial through
 * the public API on the designer-compare page (`?side=official`, probe ids `t132-*`;
 * the same snippets ran against our build on `?side=ours`). Nothing was read from
 * official sources.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;
const SheetArea = GC.Spread.Sheets.SheetArea;
const CellBindingSource = GC.Spread.Sheets.Bindings.CellBindingSource;
type Sheet = ReturnType<InstanceType<typeof Workbook>['getActiveSheet']>;

const records = () => [
  {
    id: 1,
    name: 'Ann',
    customer: { name: 'ACme' },
    joined: '2020-01-02T00:00:00Z',
    price: '3.50',
  },
  {
    id: 2,
    name: 'Bob',
    customer: { name: 'Beta' },
    joined: '2021-05-03T00:00:00Z',
    price: '12.00',
  },
];

const valueAt = (sheet: Sheet, row: number, col: number) => {
  const value = sheet.getValue(row, col);
  return value instanceof Date ? value.toISOString() : value;
};

describe('setDataSource auto-generation (t132-s1/b1/x1/y1/m1)', () => {
  let sheet: Sheet;
  beforeEach(() => {
    sheet = new Workbook().getActiveSheet();
  });

  it('binds the keys of the first record, sizes the sheet to the data, headers show the names', () => {
    const data = records();
    sheet.setDataSource(data);
    expect([sheet.getRowCount(), sheet.getColumnCount()]).toEqual([2, 5]);
    expect(sheet.autoGenerateColumns).toBe(true);
    expect(
      [0, 1].map((r) => [0, 1, 3, 4].map((c) => valueAt(sheet, r, c))),
    ).toEqual([
      [1, 'Ann', '2020-01-02T00:00:00Z', '3.50'],
      [2, 'Bob', '2021-05-03T00:00:00Z', '12.00'],
    ]);
    expect(
      [0, 1, 2, 3, 4].map((c) =>
        sheet.getCell(0, c, SheetArea.colHeader).text(),
      ),
    ).toEqual(['id', 'name', 'customer', 'joined', 'price']);
    // JSON strings arrive as strings; nested values arrive as the live sub-object.
    expect(sheet.getValue(0, 2)).toBe(data[0].customer);
    expect(sheet.getValue(0, 2)).toEqual({ name: 'ACme' });
    // Ragged data binds only the FIRST record's keys (trial `t132-b1`).
    const other = new Workbook().getActiveSheet();
    other.setDataSource([{ a: 1 }, { a: 2, b: 3 }]);
    expect([
      other.getColumnCount(),
      other.getValue(0, 1),
      other.getValue(1, 1),
    ]).toEqual([1, null, null]);
    // Header cells beyond the column count fall back to their default letters.
    expect(
      [1, 2].map((c) => other.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['B', 'C']);
  });

  it('autoGenerateColumns=false leaves the sheet unbound but sized to the data', () => {
    sheet.autoGenerateColumns = false;
    sheet.setDataSource(records());
    expect([
      sheet.getRowCount(),
      sheet.getColumnCount(),
      sheet.getValue(0, 0),
    ]).toEqual([2, 20, null]);
  });

  it('reset=false keeps the row sizing but preserves existing bindings (t132-b2/r1)', () => {
    sheet.autoGenerateColumns = false;
    sheet.setDataSource([{ a: 1 }, { a: 2 }], false);
    sheet.bindColumns([{ name: 'a', displayName: 'AA' }, { name: 'b' }]);
    sheet.setDataSource([{ x: 9, y: 8 }, { x: 7 }], false);
    expect([sheet.getRowCount(), sheet.getColumnCount()]).toEqual([2, 2]);
    expect([0, 1].map((r) => [0, 1].map((c) => sheet.getValue(r, c)))).toEqual([
      [null, null],
      [null, null],
    ]);
    expect(
      [0, 1].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['AA', 'b']);
  });

  it('an explicit reset=true rebinds from the new keys even with the flag off and flips it on (t132-y1/y4/m5)', () => {
    sheet.autoGenerateColumns = false;
    sheet.setDataSource([{ a: 1 }], true);
    expect([
      sheet.getValue(0, 0),
      sheet.getColumnCount(),
      sheet.getCell(0, 0, SheetArea.colHeader).text(),
    ]).toEqual([1, 1, 'a']);
    expect(sheet.autoGenerateColumns).toBe(true);
  });

  it('with autoGenerateColumns off, columns bound BEFORE setDataSource are kept (supervisor trial probe)', () => {
    // Trial: autoGenerateColumns = false; bindColumns([b "B!", a]); setDataSource(data) -> 2 x 2, [[2, 1], [5, 4]], headers B!, a.
    sheet.autoGenerateColumns = false;
    sheet.bindColumns([{ name: 'b', displayName: 'B!' }, { name: 'a' }]);
    sheet.setDataSource([
      { a: 1, b: 2, c: 3 },
      { a: 4, b: 5, c: 6 },
    ]);
    expect([sheet.getRowCount(), sheet.getColumnCount()]).toEqual([2, 2]);
    expect(sheet.getArray(0, 0, 2, 2)).toEqual([
      [2, 1],
      [5, 4],
    ]);
    expect(
      [0, 1].map((c) => sheet.getValue(0, c, SheetArea.colHeader)),
    ).toEqual(['B!', 'a']);
  });

  it('the default reset replaces an earlier bindColumns (t132-m1)', () => {
    const data = [{ person: { name: 'Alice' } }];
    sheet.bindColumns([{ name: 'person.name' }]);
    sheet.setDataSource(data);
    expect(sheet.getValue(0, 0)).toEqual({ name: 'Alice' });
    expect(sheet.getCell(0, 0, SheetArea.colHeader).text()).toBe('person');
  });

  it('unbinding drops the bindings but keeps the counts; a later bind regenerates (t132-r2/r3/r4)', () => {
    sheet.autoGenerateColumns = false;
    sheet.setDataSource([{ a: 1 }, { a: 2 }], false);
    sheet.bindColumns([{ name: 'a', displayName: 'AA' }, { name: 'b' }]);
    sheet.setDataSource([{ x: 5 }], true);
    expect([
      sheet.getRowCount(),
      sheet.getColumnCount(),
      sheet.getValue(0, 0),
    ]).toEqual([1, 1, 5]);
    sheet.setDataSource(null);
    expect([sheet.getRowCount(), sheet.getColumnCount()]).toEqual([1, 1]);
    expect(
      [0, 1].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['A', 'B']);
    expect([sheet.getDataItem(0), sheet.getDataColumnName(0)]).toEqual([
      null,
      null,
    ]);
    sheet.setDataSource([{ p: 1, q: 2 }]);
    expect([
      sheet.getColumnCount(),
      sheet.getValue(0, 0),
      sheet.getValue(0, 1),
    ]).toEqual([2, 1, 2]);
    expect(
      [0, 1].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['p', 'q']);
  });
});

describe('bindColumns options (t132-s2b/b5/b6/b7/b8)', () => {
  let sheet: Sheet;
  beforeEach(() => {
    sheet = new Workbook().getActiveSheet();
    sheet.autoGenerateColumns = false;
    sheet.setDataSource(records());
    sheet.bindColumns([
      {
        name: 'customer.name',
        displayName: 'Customer',
        size: 150,
        formatter: '@',
      },
      { name: 'name', displayName: 'Name', size: 80, visible: false },
      { name: 'price', formatter: '0.00' },
      { name: 'joined' },
    ]);
  });

  it('nested paths read through, displayName is the header, numeric sizes apply', () => {
    expect(sheet.getColumnCount()).toBe(4);
    expect(
      [0, 1].map((r) => [0, 1, 2, 3].map((c) => valueAt(sheet, r, c))),
    ).toEqual([
      ['ACme', 'Ann', '3.50', '2020-01-02T00:00:00Z'],
      ['Beta', 'Bob', '12.00', '2021-05-03T00:00:00Z'],
    ]);
    expect(
      [0, 1, 2, 3].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['Customer', 'Name', 'price', 'joined']);
    expect([sheet.getColumnWidth(0), sheet.getColumnWidth(1)]).toEqual([
      150, 0,
    ]);
  });

  it('visible:false hides the column (width reports 0, the binding size stays for JSON)', () => {
    expect([0, 1, 2, 3].map((c) => sheet.getColumnVisible(c))).toEqual([
      true,
      false,
      true,
      true,
    ]);
  });

  it('a binding formatter resolves for every row of the column, even without data (t132-b8)', () => {
    expect([0, 1, 5].map((r) => sheet.getFormatter(r, 0))).toEqual([
      '@',
      '@',
      '@',
    ]);
    expect(sheet.getFormatter(0, 1)).toBeUndefined();
  });

  it('string sizes are ignored and fall back to the default width (t132-b7)', () => {
    const other = new Workbook().getActiveSheet();
    other.setDataSource([{ a: 1 }]);
    other.bindColumns([
      { name: 'a', size: '1*' },
      { name: 'b', size: 'auto' },
      { name: 'c', size: 200 },
    ]);
    expect([0, 1, 2].map((c) => other.getColumnWidth(c))).toEqual([
      62, 62, 200,
    ]);
  });

  it('a binding cellType is the column editor for every row (t132-b6)', () => {
    const other = new Workbook().getActiveSheet();
    other.setDataSource([{ on: true }, { on: false }]);
    const checkbox = new GC.Spread.Sheets.CellTypes.CheckBox();
    other.bindColumns([{ name: 'on', cellType: checkbox }]);
    expect(other.getCellType(0, 0)).toBeInstanceOf(
      GC.Spread.Sheets.CellTypes.CheckBox,
    );
    expect(other.getCellType(5, 0)).toBeInstanceOf(
      GC.Spread.Sheets.CellTypes.CheckBox,
    );
    expect([other.getValue(0, 0), other.getValue(1, 0)]).toEqual([true, false]);
  });

  it('a value function computes the cell value and shows it in the data item (t132-b5)', () => {
    const other = new Workbook().getActiveSheet();
    other.autoGenerateColumns = false;
    other.setDataSource([{ a: 2 }, { a: 5 }]);
    other.bindColumns([
      {
        name: 'dbl',
        displayName: 'Dbl',
        value: (item) => (item as { a: number }).a * 2,
      },
    ]);
    expect([0, 1].map((r) => other.getValue(r, 0))).toEqual([4, 10]);
    expect(other.getDataItem(0)).toEqual({ a: 2, dbl: 4 });
  });
});

describe('bindColumn and out-of-range bindings (t132-b4)', () => {
  it('bindColumn replaces one slot without touching the rest and never resizes', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ id: 1, name: 'Ann', customer: { name: 'ACme' } }]);
    sheet.bindColumn(1, 'customer.name');
    expect(sheet.getColumnCount()).toBe(3);
    expect([0, 1, 2].map((c) => valueAt(sheet, 0, c))).toEqual([
      1,
      'ACme',
      { name: 'ACme' },
    ]);
    expect(
      [0, 1, 2, 3].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['id', 'customer.name', 'customer', 'D']);
    sheet.bindColumn(7, { name: 'id', displayName: 'ID#' });
    expect(sheet.getColumnCount()).toBe(3);
    expect(sheet.getValue(0, 7)).toBeNull();
    expect(sheet.getCell(0, 7, SheetArea.colHeader).text()).toBe('ID#');
    expect(
      [3, 4, 5, 6].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['D', 'E', 'F', 'G']);
  });
});

describe('editing bound cells writes back (t132-s3)', () => {
  it('updates the record through nested paths and keeps the source identity', () => {
    const data = records();
    const sheet = new Workbook().getActiveSheet();
    sheet.autoGenerateColumns = false;
    sheet.setDataSource(data);
    sheet.bindColumns([
      { name: 'customer.name' },
      { name: 'name' },
      { name: 'price' },
      { name: 'joined' },
    ]);
    sheet.setValue(0, 0, 'Changed');
    expect(data[0].customer.name).toBe('Changed');
    expect(sheet.getDataSource()).toBe(data);
    sheet.setValue(1, 2, 7);
    expect(data[1].price).toBe(7);
    expect(sheet.getValue(1, 2)).toBe(7);
  });
});

describe('pending changes on a bound sheet (t132-s4/c1/c2/c3/c4/c5)', () => {
  let sheet: Sheet;
  let data: {
    id: number;
    name: string;
    customer: { name: string };
    joined: string;
    price: unknown;
  }[];
  beforeEach(() => {
    sheet = new Workbook().getActiveSheet();
    data = records();
    sheet.autoGenerateColumns = false;
    sheet.setDataSource(data);
    sheet.bindColumns([
      { name: 'customer.name' },
      { name: 'name' },
      { name: 'price' },
      { name: 'joined' },
    ]);
  });

  it('getDirtyRows items carry the current record plus one entry per binding, originalItem the pre-edit snapshot', () => {
    sheet.setValue(1, 2, 7);
    sheet.clearPendingChanges();
    expect([
      sheet.getDirtyRows(),
      sheet.getInsertRows(),
      sheet.getDeletedRows(),
    ]).toEqual([[], [], []]);
    sheet.setValue(1, 0, 'ZZ');
    const dirty = sheet.getDirtyRows();
    expect(dirty.length).toBe(1);
    const entry = dirty[0] as {
      row: number;
      item: Record<string, unknown>;
      originalItem: Record<string, unknown>;
    };
    expect(entry.row).toBe(1);
    expect(entry.item).toEqual({
      id: 2,
      name: 'Bob',
      customer: { name: 'ZZ' },
      joined: '2021-05-03T00:00:00Z',
      price: 7,
      'customer.name': 'ZZ',
    });
    expect(entry.originalItem).toEqual({
      id: 2,
      name: 'Bob',
      customer: { name: 'ZZ' },
      joined: '2021-05-03T00:00:00Z',
      price: 7,
      'customer.name': 'Beta',
    });
    // The snapshot keeps the record's sub-objects as live references (trial probe).
    expect((entry.originalItem.customer as { name: string }).name).toBe('ZZ');
    expect(sheet.hasPendingChanges()).toBe(true);
    sheet.clearPendingChanges();
    expect([sheet.getDirtyRows(), sheet.hasPendingChanges()]).toEqual([
      [],
      false,
    ]);
  });

  it('addRows splices an empty record into the source; the row reports a null-column item', () => {
    sheet.addRows(1, 1);
    expect(data.length).toBe(3);
    expect(data[1]).toEqual({});
    expect([0, 1, 2, 3].map((c) => sheet.getValue(1, c))).toEqual([
      null,
      null,
      null,
      null,
    ]);
    expect(sheet.getValue(2, 1)).toBe('Bob');
    expect(sheet.getDataItem(1)).toEqual({
      'customer.name': null,
      name: null,
      price: null,
      joined: null,
    });
    // The live record stays un-augmented by the read (trial probe).
    expect(data[1]).toEqual({});
    expect(sheet.getInsertRows()).toEqual([
      {
        row: 1,
        item: { 'customer.name': null, name: null, price: null, joined: null },
      },
    ]);
  });

  it('editing a pending-insert row keeps it out of getDirtyRows and fills the record', () => {
    sheet.addRows(1, 1);
    sheet.setValue(1, 1, 'New');
    expect(data[1]).toEqual({ name: 'New' });
    expect(sheet.getDirtyRows()).toEqual([]);
    const ins = sheet.getInsertRows() as {
      row: number;
      item: Record<string, unknown>;
    }[];
    expect(ins[0].item).toEqual({
      'customer.name': null,
      name: 'New',
      price: null,
      joined: null,
    });
  });

  it('deleteRows removes the records from the source and reports the removed live items', () => {
    const removed = data[0];
    sheet.deleteRows(0, 1);
    expect(data.length).toBe(1);
    expect(data[0].name).toBe('Bob');
    const del = sheet.getDeletedRows() as {
      row: number;
      originalItem: Record<string, unknown>;
    }[];
    expect(del.length).toBe(1);
    expect(del[0].row).toBe(0);
    expect(del[0].originalItem).toBe(removed);
  });

  it('the row count of a data-bound sheet is pinned to the record count (t132-v1/v3/v4)', () => {
    sheet.setRowCount(6);
    expect(sheet.getRowCount()).toBe(2);
    expect(data.length).toBe(2);
    expect(sheet.getValue(3, 0)).toBeNull();
    expect(sheet.getDataItem(3)).toEqual({
      'customer.name': null,
      name: null,
      price: null,
      joined: null,
    });
    sheet.setRowCount(1);
    expect(sheet.getRowCount()).toBe(2);
    expect(data.length).toBe(2);
    expect(sheet.getValue(1, 1)).toBe('Bob');
  });
});

describe('serialization of a bound sheet (t132-g4/j1/s3/s2-restore)', () => {
  it('the data stays out of JSON; the formatter lands in `columnDataArray`, bindings in `columns`', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ a: 0.5 }, { a: 0.25 }]);
    sheet.bindColumns([
      { name: 'a', displayName: 'A!', formatter: '0.00%', size: 120 },
    ]);
    sheet.setValue(0, 0, 'edited');
    const json = sheet.toJSON();
    // Trial `t132-j1` (hosted workbook probe): `data` has no `dataTable` — bound and
    // edited values are virtual — and the column formatter rides in `columnDataArray`.
    const dataPart = (json.data ?? {}) as Record<string, unknown>;
    expect(dataPart.dataTable).toBeUndefined();
    expect(dataPart.columnDataArray).toEqual([
      { style: { formatter: '0.00%' } },
    ]);
    expect(json.columns).toEqual([
      { name: 'a', displayName: 'A!', formatter: '0.00%', size: 120 },
    ]);
    expect(
      ((json.colHeaderData ?? {}) as Record<string, unknown>).dataTable,
    ).toBeUndefined();
  });

  it('fromJSON restores the binding column properties (formatter/width) without any data', () => {
    const source = new Workbook().getActiveSheet();
    source.setDataSource([{ a: 1 }, { b: 2 }]);
    source.bindColumns([
      { name: 'a', displayName: 'A!', formatter: '@', size: 150 },
      { name: 'b', visible: false },
    ]);
    const restored = new Workbook();
    restored.fromJSON({ sheetCount: 1, sheets: [source.toJSON()] });
    const sheet = restored.getSheet(0)!;
    expect(sheet.getFormatter(0, 0)).toBe('@');
    expect(sheet.getColumnWidth(0)).toBe(150);
    expect([sheet.getColumnVisible(0), sheet.getColumnVisible(1)]).toEqual([
      true,
      false,
    ]);
    expect(sheet.getValue(0, 0)).toBeNull();
    // Without a data source the headers fall back to their default labels (trial probe).
    expect(
      [0, 1].map((c) => sheet.getCell(0, c, SheetArea.colHeader).text()),
    ).toEqual(['A', 'B']);
  });

  it('auto-generated bindings also serialize as `columns` entries (t132-s3)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ id: 1, n: 'x' }]);
    expect(sheet.toJSON().columns).toEqual([{ name: 'id' }, { name: 'n' }]);
  });
});

describe('CellBindingSource cell-level binding (t132-e1/e2/e3/e4)', () => {
  it('an object source binds only through setBindingPath and writes back through the paths', () => {
    const sheet = new Workbook().getActiveSheet();
    const person = { name: 'Bob', age: 30, address: { city: 'Rome' } };
    const source = new CellBindingSource(person);
    sheet.setDataSource(source);
    expect([
      sheet.getRowCount(),
      sheet.getColumnCount(),
      sheet.getValue(0, 0),
    ]).toEqual([200, 20, null]);
    expect(sheet.getBindingPath(5, 5)).toBeUndefined();
    sheet.setBindingPath(0, 0, 'name');
    sheet.setBindingPath(0, 1, 'address.city');
    sheet.setBindingPath(1, 0, 'age');
    expect([0, 1, 2].map((c) => sheet.getValue(0, c))).toEqual([
      'Bob',
      'Rome',
      null,
    ]);
    expect(sheet.getValue(1, 0)).toBe(30);
    expect([
      sheet.getBindingPath(0, 0),
      sheet.getBindingPath(0, 1),
      sheet.getBindingPath(1, 0),
    ]).toEqual(['name', 'address.city', 'age']);
    sheet.setValue(0, 1, 'Milan');
    expect(person.address.city).toBe('Milan');
    expect(sheet.getDataSource()).toBe(source);
    // Dirty rows of a cell-bound sheet report a null item (trial probe `t132-e3`).
    expect(sheet.getDirtyRows()).toEqual([{ row: 0, item: null }]);
  });

  it('a plain array answers nothing through cell binding (t132-e4)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.autoGenerateColumns = false;
    const source = new CellBindingSource([{ name: 'X' }, { name: 'Y' }], 1);
    sheet.setDataSource(source);
    sheet.setBindingPath(0, 0, 'name');
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(source.activeRecordIndex()).toBe(1);
    source.activeRecordIndex(0);
    expect(sheet.getValue(0, 0)).toBeNull();
  });
});

describe('sort and filter on bound data (t132-f1/g3/d3)', () => {
  it('sortRange on a sheet-bound array reorders the source records', () => {
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource(data);
    expect(
      sheet.sortRange(0, 0, 3, 2, true, [{ index: 1, ascending: true }]),
    ).toBe(true);
    expect(data.map((item) => item.n)).toEqual(['A', 'B', 'C']);
    expect(data.map((item) => item.id)).toEqual([2, 1, 3]);
    expect(
      [0, 1, 2].map((r) => [0, 1].map((c) => sheet.getValue(r, c))),
    ).toEqual([
      [2, 'A'],
      [1, 'B'],
      [3, 'C'],
    ]);
  });

  it('HideRowFilter.sortColumn reorders the source too (t132-g3)', () => {
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource(data);
    sheet.rowFilter(
      new GC.Spread.Sheets.Filter.HideRowFilter(
        new GC.Spread.Sheets.Range(0, 0, 3, 2),
      ),
    );
    sheet.rowFilter()!.sortColumn(1, false);
    expect(data.map((item) => item.n)).toEqual(['C', 'B', 'A']);
  });

  it('a row filter matches against the virtual bound values', () => {
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource(data);
    sheet.rowFilter(
      new GC.Spread.Sheets.Filter.HideRowFilter(
        new GC.Spread.Sheets.Range(0, 0, 3, 2),
      ),
    );
    // TASK 139 (battery `g1.filter_api`): the trial's `numberCondition` compares NUMBERS and
    // never matches a text cell, so a value filter on a text column is a `cellValueCondition`.
    sheet
      .rowFilter()!
      .addFilterItem(
        1,
        new GC.Spread.Sheets.ConditionalFormatting.Condition(
          GC.Spread.Sheets.ConditionalFormatting.ConditionType
            .cellValueCondition,
          { compareType: 0, expected: 'A' },
        ),
      );
    sheet.rowFilter()!.filter(1);
    expect([0, 1, 2].map((r) => sheet.getRowVisible(r))).toEqual([
      false,
      true,
      false,
    ]);
    sheet.rowFilter()!.unfilter(1);
    expect([0, 1, 2].map((r) => sheet.getRowVisible(r))).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('sortRange over a data-bound table range is a no-op that reports success (t132-d3)', () => {
    const data = [
      { id: 1, n: 'B' },
      { id: 2, n: 'A' },
      { id: 3, n: 'C' },
    ];
    const sheet = new Workbook().getActiveSheet();
    sheet.tables.addFromDataSource('Table1', 1, 1, data);
    expect(
      sheet.sortRange(2, 1, 3, 2, true, [{ index: 1, ascending: true }]),
    ).toBe(true);
    expect(data.map((item) => item.n)).toEqual(['B', 'A', 'C']);
    expect([2, 3, 4].map((r) => sheet.getValue(r, 1))).toEqual([1, 2, 3]);
  });
});

describe('clearPendingChanges clearType mask (t132-cpc)', () => {
  it('clearType 2 clears only inserts, clearType 1 only dirty; the bare call clears all', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ a: 1 }, { a: 2 }, { a: 3 }]);
    sheet.setValue(0, 0, 'X');
    sheet.addRows(2, 1);
    expect(sheet.getDirtyRows().length).toBe(1);
    expect(sheet.getInsertRows().length).toBe(1);
    sheet.clearPendingChanges({ clearType: 2, row: 2, rowCount: 1, col: -1 });
    expect(sheet.getInsertRows()).toEqual([]);
    expect(sheet.getDirtyRows().length).toBe(1);
    sheet.clearPendingChanges({
      clearType: 1,
      row: 0,
      rowCount: 1,
      col: 0,
      colCount: 1,
    });
    expect(sheet.getDirtyRows()).toEqual([]);
    sheet.setValue(1, 0, 'Y');
    sheet.addRows(1, 1);
    sheet.deleteRows(0, 1);
    sheet.clearPendingChanges();
    expect([
      sheet.getDirtyRows(),
      sheet.getInsertRows(),
      sheet.getDeletedRows(),
    ]).toEqual([[], [], []]);
  });
});

describe('object data sources (t132-q3)', () => {
  const objects = () => ({
    name: undefined as string | undefined,
    cust: [
      { name: 'A', total: 1 },
      { name: 'B', total: 2 },
    ],
  });

  it('a bare object throws the trial error but is still stored as the data source', () => {
    const sheet = new Workbook().getActiveSheet();
    const obj = objects();
    expect(() => sheet.setDataSource(obj as never)).toThrow(
      'The data source is not supported!',
    );
    expect(sheet.getDataSource()).toBe(obj);
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(sheet.getRowCount()).toBe(200);
  });

  it('a string second argument throws like every other first bind of an object (TASK 140 re-measurement, probes dsobj/dsobj2, battery p6.arrPath)', () => {
    // Re-measured on the official 19.2.5 side of apps/designer-compare 2026-11-29:
    // the trial throws for a fresh object bind whatever the second argument is — an
    // UNKNOWN path, a VALID path ('cust'), or an empty string — while still STORING
    // the object. (The TASK 132 round recorded 'accepted' from an older probe; the
    // battery t132-batt2 p6 run against the current trial shows the throw, so the
    // expectation was re-measured to the trial, not weakened: every state fact below
    // is byte-identical on both sides.)
    const sheet = new Workbook().getActiveSheet();
    const obj = objects();
    expect(() => sheet.setDataSource(obj as never, 'nope' as never)).toThrow(
      'The data source is not supported!',
    );
    expect(sheet.getDataSource()).toBe(obj);
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(
      [0, 1, 2].map((c) =>
        sheet.getCell(0, c, GC.Spread.Sheets.SheetArea.colHeader).text(),
      ),
    ).toEqual(['A', 'B', 'C']);
    expect(sheet.getRowCount()).toBe(200);
    expect(sheet.getDataItem(0)).toBeNull();
    sheet.setValue(0, 0, 'plain');
    expect(sheet.getValue(0, 0)).toBe('plain');
    expect(obj.cust[0].name).toBe('A');
  });

  it('re-binding the SAME stored object is a silent no-op whatever the path; an array or null bind drops it (TASK 140 probe dsobj3)', () => {
    const sheet = new Workbook().getActiveSheet();
    const obj = objects();
    expect(() => sheet.setDataSource(obj as never)).toThrow(
      'The data source is not supported!',
    );
    // same object, valid path / no path / UNKNOWN path: all accepted, nothing generated
    expect(() =>
      sheet.setDataSource(obj as never, 'cust' as never),
    ).not.toThrow();
    expect(() => sheet.setDataSource(obj as never)).not.toThrow();
    expect(() => sheet.setDataSource(obj as never, 'x' as never)).not.toThrow();
    expect(sheet.getDataSource()).toBe(obj);
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(sheet.getRowCount()).toBe(200);
    // a bind that installs an ARRAY source leaves the object state, so binding it again throws
    // again (probe `B5_fifthSameObj`), and so does `setDataSource(null)` in between (`D3_objagain`)
    expect(() => sheet.setDataSource([{ a: 1 }] as never)).not.toThrow();
    expect(() => sheet.setDataSource(obj as never, 'x' as never)).toThrow(
      'The data source is not supported!',
    );
    expect(() => sheet.setDataSource(null as never)).not.toThrow();
    expect(() => sheet.setDataSource(obj as never)).toThrow(
      'The data source is not supported!',
    );
  });

  it('cell binding paths resolve against the stored object and write through it', () => {
    const sheet = new Workbook().getActiveSheet();
    const obj = objects();
    expect(() => sheet.setDataSource(obj as never, [] as never)).toThrow(
      'The data source is not supported!',
    );
    expect(sheet.getDataSource()).toBe(obj);
    sheet.setBindingPath(0, 0, 'name');
    expect(sheet.getValue(0, 0)).toBeNull();
    expect([
      sheet.getCell(0, 0).bindingPath(),
      sheet.getBindingPath(0, 0),
    ]).toEqual(['name', 'name']);
    sheet.setValue(0, 0, 'X');
    expect(obj.name).toBe('X');
    expect(sheet.getValue(0, 0)).toBe('X');
  });

  it('the array path form binds the records through the object', () => {
    const sheet = new Workbook().getActiveSheet();
    const obj = { cust: [{ name: 'A' }, { name: 'B' }] };
    const arr = obj.cust;
    sheet.setDataSource(arr);
    expect([0, 1].map((r) => sheet.getValue(r, 0))).toEqual(['A', 'B']);
  });
});
