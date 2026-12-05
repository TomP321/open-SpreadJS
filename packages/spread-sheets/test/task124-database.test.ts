/**
 * TASK 124 (database (D*) family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'DAVERAGE#2',
    formula: 'DAVERAGE(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DAVERAGE#3',
    formula: 'DAVERAGE(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DAVERAGE#4',
    formula: 'DAVERAGE(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNT#2',
    formula: 'DCOUNT(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNT#3',
    formula: 'DCOUNT(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNT#4',
    formula: 'DCOUNT(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#2',
    formula: 'DCOUNTA(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#3',
    formula: 'DCOUNTA(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DCOUNTA#4',
    formula: 'DCOUNTA(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMAX#2',
    formula: 'DMAX(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMAX#3',
    formula: 'DMAX(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DMAX#4', formula: 'DMAX(D1,1,2)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'DMIN#2',
    formula: 'DMIN(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DMIN#3',
    formula: 'DMIN(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DMIN#4', formula: 'DMIN(D1,1,2)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'DPRODUCT#2',
    formula: 'DPRODUCT(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DPRODUCT#3',
    formula: 'DPRODUCT(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DPRODUCT#4',
    formula: 'DPRODUCT(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#2',
    formula: 'DSTDEV(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#3',
    formula: 'DSTDEV(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEV#4',
    formula: 'DSTDEV(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#2',
    formula: 'DSTDEVP(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#3',
    formula: 'DSTDEVP(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSTDEVP#4',
    formula: 'DSTDEVP(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSUM#2',
    formula: 'DSUM(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DSUM#3',
    formula: 'DSUM(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DSUM#4', formula: 'DSUM(D1,1,2)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'DVAR#2',
    formula: 'DVAR(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVAR#3',
    formula: 'DVAR(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'DVAR#4', formula: 'DVAR(D1,1,2)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'DVARP#2',
    formula: 'DVARP(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVARP#3',
    formula: 'DVARP(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DVARP#4',
    formula: 'DVARP(D1,1,2)',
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
