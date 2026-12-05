/**
 * TASK 124 (sparkline/image/SJS/GC/R.* misc family): function parity pinned as unit tests (written in TASK 126).
 *
 * Every expectation below is the official SpreadJS 19.2.5 trial's own answer, measured
 * black-box through the public API against the same sheet grid and recorded in the
 * TASK 124 battery records `.probe/t124/battery-official-en.json` (cases
 * `cases-en.json`, initial diff list `diff-en.json`; the fixes were verified by the
 * re-run recorded in `remaining-diffs.json`). Values are inlined here; the tests do
 * not read the probe files.
 *
 * Grid (identical to the battery): A1:A3 = 1,2,3; B1:C3 = 4|abc / 5|null / TRUE|0;
 * D1 = formula `=1/0` (#DIV/0!).
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

type Rec = { t: string; v?: unknown };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function norm(v: any): Rec {
  if (v === null || v === undefined) return { t: 'empty' };
  if (v instanceof Date) return { t: 'date', v: v.toISOString() };
  const ty = typeof v;
  if (ty === 'number')
    return Number.isFinite(v) ? { t: 'num', v } : { t: 'numinf', v: String(v) };
  if (ty === 'boolean') return { t: 'bool', v };
  if (ty === 'string')
    return /^#/.test(v) ? { t: 'err', v } : { t: 'str', v: v.slice(0, 80) };
  if (Array.isArray(v)) return { t: 'arr', v: v.slice(0, 12).map(norm) };
  const s = String(v);
  if (s.startsWith('#')) return { t: 'err', v: s };
  return { t: 'obj' };
}

function eqv(a: Rec, b: Rec): boolean {
  if (a.t === 'obj' || b.t === 'obj') return a.t === b.t;
  if (a.t !== b.t) return false;
  if (a.t === 'num' && b.t === 'num') {
    const x = a.v as number;
    const y = b.v as number;
    return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  }
  if (a.t === 'arr') {
    const av = a.v as Rec[];
    const bv = b.v as Rec[];
    return av.length === bv.length && av.every((x, i) => eqv(x, bv[i]!));
  }
  if (a.t === 'date' && b.t === 'date') {
    // the trial's Date answers are local-midnight instants; compare calendar days
    const n = (s: string) => {
      const d = new Date(s);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    };
    return n(String(a.v)) === n(String(b.v));
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

const CASES: { id: string; formula: string; expect: Rec }[] = [
  {
    id: 'AREASPARKLINE#5',
    formula: 'AREASPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'AREASPARKLINE#6',
    formula: 'AREASPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'COLUMNSPARKLINE#0',
    formula: 'COLUMNSPARKLINE(1,2,3)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'COLUMNSPARKLINE#1',
    formula: 'COLUMNSPARKLINE(1,2,3,4,5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'COLUMNSPARKLINE#2',
    formula: 'COLUMNSPARKLINE("foo","bar")',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'COLUMNSPARKLINE#4',
    formula: 'COLUMNSPARKLINE(B1:C3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'COLUMNSPARKLINE#5',
    formula: 'COLUMNSPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'COLUMNSPARKLINE#6',
    formula: 'COLUMNSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'FILTERJSON#4',
    formula: 'FILTERJSON(D1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'FILTERXML#4',
    formula: 'FILTERXML(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'GC.REGEXEXTRACT#4',
    formula: 'GC.REGEXEXTRACT(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'GC.REGEXMATCH#4',
    formula: 'GC.REGEXMATCH(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'GC.REGEXREPLACE#2',
    formula: 'GC.REGEXREPLACE("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'GC.REGEXREPLACE#5',
    formula: 'GC.REGEXREPLACE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'HBARSPARKLINE#6',
    formula: 'HBARSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'HISTOGRAMSPARKLINE#0',
    formula: 'HISTOGRAMSPARKLINE(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HISTOGRAMSPARKLINE#1',
    formula: 'HISTOGRAMSPARKLINE("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HISTOGRAMSPARKLINE#3',
    formula: 'HISTOGRAMSPARKLINE(B1:C3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'HISTOGRAMSPARKLINE#4',
    formula: 'HISTOGRAMSPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'HISTOGRAMSPARKLINE#5',
    formula: 'HISTOGRAMSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'IMAGE#0',
    formula: 'IMAGE(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'IMAGE#1', formula: 'IMAGE("foo","bar")', expect: { t: 'obj' } },
  {
    id: 'IMAGE#5',
    formula: 'IMAGE(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LINESPARKLINE#0',
    formula: 'LINESPARKLINE(1,2,3)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LINESPARKLINE#1',
    formula: 'LINESPARKLINE(1,2,3,4,5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LINESPARKLINE#2',
    formula: 'LINESPARKLINE("foo","bar")',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LINESPARKLINE#4',
    formula: 'LINESPARKLINE(B1:C3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'LINESPARKLINE#5',
    formula: 'LINESPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'LINESPARKLINE#6',
    formula: 'LINESPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LOLLIPOPVARISPARKLINE#3',
    formula: 'LOLLIPOPVARISPARKLINE(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'MONTHSPARKLINE#0',
    formula: 'MONTHSPARKLINE(1,2,3)',
    expect: { t: 'obj' },
  },
  {
    id: 'MONTHSPARKLINE#1',
    formula: 'MONTHSPARKLINE(1,2,3,4,5,6,7)',
    expect: { t: 'obj' },
  },
  {
    id: 'MONTHSPARKLINE#2',
    formula: 'MONTHSPARKLINE("foo","bar",1)',
    expect: { t: 'obj' },
  },
  {
    id: 'MONTHSPARKLINE#5',
    formula: 'MONTHSPARKLINE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'MONTHSPARKLINE#6',
    formula: 'MONTHSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'MONTHSPARKLINE#7',
    formula: 'MONTHSPARKLINE(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))',
    expect: { t: 'obj' },
  },
  {
    id: 'PARETOSPARKLINE#4',
    formula: 'PARETOSPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'PARETOSPARKLINE#5',
    formula: 'PARETOSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'PROGRESSSPARKLINE#1',
    formula: 'PROGRESSSPARKLINE(1,2,3,4,5)',
    expect: { t: 'obj' },
  },
  {
    id: 'PROGRESSSPARKLINE#3',
    formula: 'PROGRESSSPARKLINE(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PROGRESSSPARKLINE#4',
    formula: 'PROGRESSSPARKLINE(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PROGRESSSPARKLINE#5',
    formula: 'PROGRESSSPARKLINE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'PROGRESSSPARKLINE#6',
    formula: 'PROGRESSSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'R.CURRENTPAGE#0',
    formula: 'R.CURRENTPAGE()',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.CURRENTPAGE#1',
    formula: 'R.CURRENTPAGE(1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.CURRENTPAGE#2',
    formula: 'R.CURRENTPAGE("foo")',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.CURRENTPAGE#6',
    formula: 'R.CURRENTPAGE(0)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.MOM#1',
    formula: 'R.MOM("foo","bar")',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'R.PAGECOUNT#0',
    formula: 'R.PAGECOUNT()',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGECOUNT#1',
    formula: 'R.PAGECOUNT(1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGECOUNT#2',
    formula: 'R.PAGECOUNT("foo")',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGECOUNT#6',
    formula: 'R.PAGECOUNT(0)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGESCOUNT#0',
    formula: 'R.PAGESCOUNT()',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGESCOUNT#1',
    formula: 'R.PAGESCOUNT(1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGESCOUNT#2',
    formula: 'R.PAGESCOUNT("foo")',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'R.PAGESCOUNT#6',
    formula: 'R.PAGESCOUNT(0)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'RANGEBLOCKSPARKLINE#0',
    formula: 'RANGEBLOCKSPARKLINE(1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'RANGEBLOCKSPARKLINE#1',
    formula: 'RANGEBLOCKSPARKLINE("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'RANGEBLOCKSPARKLINE#3',
    formula: 'RANGEBLOCKSPARKLINE(B1:C3,1)',
    expect: { t: 'obj' },
  },
  {
    id: 'RANGEBLOCKSPARKLINE#4',
    formula: 'RANGEBLOCKSPARKLINE(D1,1)',
    expect: { t: 'obj' },
  },
  {
    id: 'RANGEBLOCKSPARKLINE#5',
    formula: 'RANGEBLOCKSPARKLINE(0,-1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'REFRESH#4',
    formula: 'REFRESH(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'REGEXEXTRACT#5',
    formula: 'REGEXEXTRACT(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'REGEXREPLACE#5',
    formula: 'REGEXREPLACE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'REGEXTEST#4',
    formula: 'REGEXTEST(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'SHEET#1', formula: 'SHEET(1)', expect: { t: 'err', v: '#VALUE!' } },
  { id: 'SHEET#6', formula: 'SHEET(0)', expect: { t: 'err', v: '#VALUE!' } },
  { id: 'SHEETS#1', formula: 'SHEETS(1)', expect: { t: 'err', v: '#N/A' } },
  {
    id: 'SHEETS#2',
    formula: 'SHEETS("foo")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'SHEETS#6', formula: 'SHEETS(0)', expect: { t: 'err', v: '#N/A' } },
  {
    id: 'SJS.ENDWITH#4',
    formula: 'SJS.ENDWITH(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.FISCALYEAR#1',
    formula: 'SJS.FISCALYEAR("foo","bar")',
    expect: { t: 'numinf', v: 'NaN' },
  },
  {
    id: 'SJS.FISCALYEAR#4',
    formula: 'SJS.FISCALYEAR(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.REGEXEXTRACT#4',
    formula: 'SJS.REGEXEXTRACT(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.REGEXMATCH#4',
    formula: 'SJS.REGEXMATCH(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.REGEXREPLACE#2',
    formula: 'SJS.REGEXREPLACE("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SJS.REGEXREPLACE#5',
    formula: 'SJS.REGEXREPLACE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.STARTWITH#4',
    formula: 'SJS.STARTWITH(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'SJS.UUID#5',
    formula: 'SJS.UUID(D1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'WEBSERVICE#2',
    formula: 'WEBSERVICE(A1:A3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'WEBSERVICE#3',
    formula: 'WEBSERVICE(B1:C3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'WEBSERVICE#4',
    formula: 'WEBSERVICE(D1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'WEBSERVICE#5',
    formula: 'WEBSERVICE(0)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'WINLOSSSPARKLINE#0',
    formula: 'WINLOSSSPARKLINE(1,2,3)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'WINLOSSSPARKLINE#1',
    formula: 'WINLOSSSPARKLINE(1,2,3,4,5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'WINLOSSSPARKLINE#2',
    formula: 'WINLOSSSPARKLINE("foo","bar")',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'WINLOSSSPARKLINE#4',
    formula: 'WINLOSSSPARKLINE(B1:C3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINLOSSSPARKLINE#5',
    formula: 'WINLOSSSPARKLINE(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINLOSSSPARKLINE#6',
    formula: 'WINLOSSSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'YEARSPARKLINE#0',
    formula: 'YEARSPARKLINE(1,2,3)',
    expect: { t: 'obj' },
  },
  {
    id: 'YEARSPARKLINE#1',
    formula: 'YEARSPARKLINE(1,2,3,4,5,6)',
    expect: { t: 'obj' },
  },
  {
    id: 'YEARSPARKLINE#2',
    formula: 'YEARSPARKLINE("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'YEARSPARKLINE#5',
    formula: 'YEARSPARKLINE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'YEARSPARKLINE#6',
    formula: 'YEARSPARKLINE(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'YEARSPARKLINE#7',
    formula: 'YEARSPARKLINE(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))',
    expect: { t: 'obj' },
  },
];

const wb = new GC.Spread.Sheets.Workbook();
const sh = wb.getActiveSheet();
sh.setRowCount(1000);
sh.setColumnCount(30);
sh.setFormula(0, 3, '=1/0'); // D1 = #DIV/0!
sh.setValue(0, 0, 1);
sh.setValue(1, 0, 2);
sh.setValue(2, 0, 3);
sh.setValue(0, 1, 4);
sh.setValue(1, 1, '5');
sh.setValue(2, 1, true);
sh.setValue(0, 2, 'abc');
sh.setValue(1, 2, null);
sh.setValue(2, 2, 0);

for (const c of CASES) {
  it(`${c.id}: ${c.formula}`, () => {
    const row = 100 + CASES.indexOf(c);
    sh.setFormula(row, 14, '=' + c.formula);
    wb.calculate();
    let got: Rec;
    try {
      got = norm(sh.getValue(row, 14));
    } catch {
      got = { t: 'throw' };
    }
    if (!eqv(got, c.expect)) {
      expect(got).toEqual(c.expect);
    }
  });
}
