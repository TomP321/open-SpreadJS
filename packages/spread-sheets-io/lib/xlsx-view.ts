import {
  arr,
  obj,
  shiftFormula,
  type IoOptions,
  type RecordValue,
} from './common.ts';
/* TASK 93: opzioni di esportazione vista (semantica misurata sul componente di riferimento
   in black-box): il contenuto delle intestazioni precede l'area dati, le formule si traslano,
   il conteggio delle righe/colonne bloccate diventa la dimensione delle intestazioni inserite;
   le sequenze uguali unite automaticamente diventano mergeCells effettive; saveAsView scrive
   il testo visualizzato dai formatter basati su formule/template nelle stringhe di formato. */
function headerCellsPresent(dt: RecordValue, mode: 'row' | 'col'): boolean {
  if (mode === 'row') {
    for (const cell of Object.values(obj(dt['0'])))
      if (obj(cell).value !== undefined) return true;
  } else {
    for (const row of Object.values(dt))
      if (obj(obj(row)['0']).value !== undefined) return true;
  }
  return false;
}
function shiftRect(x: RecordValue, h: number, r: number): RecordValue {
  return { ...x, row: Number(x.row ?? 0) + r, col: Number(x.col ?? 0) + h };
}
function shiftKeys(map: RecordValue, by: number): RecordValue {
  return by
    ? Object.fromEntries(
        Object.entries(map).map(([k, v]) => [String(+k + by), v]),
      )
    : map;
}
export function applyViewShift(
  s: RecordValue,
  options: IoOptions,
): RecordValue {
  const rd = obj(s.rowHeaderData),
    cd = obj(s.colHeaderData);
  const h =
    options.rowHeadersAsFrozenColumns &&
    headerCellsPresent(obj(rd.dataTable), 'col')
      ? 1
      : 0;
  const r =
    options.columnHeadersAsFrozenRows &&
    headerCellsPresent(obj(cd.dataTable), 'row')
      ? 1
      : 0;
  if (!h && !r) return s;
  const t: RecordValue = {
    ...s,
    rowCount: Math.min(1048576, Number(s.rowCount ?? 200) + r),
    columnCount: Math.min(16384, Number(s.columnCount ?? 20) + h),
  };
  if (h) t.frozenColCount = h;
  if (r) t.frozenRowCount = r;
  const data = { ...obj(s.data) };
  const rows: RecordValue = {};
  const put = (row: number, col: number, cell: RecordValue): void => {
    rows[String(row)] = { ...obj(rows[String(row)]), [String(col)]: cell };
  };
  for (const [rk, raw] of Object.entries(obj(obj(s.data).dataTable)))
    for (const [ck, cell] of Object.entries(obj(raw))) {
      const cl = { ...obj(cell) };
      const dr = +rk + r,
        dc = +ck + h;
      if (typeof cl.formula === 'string')
        cl.formula = shiftFormula(String(cl.formula), r, h);
      for (const key of ['arrayInfo', 'arrayFormula'])
        if (obj(cl[key]).rowCount)
          cl[key] = {
            ...obj(cl[key]),
            row: Number(obj(cl[key]).row ?? 0) + r,
            col: Number(obj(cl[key]).col ?? 0) + h,
          };
      put(dr, dc, cl);
    }
  if (h)
    for (const [rk, raw] of Object.entries(obj(rd.dataTable)))
      for (const [ck, cell] of Object.entries(obj(raw))) {
        if (+ck !== 0) continue;
        const v = obj(cell);
        if (v.value !== undefined) put(+rk + r, 0, { ...v });
      }
  if (r)
    for (const [ck, cell] of Object.entries(obj(obj(cd.dataTable)['0']))) {
      const v = obj(cell);
      if (v.value !== undefined) put(0, +ck + h, { ...v });
    }
  data.dataTable = rows;
  t.data = data;
  if (Array.isArray(s.spans))
    t.spans = arr(s.spans).map((x) => shiftRect(obj(x), h, r));
  if (Array.isArray(s.autoMergeRangeInfos))
    t.autoMergeRangeInfos = arr(s.autoMergeRangeInfos).map((x) => ({
      ...obj(x),
      range: shiftRect(obj(obj(x).range), h, r),
    }));
  if (obj(s.rows)) t.rows = shiftKeys(obj(s.rows), r);
  if (obj(s.columns)) t.columns = shiftKeys(obj(s.columns), h);
  if (obj(data.rowDataArray))
    data.rowDataArray = shiftKeys(obj(data.rowDataArray), r);
  if (obj(data.columnDataArray))
    data.columnDataArray = shiftKeys(obj(data.columnDataArray), h);
  if (obj(s.rowOutlines).items)
    t.rowOutlines = {
      ...obj(s.rowOutlines),
      items: [...Array(r).fill(null), ...arr(obj(s.rowOutlines).items)],
    };
  if (obj(s.columnOutlines).items)
    t.columnOutlines = {
      ...obj(s.columnOutlines),
      items: [...Array(h).fill(null), ...arr(obj(s.columnOutlines).items)],
    };
  for (const key of ['rowHeaderData', 'colHeaderData'])
    if (t[key] === s[key]) delete t[key];
  return t;
}
export function autoMergeSpans(s: RecordValue): RecordValue[] {
  const data = obj(obj(s.data).dataTable);
  const at = (r: number, c: number) =>
    obj(obj(data[String(r)])[String(c)]).value;
  const eq = (r1: number, c1: number, r2: number, c2: number) => {
    const a = at(r1, c1),
      b = at(r2, c2);
    return a !== undefined && b !== undefined && String(a) === String(b);
  };
  const out: RecordValue[] = [];
  for (const info of arr(s.autoMergeRangeInfos)) {
    const rec = obj(info);
    if (Number(rec.sheetArea ?? 3) !== 3) continue;
    const rg = obj(rec.range),
      r0 = Number(rg.row ?? 0),
      c0 = Number(rg.col ?? 0),
      rc = Number(rg.rowCount ?? 0),
      cc = Number(rg.colCount ?? 0);
    if (Number(rec.direction) === 2)
      for (let row = r0; row < r0 + rc; row++) {
        let c = c0;
        while (c < c0 + cc) {
          let e = c;
          while (e + 1 < c0 + cc && eq(row, e, row, e + 1)) e++;
          if (e > c)
            out.push({ row, col: c, rowCount: 1, colCount: e - c + 1 });
          c = e + 1;
        }
      }
    else
      for (let c = c0; c < c0 + cc; c++) {
        let row = r0;
        while (row < r0 + rc) {
          let e = row;
          while (e + 1 < r0 + rc && eq(e, c, e + 1, c)) e++;
          if (e > row)
            out.push({ row, col: c, rowCount: e - row + 1, colCount: 1 });
          row = e + 1;
        }
      }
  }
  return out;
}
