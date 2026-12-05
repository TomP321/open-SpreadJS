/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 132 dev-only probe round 4.

export async function run(): Promise<any> {
  const S = (window as any).GC.Spread.Sheets;
  const area = S.SheetArea;
  const out: any = {};
  const wb = new S.Workbook();
  const sh = wb.getActiveSheet();
  // rowHeader text accessor on a plain sheet
  out.q1 = {
    rowHdr: [0, 1, 2].map((c) => sh.getCell(0, c, area.rowHeader).text()),
    rowHdr1: [0, 1, 2].map((c) => sh.getCell(1, c, area.rowHeader).text()),
    colHdr: [0, 1, 2].map((c) => sh.getCell(0, c, area.colHeader).text()),
    corner: sh.getCell(0, 0, area.corner).text(),
  };
  // sheet-bound data: rowHeader accessor
  const wb2 = new S.Workbook();
  const sh2 = wb2.getActiveSheet();
  sh2.setDataSource([
    { id: 1, n: 'x' },
    { id: 2, n: 'y' },
  ]);
  out.q2 = {
    rowHdr: [0, 1, 2].map((c) => sh2.getCell(0, c, area.rowHeader).text()),
    rowHdr1: [0, 1, 2].map((c) => sh2.getCell(1, c, area.rowHeader).text()),
    colHdr: [0, 1, 2].map((c) => sh2.getCell(0, c, area.colHeader).text()),
  };
  // setDataSource with object, no path / wrong path / good path
  const wb3 = new S.Workbook();
  const sh3 = wb3.getActiveSheet();
  const obj = {
    cust: [
      { name: 'A', total: 1 },
      { name: 'B', total: 2 },
    ],
  };
  out.q3 = {
    bare: (() => {
      try {
        sh3.setDataSource(obj);
        return 'ok';
      } catch (e: any) {
        return String(e.message);
      }
    })(),
    dsAfterBare: (() => {
      const d = sh3.getDataSource();
      return d === obj
        ? 'obj'
        : d === null || d === undefined
          ? 'null'
          : 'other';
    })(),
    badPath: (() => {
      try {
        sh3.setDataSource(obj, 'nope');
        return 'ok';
      } catch (e: any) {
        return String(e.message);
      }
    })(),
    goodPath: (() => {
      try {
        sh3.setDataSource(obj, 'cust');
        return 'ok';
      } catch (e: any) {
        return String(e.message);
      }
    })(),
    dsAfterGood: (() => {
      const d = sh3.getDataSource();
      return d === obj
        ? 'obj'
        : d === obj.cust
          ? 'cust'
          : d === null || d === undefined
            ? 'null'
            : 'other';
    })(),
    v: [0, 1, 2].map((r) => [0, 1].map((c) => sh3.getValue(r, c))),
    hdr: [0, 1, 2].map((c) => sh3.getCell(0, c, area.colHeader).text()),
    rows: sh3.getRowCount(),
    item0: (() => {
      try {
        const it = sh3.getDataItem(0);
        return it === obj.cust[0] ? 'rec' : JSON.stringify(it);
      } catch {
        return 'throw';
      }
    })(),
    dirty: (() => {
      try {
        sh3.setValue(0, 0, 'Z');
        return JSON.stringify(obj);
      } catch {
        return 'throw';
      }
    })(),
  };
  // filter objects: method inventories
  out.q4 = (() => {
    const t = sh.tables.addFromDataSource('TQ', 0, 0, [
      { a: 1, b: 2 },
      { a: 2, b: 1 },
    ]);
    const tf = t.rowFilter();
    const names = (o: any) => {
      const s = new Set<string>();
      let p = o;
      while (p) {
        Object.getOwnPropertyNames(p).forEach((n) => s.add(n));
        p = Object.getPrototypeOf(p);
      }
      return [...s]
        .filter((n) => /^[a-z]/.test(n) && typeof o[n] === 'function')
        .sort();
    };
    return { tableFilter: tf ? names(tf) : null };
  })();
  // colHeader text/values beyond the bound column count on a sheet-bound sheet
  {
    const wbA = new S.Workbook();
    const shA = wbA.getActiveSheet();
    shA.setDataSource([{ id: 1, n: 'x' }]);
    out.q11 = {
      text5: shA.getCell(0, 5, area.colHeader).text(),
      val5: shA.getValue(0, 5, area.colHeader),
      text3: shA.getCell(0, 3, area.colHeader).text(),
      val3: shA.getValue(0, 3, area.colHeader),
      colCount: shA.getColumnCount(),
      text10: shA.getCell(0, 10, area.colHeader).text(),
      valId: shA.getValue(0, 0, area.colHeader),
      valN: shA.getValue(0, 1, area.colHeader),
    };
    const wbB = new S.Workbook();
    const shB = wbB.getActiveSheet();
    shB.tables.addFromDataSource('HdrCh', 0, 0, [{ id: 7, n: 'x' }]);
    out.q11b = {
      chVals: [0, 1, 2].map((c) => shB.getValue(0, c, area.colHeader)),
      chTexts: [0, 1, 2].map((c) => shB.getCell(0, c, area.colHeader).text()),
      viewVals: [0, 1].map((c) => shB.getValue(0, c)),
      rhTexts: [0, 1].map((c) => shB.getCell(0, c, area.rowHeader).text()),
    };
    const wbC = new S.Workbook();
    const shC = wbC.getActiveSheet();
    shC.tables.addFromDataSource('HdrCh3', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
      { id: 2, name: 'b', price: 20 },
    ]);
    out.q12 = {
      chVals: [0, 1, 2, 3].map((c) => shC.getValue(0, c, area.colHeader)),
      chTexts: [0, 1, 2, 3].map((c) =>
        shC.getCell(0, c, area.colHeader).text(),
      ),
      viewVals: [0, 1, 2].map((c) => shC.getValue(0, c)),
      rhTexts: [0, 1, 2].map((c) => shC.getCell(0, c, area.rowHeader).text()),
      rhVals: [0, 1, 2].map((c) => shC.getValue(0, c, area.rowHeader)),
      colCount: shC.getColumnCount(),
    };
    wbA.destroy();
    wbB.destroy();
    wbC.destroy();
  }
  // data-object keys + table colCount effects + name-less column reads
  {
    const wbD = new S.Workbook();
    const shD = wbD.getActiveSheet();
    const blank = JSON.stringify(Object.keys(shD.toJSON().data || {}));
    shD.setDataSource([
      { id: 1, v: 'a' },
      { id: 2, v: 'b' },
    ]);
    shD.setValue(0, 1, 'edited');
    const jD = shD.toJSON();
    out.q13 = {
      blankKeys: blank,
      boundDataKeys: Object.keys(jD.data || {}),
      boundData: JSON.stringify(jD.data),
      rows: jD.rowCount,
      cols: jD.columnCount,
      sheetAfterColChange: (() => {
        shD.setColumnCount(6);
        return {
          keys: Object.keys(shD.toJSON().data || {}),
          json: JSON.stringify(shD.toJSON().data),
        };
      })(),
    };
    const wbE = new S.Workbook();
    const shE = wbE.getActiveSheet();
    const c0 = shE.getColumnCount();
    shE.tables.addFromDataSource('CntOne', 0, 0, [{ a: 1 }]);
    const c1 = shE.getColumnCount();
    shE.tables.addFromDataSource('CntThree', 5, 0, [
      { a: 1, b: 2, c: 3 },
      { a: 4, b: 5, c: 6 },
    ]);
    out.q14 = {
      before: c0,
      after1col: c1,
      after3col: shE.getColumnCount(),
      rowCnt: shE.getRowCount(),
    };
    const wbF = new S.Workbook();
    const shF = wbF.getActiveSheet();
    const tN = shF.tables.add('NoNames', 0, 0, 3, 2);
    out.q15 = {
      json: tN.toJSON().columns || 'no-columns',
      colNames: (() => {
        try {
          return [0, 1].map((i) => tN.getColumnName(i));
        } catch {
          return 'throw';
        }
      })(),
      chTexts: [0, 1].map((c) => shF.getCell(0, c, area.colHeader).text()),
      viewVals: [0, 1].map((c) => shF.getValue(0, c)),
      dataJson: JSON.stringify(tN.toJSON().data ?? shF.toJSON().data ?? null),
      dataKeys: Object.keys(shF.toJSON().data || {}),
      tableDataKeys: (() => {
        try {
          return Object.keys(tN.toJSON().data || {});
        } catch {
          return 'throw';
        }
      })(),
    };
    const tB = shF.tables.addFromDataSource('BindTable', 8, 0, [
      { p: 1, q: 2 },
    ]);
    out.q15b = {
      sheetData: JSON.stringify(shF.toJSON().data ?? null),
      tableJson: tB.toJSON(),
      view: [8, 9].map((r) => [0, 1].map((c) => shF.getValue(r, c))),
    };
    wbD.destroy();
    wbE.destroy();
    wbF.destroy();
  }
  out.q4b = (() => {
    try {
      const t = sh.tables.addFromDataSource('TQ', 0, 0, [
        { a: 1, b: 2 },
        { a: 2, b: 1 },
      ]);
      return { sortRet: String(t.sort([{ index: 0, ascending: true }])) };
    } catch (e: any) {
      return { err: String(e.message) };
    }
  })();
  // area value/text semantics on the trial
  {
    const wb4 = new S.Workbook();
    const sh4 = wb4.getActiveSheet();
    sh4.tables.addFromDataSource('Fresh', 0, 0, [{ id: 7, n: 'x' }]);
    out.q5 = {
      freshGetText: [0, 1].map((c) => sh4.getText(0, c)),
      freshGetValue: [0, 1].map((c) => sh4.getValue(0, c)),
      freshRow0: [0, 1].map((c) => sh4.getValue(1, c)),
      rhVals: [0, 1].map((c) => sh4.getValue(0, c, area.rowHeader)),
      rhTexts: [0, 1].map((c) => sh4.getCell(0, c, area.rowHeader).text()),
      chVals: [0, 1].map((c) => sh4.getValue(0, c, area.colHeader)),
      cornerVal: sh4.getValue(0, 0, area.corner),
      cornerText: sh4.getCell(0, 0, area.corner).text(),
      afterSortGrid: (() => {
        sh4.sortRange(1, 0, 1, 2, true, [{ index: 0, ascending: true }]);
        return {
          row0: [0, 1].map((c) => sh4.getValue(0, c)),
          row1: [0, 1].map((c) => sh4.getValue(1, c)),
          rhTexts: [0, 1].map((c) => sh4.getCell(0, c, area.rowHeader).text()),
        };
      })(),
      used: (() => {
        try {
          const u = sh4.getUsedRange();
          return u ? [u.row, u.col, u.rowCount, u.columnCount] : 'null';
        } catch {
          return 'throw';
        }
      })(),
    };
    wb4.destroy();
  }
  // fresh table JSON + read model (battery shape vs q5 shape)
  {
    const wb5 = new S.Workbook();
    const sh5 = wb5.getActiveSheet();
    const tb = sh5.tables.addFromDataSource('Big', 0, 0, [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
    ]);
    out.q6 = {
      json: tb.toJSON(),
      row0: [0, 1, 2].map((c) => sh5.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh5.getValue(1, c)),
      row2: [0, 1, 2].map((c) => sh5.getValue(2, c)),
      sheetBindings: (() => {
        try {
          return JSON.stringify(
            sh5.getBindColumns ? sh5.getBindColumns() : 'n/a',
          );
        } catch {
          return 'throw';
        }
      })(),
      dataColumnName: [0, 1, 2].map((c) => sh5.getDataColumnName(c)),
    };
    out.q6b = (() => {
      try {
        const dr = tb.dataRange();
        return sh5.sortRange(
          dr.row,
          dr.col,
          dr.rowCount,
          dr.columnCount,
          true,
          [{ index: 1, ascending: true }],
        );
      } catch (e: any) {
        return String(e.message);
      }
    })();
    out.q6c = {
      row0: [0, 1, 2].map((c) => sh5.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh5.getValue(1, c)),
      row2: [0, 1, 2].map((c) => sh5.getValue(2, c)),
      names: null,
    };
    wb5.destroy();
  }
  // bindColumns rebind semantics on a fresh auto-bound table
  {
    const wb6 = new S.Workbook();
    const sh6 = wb6.getActiveSheet();
    const recs = [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
      { id: 2, name: 'b', price: 20 },
    ];
    const tc = sh6.tables.addFromDataSource('RebindC', 0, 0, recs);
    const TC = S.Tables.TableColumn;
    tc.bindColumns([
      new TC(1, 'name', 'Label'),
      new TC(2, 'price', 'Price', '0.00'),
    ]);
    const readGrid = (_t2: any) => ({
      row0: [0, 1, 2].map((c) => sh6.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh6.getValue(1, c)),
      row2: [0, 1, 2].map((c) => sh6.getValue(2, c)),
      row3: [0, 1, 2].map((c) => sh6.getValue(3, c)),
    });
    out.q7 = { json: tc.toJSON(), grid: readGrid(tc) };
    const tc2 = sh6.tables.addFromDataSource('RebindB', 5, 0, recs);
    out.q7b = (() => {
      try {
        tc2.bindColumns([new TC(1, 'name', 'Label')]);
        return {
          json: tc2.toJSON(),
          grid: {
            row0: [0, 1, 2].map((c) => sh6.getValue(5, c)),
            row1: [0, 1, 2].map((c) => sh6.getValue(6, c)),
          },
        };
      } catch (e: any) {
        return { err: String(e.message) };
      }
    })();
    const wb7 = new S.Workbook();
    const sh7 = wb7.getActiveSheet();
    const t3 = sh7.tables.addFromDataSource('PlainNoGen', 0, 0, recs);
    t3.autoGenerateColumns(false);
    t3.bindColumns([new TC(1, 'name', 'Label')]);
    out.q7c = {
      json: t3.toJSON(),
      row0: [0, 1, 2].map((c) => sh7.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh7.getValue(1, c)),
    };
    wb6.destroy();
    wb7.destroy();
  }
  // id-vs-position matching + Table.sort effects
  {
    const wb8 = new S.Workbook();
    const sh8 = wb8.getActiveSheet();
    const recs = [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
    ];
    const ta = sh8.tables.addFromDataSource('MatchId', 0, 0, recs);
    const TC = S.Tables.TableColumn;
    ta.bindColumns([new TC(3, 'name', 'LabelX')]);
    out.q8 = {
      json: ta.toJSON().columns,
      row0: [0, 1, 2].map((c) => sh8.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh8.getValue(1, c)),
      row2: [0, 1, 2].map((c) => sh8.getValue(2, c)),
    };
    const wb9 = new S.Workbook();
    const sh9 = wb9.getActiveSheet();
    sh9.setArray(0, 0, [
      ['h1', 'h2'],
      ['b', 'a'],
      ['c', 'd'],
    ]);
    const tb = sh9.tables.add('PlainS', 0, 0, 3, 2);
    let sortRet: unknown;
    try {
      sortRet = tb.sort([{ index: 0, ascending: true }]);
    } catch (e: any) {
      sortRet = 'throw:' + e.message;
    }
    try {
      tb.sort(0, true);
    } catch (e: any) {
      out.q9arg = 'throw:' + e.message;
    }
    out.q9 = {
      sortRet:
        sortRet === undefined
          ? 'undefined'
          : sortRet === tb
            ? 'table'
            : String(sortRet),
      grid: [0, 1, 2].map((r) => [0, 1].map((c) => sh9.getValue(r, c))),
      boundSort: (() => {
        const wb10 = new S.Workbook();
        const sh10 = wb10.getActiveSheet();
        const data10 = [{ n: 'c' }, { n: 'a' }, { n: 'b' }];
        const tc = sh10.tables.addFromDataSource('BoundS', 0, 0, data10);
        let r2: unknown;
        try {
          r2 = tc.sort([{ index: 0, ascending: true }]);
        } catch (e: any) {
          r2 = 'throw:' + e.message;
        }
        const res = {
          ret: r2 === undefined ? 'undefined' : String(r2),
          names: data10.map((d) => d.n),
          grid: [1, 2, 3].map((r) => sh10.getValue(r, 0)),
        };
        wb10.destroy();
        return res;
      })(),
    };
    wb8.destroy();
    wb9.destroy();
  }
  // full (3-of-3) rebind: does the table binding survive?
  {
    const wb11 = new S.Workbook();
    const sh11 = wb11.getActiveSheet();
    const recs11 = [
      { id: 3, name: 'c', price: 30 },
      { id: 1, name: 'a', price: 10 },
    ];
    const tf = sh11.tables.addFromDataSource('FullRebind', 0, 0, recs11);
    const TC2 = S.Tables.TableColumn;
    tf.bindColumns([
      new TC2(1, 'id', 'ID'),
      new TC2(2, 'name', 'NM'),
      new TC2(3, 'price', 'PR'),
    ]);
    out.q10 = {
      json: tf.toJSON().columns,
      row0: [0, 1, 2].map((c) => sh11.getValue(0, c)),
      row1: [0, 1, 2].map((c) => sh11.getValue(1, c)),
      row2: [0, 1, 2].map((c) => sh11.getValue(2, c)),
    };
    wb11.destroy();
  }
  wb.destroy();
  wb2.destroy();
  wb3.destroy();
  return out;
}
