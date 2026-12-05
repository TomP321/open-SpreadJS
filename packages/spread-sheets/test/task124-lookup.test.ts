/**
 * TASK 124 (lookup/reference family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'GETPIVOTDATA#2',
    formula: 'GETPIVOTDATA(A1:A3,1,2)',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'GETPIVOTDATA#3',
    formula: 'GETPIVOTDATA(B1:C3,1,2)',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'GETPIVOTDATA#4',
    formula: 'GETPIVOTDATA(D1,1,2)',
    expect: { t: 'err', v: '#REF!' },
  },
  {
    id: 'HLOOKUP#0',
    formula: 'HLOOKUP(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HLOOKUP#1',
    formula: 'HLOOKUP(1,2,3,4)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HLOOKUP#2',
    formula: 'HLOOKUP("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HLOOKUP#6',
    formula: 'HLOOKUP(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'INDEX#6',
    formula: 'INDEX(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'MATCH#1',
    formula: 'MATCH("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'MATCH#5',
    formula: 'MATCH(0,-1,10000000000)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'OFFSET#0',
    formula: 'OFFSET(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OFFSET#1',
    formula: 'OFFSET(1,2,3,4,5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OFFSET#2',
    formula: 'OFFSET("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OFFSET#3',
    formula: 'OFFSET(A1:A3,1,2)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'OFFSET#6',
    formula: 'OFFSET(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TRIMRANGE#4',
    formula: 'TRIMRANGE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'VLOOKUP#0',
    formula: 'VLOOKUP(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VLOOKUP#1',
    formula: 'VLOOKUP(1,2,3,4)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VLOOKUP#2',
    formula: 'VLOOKUP("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VLOOKUP#6',
    formula: 'VLOOKUP(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#0',
    formula: 'XLOOKUP(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#1',
    formula: 'XLOOKUP(1,2,3,4,5,6)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#2',
    formula: 'XLOOKUP("foo","bar",1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'XLOOKUP#6',
    formula: 'XLOOKUP(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'XMATCH#0', formula: 'XMATCH(1,2,3)', expect: { t: 'err', v: '#N/A' } },
  {
    id: 'XMATCH#1',
    formula: 'XMATCH(1,2,3,4)',
    expect: { t: 'err', v: '#N/A' },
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
