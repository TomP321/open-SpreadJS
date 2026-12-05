/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 132 dev-only battery 2: tables bound to data, sort/filter, CellBindingSource,
// replace/rebind, JSON round-trip. Run identically on both sides via
// `await import('/src/t132-batt.ts').then(m => m.run())`.

export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const out: any = {};
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  // --- table from data source ---
  const data = [
    { id: 3, name: 'c', price: 30 },
    { id: 1, name: 'a', price: 10 },
    { id: 2, name: 'b', price: 20 },
  ];
  const t = sh.tables.addFromDataSource('TData1', 0, 0, data);
  out.tbl1 = {
    name: t.name(),
    rowCount: sh.getRowCount(),
    hdrRowTexts: [0, 1, 2].map((c) => sh.getCell(0, c, area.rowHeader).text()),
    rng: {
      r: t.range().row,
      c: t.range().col,
      rc: t.range().rowCount,
      cc: t.range().columnCount,
    },
    dr: {
      r: t.dataRange().row,
      c: t.dataRange().col,
      rc: t.dataRange().rowCount,
      cc: t.dataRange().columnCount,
    },
    cellHdr: [0, 1, 2].map((c) => sh.getValue(0, c)),
    boundCols: [0, 1, 2].map((c) => sh.getDataColumnName(c)),
  };
  // table bindColumns with TableColumn instances
  const tc1 = new S.Tables.TableColumn(1, 'name', 'Label');
  const tc2 = new S.Tables.TableColumn(2, 'price', 'Price', '0.00');
  t.bindColumns([tc1, tc2]);
  out.tbl2 = {
    cols: t.toJSON().columns,
    fmts: [1, 2].map((r) => [0, 1, 2].map((c) => sh.getFormatter(r, c))),
    hdrTexts: [0, 1, 2].map((c) => sh.getCell(0, c, area.rowHeader).text()),
  };
  // sortRange over bound table data range
  const rng = t.dataRange();
  out.sort1 = {
    ok: sh.sortRange(rng.row, rng.col, rng.rowCount, rng.columnCount, true, [
      { index: 1, ascending: true },
    ]),
    names: data.map((d) => d.name),
  };
  out.sort2 = (() => {
    try {
      const ok = t.sort ? t.sort([{ index: 1, ascending: true }]) : 'no-sort';
      return {
        ok: typeof ok === 'object' ? 'obj' : ok,
        names: data.map((d) => d.name),
        grid: [1, 2, 3].map((r) => sh.getValue(r, 1)),
      };
    } catch (e: any) {
      return { err: String(e && e.message) };
    }
  })();
  // table rowFilter: filter then sortColumn
  out.filter1 = (() => {
    try {
      const f = t.rowFilter();
      if (!f) return { ok: 'no filter' };
      f.filterColumn(1, 0, null, 'a');
      const rows = [1, 2, 3].map((r) => sh.getRowVisible(r));
      const texts = [1, 2, 3].map((r) => sh.getValue(r, 1));
      f.clear();
      return { rows, texts, hasSortCol: typeof f.sortColumn === 'function' };
    } catch (e: any) {
      return { ok: false, err: String(e && e.message) };
    }
  })();
  out.filter2 = (() => {
    try {
      t.rowFilter().sortColumn(1, true);
      return {
        names: data.map((d) => d.name),
        grid: [1, 2, 3].map((r) => sh.getValue(r, 1)),
      };
    } catch (e: any) {
      return { err: String(e && e.message) };
    }
  })();
  // table insert/delete rows
  t.insertRows(1, 1);
  out.tblIns = {
    dataLen: data.length,
    tblRows: t.dataRange().rowCount,
    shRows: sh.getRowCount(),
    insList: sh.getInsertRows().length,
  };
  t.deleteRows(0, 1);
  out.tblDel = {
    dataLen: data.length,
    ids: data.map((d) => d.id),
    delList: sh.getDeletedRows().length,
  };
  const tDirty = t.getDirtyRows ? t.getDirtyRows() : null;
  out.tblDirtyAfterOps =
    tDirty && tDirty.map((d: any) => ({ row: d.row, id: d.item && d.item.id }));
  // --- CellBindingSource ---
  const wb3 = new S.Workbook();
  const sh3 = wb3.getActiveSheet();
  const obj = { cust: { name: 'ACme', total: 5 }, list: [1, 2] };
  out.cbErr = (() => {
    try {
      sh3.setDataSource(obj, []);
      return 'no throw';
    } catch (e: any) {
      return String(e && e.message);
    }
  })();
  try {
    sh3.setDataSource(obj, 'cust');
  } catch (e: any) {
    out.cbErr2 = String(e && e.message);
  }
  out.cb0 = {
    ds: (() => {
      const d = sh3.getDataSource();
      return d === obj
        ? 'obj'
        : d === obj.cust
          ? 'cust'
          : d === null || d === undefined
            ? 'null'
            : JSON.stringify(d).slice(0, 40);
    })(),
    rows: sh3.getRowCount(),
    item0: (() => {
      try {
        return JSON.stringify(sh3.getDataItem(0)).slice(0, 60);
      } catch {
        return 'throw';
      }
    })(),
  };
  out.cb1 = {
    srcConst:
      S.Bindings && S.Bindings.CellBindingSource
        ? {
            SOURCE: S.Bindings.CellBindingSource.source,
            PARENT: S.Bindings.CellBindingSource.parent,
            ROW: S.Bindings.CellBindingSource.row,
          }
        : null,
  };
  sh3.setBindingPath(0, 0, 'name');
  out.cb2 = {
    v: sh3.getValue(0, 0),
    path: sh3.getBindingPath ? sh3.getBindingPath(0, 0) : 'nogp',
    cellPath: sh3.getCell(0, 0).bindingPath(),
  };
  sh3.setBindingPath(0, 1, 'total');
  out.cb2b = { v: sh3.getValue(0, 1) };
  sh3.setValue(0, 0, 'X');
  out.cb3 = { custName: obj.cust.name, v: sh3.getValue(0, 0) };
  sh3.setValue(0, 1, 42);
  out.cb4b = { total: obj.cust.total };
  sh3.setBindingPath(1, 0, 'list.1');
  out.cb4 = { v: sh3.getValue(1, 0) };
  // array source: cell binding answers nothing
  const wb4 = new S.Workbook();
  const sh4 = wb4.getActiveSheet();
  sh4.setDataSource([{ a: 1 }, { a: 2 }]);
  out.cb5 = {
    v00: sh4.getValue(0, 0),
    p00: sh4.getBindingPath(0, 0),
    cp00: sh4.getCell(0, 0).bindingPath(),
  };
  // --- replace/rebind + JSON ---
  const wb5 = new S.Workbook();
  const sh5 = wb5.getActiveSheet();
  const d5 = [
    { id: 1, v: 'a' },
    { id: 2, v: 'b' },
  ];
  sh5.setDataSource(d5);
  sh5.setValue(0, 1, 'edited');
  const json1 = sh5.toJSON();
  out.js1 = {
    cols:
      json1.columns &&
      json1.columns.map((c: any) => ({
        n: c.name,
        d: c.displayName,
        f: c.formatter,
        sz: c.size,
        vis: c.visible,
      })),
    dataKeys: json1.data
      ? Object.keys(json1.data).filter(
          (k) => json1.data[k] !== null && json1.data[k] !== undefined,
        )
      : null,
    rowCount: json1.rowCount,
    colCount: json1.columnCount,
  };
  const wb6 = new S.Workbook();
  const sh6 = wb6.getActiveSheet();
  sh6.fromJSON(json1);
  out.js2 = {
    v00: sh6.getValue(0, 0),
    v01: sh6.getValue(0, 1),
    hdrs: [0, 1, 2].map((c) => sh6.getCell(0, c, area.colHeader).text()),
    rowCount: sh6.getRowCount(),
    ds: (() => {
      const d = sh6.getDataSource();
      return d === null || d === undefined ? 'null' : 'set';
    })(),
  };
  // rebind after null
  sh5.setDataSource(null);
  out.rb1 = {
    v00: sh5.getValue(0, 0),
    hdr0: sh5.getCell(0, 0, area.rowHeader).text(),
    rows: sh5.getRowCount(),
    cols: sh5.getColumnCount(),
  };
  sh5.setDataSource([{ q: 9 }]);
  out.rb2 = {
    v00: sh5.getValue(0, 0),
    hdr0: sh5.getCell(0, 0, area.rowHeader).text(),
    rows: sh5.getRowCount(),
  };
  wb.destroy();
  wb3.destroy();
  wb4.destroy();
  wb5.destroy();
  wb6.destroy();
  return out;
}
