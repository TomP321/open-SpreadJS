/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 132 dev-only probe round 3: clarify battery-2 diffs.

export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const out: any = {};
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  const data = [
    { id: 3, name: 'c', price: 30 },
    { id: 1, name: 'a', price: 10 },
    { id: 2, name: 'b', price: 20 },
  ];
  const t = sh.tables.addFromDataSource('TData1', 0, 0, data);
  out.p1 = {
    colHdrTexts: [0, 1, 2, 3].map((c) =>
      sh.getCell(0, c, area.colHeader).text(),
    ),
    rowHdrTexts: [0, 1, 2].map((c) => sh.getCell(0, c, area.rowHeader).text()),
    corner: sh.getCell(0, 0, area.colHeader).text(),
  };
  // table.sort return value and effect on bound + unbound tables
  out.p2 = (() => {
    try {
      const r = t.sort([{ index: 1, ascending: true }]);
      return {
        ret: r === t ? 'table' : r === undefined ? 'undefined' : typeof r,
        names: data.map((d) => d.name),
        grid: [1, 2, 3].map((r2) => sh.getValue(r2, 1)),
      };
    } catch (e: any) {
      return { err: String(e && e.message) };
    }
  })();
  const wb2 = new S.Workbook();
  const sh2 = wb2.getActiveSheet();
  sh2.setArray(0, 0, [
    ['h1', 'h2'],
    ['b', 'a'],
    ['c', 'd'],
  ]);
  const t2 = sh2.tables.add('Plain', 0, 0, 3, 2);
  out.p3 = (() => {
    try {
      const r = t2.sort([{ index: 0, ascending: true }]);
      return {
        ret: r === t2 ? 'table' : r === undefined ? 'undefined' : typeof r,
        grid: [1, 2].map((rr) => [0, 1].map((c) => sh2.getValue(rr, c))),
      };
    } catch (e: any) {
      return { err: String(e && e.message) };
    }
  })();
  // HideRowFilter existence on table-bound sheet and plain sheet
  out.p4 = {
    tableSheetRowFilter: sh.rowFilter() === null ? 'null' : 'set',
    plainRowFilter: sh2.rowFilter() === null ? 'null' : 'set',
  };
  out.p4b = (() => {
    try {
      const f = sh2.rowFilter();
      return {
        has: !!f,
        methods: f
          ? ['sortColumn', 'setCondition', 'addCondition', 'autoFilter'].map(
              (m) => m + ':' + typeof f[m],
            )
          : null,
      };
    } catch (e: any) {
      return { err: String(e && e.message) };
    }
  })();
  // JSON shape of a bound sheet hostless
  const wb3 = new S.Workbook();
  const sh3 = wb3.getActiveSheet();
  sh3.setDataSource([{ id: 1, v: 'a' }]);
  sh3.setValue(0, 1, 'edited');
  const j = sh3.toJSON();
  out.p5 = {
    hasData: j.data !== undefined,
    dataNull: j.data === null,
    dataKeys: j.data ? Object.keys(j.data) : null,
    hasDataTable: !!(j.data && j.data.dataTable),
    defaultDataNode: j.data
      ? j.data.defaultDataNode === undefined
        ? 'absent'
        : j.data.defaultDataNode === null
          ? 'null'
          : 'set'
      : 'nodata',
    blankKeys: (() => {
      wb2.addSheet(1);
      const b = wb2.getSheet(1);
      return Object.keys(b.toJSON().data || {});
    })(),
  };
  // object setDataSource shapes
  const wb4 = new S.Workbook();
  const sh4 = wb4.getActiveSheet();
  const obj = {
    cust: [
      { name: 'A', total: 1 },
      { name: 'B', total: 2 },
    ],
    meta: { x: 1 },
  };
  out.p6 = (() => {
    const tries: any = {};
    tries.arrPath = (() => {
      try {
        sh4.setDataSource(obj, 'cust');
        return 'ok';
      } catch (e: any) {
        return String(e.message);
      }
    })();
    tries.dsType = (() => {
      const d = sh4.getDataSource();
      return d === obj
        ? 'obj'
        : d === obj.cust
          ? 'cust'
          : JSON.stringify(d) === JSON.stringify(obj)
            ? 'clone'
            : String(d);
    })();
    tries.rows = sh4.getRowCount();
    tries.v = [0, 1, 2].map((r) => [0, 1].map((c) => sh4.getValue(r, c)));
    tries.hdr = [0, 1, 2].map((c) => sh4.getCell(0, c, area.colHeader).text());
    tries.item0 = (() => {
      try {
        const it = sh4.getDataItem(0);
        return it === obj.cust[0] ? 'rec' : JSON.stringify(it);
      } catch {
        return 'throw';
      }
    })();
    return tries;
  })();
  out.p6b = (() => {
    try {
      sh4.setDataSource(obj.cust);
      return { ok: true, v: sh4.getValue(0, 0) };
    } catch (e: any) {
      return { err: String(e.message) };
    }
  })();
  wb.destroy();
  wb2.destroy();
  wb3.destroy();
  wb4.destroy();
  return out;
}
