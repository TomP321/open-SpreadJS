/**
 * TASK 124 (math/aggregate family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'AGGREGATE#0',
    formula: 'AGGREGATE(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'FREQUENCY#1',
    formula: 'FREQUENCY("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'FREQUENCY#0', formula: 'FREQUENCY(1,2)', expect: { t: 'num', v: 1 } },
  {
    id: 'FREQUENCY#2',
    formula: 'FREQUENCY(A1:A3,1)',
    expect: { t: 'num', v: 1 },
  },
  {
    id: 'FREQUENCY#3',
    formula: 'FREQUENCY(B1:C3,1)',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'FREQUENCY#4',
    formula: 'FREQUENCY(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'FREQUENCY#5', formula: 'FREQUENCY(0,-1)', expect: { t: 'num', v: 0 } },
  // bin-order cases measured on the official page (.probe/t124/probe2-official.json):
  {
    id: 'FREQUENCY-o1',
    formula: 'FREQUENCY(A1:A3,B1:B2)',
    expect: { t: 'num', v: 3 },
  },
  {
    id: 'FREQUENCY-o2',
    formula: 'FREQUENCY(A1:A3,{1,4})',
    expect: { t: 'num', v: 1 },
  },
  {
    id: 'FREQUENCY-o3',
    formula: 'FREQUENCY(A1:A3,{5,1})',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'FREQUENCY-o4',
    formula: 'FREQUENCY(A1:A3,{2,4})',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'FREQUENCY-o5',
    formula: 'FREQUENCY(A1:A5,{2,4})',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'FREQUENCY-o6',
    formula: 'FREQUENCY(A1:A5,B1:B3)',
    expect: { t: 'num', v: 2 },
  },
  {
    id: 'GCD#3',
    formula: 'GCD(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LCM#5',
    formula: 'LCM(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'MULTINOMIAL#3',
    formula: 'MULTINOMIAL(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'NTILE#4', formula: 'NTILE(D1)', expect: { t: 'err', v: '#DIV/0!' } },
  { id: 'PROB#0', formula: 'PROB(1,2,3)', expect: { t: 'err', v: '#NUM!' } },
  { id: 'PROB#1', formula: 'PROB(1,2,3,4)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'PROB#2',
    formula: 'PROB("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PROB#4',
    formula: 'PROB(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PROB#6',
    formula: 'PROB(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'ROMAN#5', formula: 'ROMAN(0,-1)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'SERIESSUM#5',
    formula: 'SERIESSUM(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'SUMX2MY2#1',
    formula: 'SUMX2MY2("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SUMX2PY2#1',
    formula: 'SUMX2PY2("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'SUMXMY2#1',
    formula: 'SUMXMY2("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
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

// The spill vector, measured on the official page with dynamic arrays enabled
// (.probe/t126/freq3-official.json, freq4-official.json).
it('FREQUENCY spills the whole count vector (allowDynamicArray)', () => {
  const wb2 = new GC.Spread.Sheets.Workbook();
  (wb2.options as Record<string, unknown>).allowDynamicArray = true;
  const sh2 = wb2.getActiveSheet();
  sh2.setValue(0, 0, 1);
  sh2.setValue(1, 0, 2);
  sh2.setValue(2, 0, 3);
  sh2.setFormula(0, 5, 'FREQUENCY(A1:A3,{2,4})');
  sh2.setFormula(10, 5, 'FREQUENCY(A1:A3,{2,2})');
  sh2.setFormula(20, 5, 'FREQUENCY(A1:A3,{6,3,1})');
  wb2.calculate();
  expect([
    sh2.getValue(0, 5),
    sh2.getValue(1, 5),
    sh2.getValue(2, 5),
    sh2.getValue(3, 5),
  ]).toEqual([2, 1, 0, null]);
  expect([
    sh2.getValue(10, 5),
    sh2.getValue(11, 5),
    sh2.getValue(12, 5),
    sh2.getValue(13, 5),
  ]).toEqual([2, 0, 1, null]);
  expect([
    sh2.getValue(20, 5),
    sh2.getValue(21, 5),
    sh2.getValue(22, 5),
    sh2.getValue(23, 5),
  ]).toEqual([0, 2, 1, 0]);
});
